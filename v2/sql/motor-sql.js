/*
 * motor-sql.js — Motor SQL de Data School sobre DuckDB-WASM (D-051).
 *
 * - SCRIPT CLÁSICO, sin dependencias y sin `import`. Expone `window.MotorSQL`
 *   (o `self.MotorSQL` dentro de un worker).
 * - Carga PEREZOSA: no descarga nada hasta que se llama a `MotorSQL.iniciar()`
 *   (es decir, cuando el alumno pulsa «Ejecutar»).
 * - 100 % local: sólo pide ficheros de `base` (nunca un CDN).
 * - Sin hilos y sin cross-origin isolation: usa el bundle «eh» (un solo hilo),
 *   que no necesita SharedArrayBuffer ni cabeceras COOP/COEP.
 *
 * API:
 *   await MotorSQL.iniciar({ base: './vendor/duckdb/' })  -> { ms, detalle }
 *   await MotorSQL.registrarCSV('precios_luz_2024', urlOTexto) -> { tabla, filas, columnas, ms }
 *   await MotorSQL.ejecutar(sql, {limite, timeoutMs}) -> { columnas, tipos, filas, ms, msConsulta, truncado, error? }
 *   await MotorSQL.cerrar()
 *   MotorSQL.estado() -> 'sin-iniciar' | 'iniciando' | 'listo' | 'cerrado' | 'error'
 */
(function (global) {
  'use strict';

  var VERSION_MOTOR = '1.0.0-prototipo';
  var FICHEROS = {
    api: 'duckdb-api.js',                 // @duckdb/duckdb-wasm 1.32.0 + apache-arrow 17 empaquetados (IIFE)
    worker: 'duckdb-browser-eh.worker.js', // worker del bundle «eh» (1 hilo)
    wasm: 'duckdb-eh.wasm'                // binario «eh» (excepciones WASM nativas, 1 hilo)
  };
  var TIMEOUT_MS = 30000;   // una consulta que tarde más se cancela (el motor sigue usable)
  var LIMITE_FILAS = 10000; // más filas no se materializan en JS (se avisa con `truncado`)

  var enWorker = typeof WorkerGlobalScope !== 'undefined' && global instanceof WorkerGlobalScope;
  // URL de este script (si está en una página): sirve para resolver la base por defecto.
  var urlScript = '';
  try {
    if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
      urlScript = document.currentScript.src;
    }
  } catch (e) { /* sin document */ }

  var S = { fase: 'sin-iniciar', base: '', worker: null, db: null, con: null, promesa: null, cola: Promise.resolve(), tablas: {} };

  function ahora() { return (global.performance && performance.now) ? performance.now() : Date.now(); }
  function redondea(x) { return Math.round(x * 10) / 10; }

  function resolverBase(base) {
    var ref = enWorker ? global.location.href : (typeof document !== 'undefined' ? document.baseURI : global.location.href);
    if (!base) {
      if (!urlScript) throw new Error('MotorSQL.iniciar necesita {base}: no se pudo deducir la ruta de vendor/duckdb/.');
      return new URL('vendor/duckdb/', urlScript).href;
    }
    var u = new URL(base, ref).href;
    return u.charAt(u.length - 1) === '/' ? u : u + '/';
  }

  // Carga un script clásico: <script> en la página, importScripts en un worker.
  function cargarScript(url) {
    if (enWorker) { importScripts(url); return Promise.resolve(); }
    return new Promise(function (ok, ko) {
      var s = document.createElement('script');
      s.src = url; s.async = true;
      s.onload = function () { ok(); };
      s.onerror = function () { ko(new Error('No se pudo cargar ' + url)); };
      document.head.appendChild(s);
    });
  }

  // ---------- conversión de tipos Arrow -> JavaScript ----------
  // typeId de Arrow: Int=2, Float=3, Utf8=5, Bool=6, Decimal=7, Date=8, Time=9, Timestamp=10, Interval=11, List=12, Struct=13
  function pad(n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; }
  function isoFecha(ms) {
    var d = new Date(ms);
    var y = d.getUTCFullYear();
    return (y < 0 ? '-' : '') + pad(Math.abs(y), 4) + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function isoMarca(ms) {
    var d = new Date(ms);
    var frac = d.getUTCMilliseconds();
    return isoFecha(ms) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) +
      (frac ? '.' + pad(frac, 3) : '');
  }
  // Decimal de Arrow = entero de 128 bits (Uint32Array de 4 palabras, little-endian, complemento a 2).
  function decimalATexto(palabras, escala) {
    var v = BigInt(0), i;
    for (i = 3; i >= 0; i--) v = (v << BigInt(32)) | BigInt(palabras[i] >>> 0);
    if (palabras[3] & 0x80000000) v -= (BigInt(1) << BigInt(128));
    var neg = v < BigInt(0); if (neg) v = -v;
    var s = v.toString();
    if (escala > 0) {
      while (s.length <= escala) s = '0' + s;
      s = s.slice(0, s.length - escala) + '.' + s.slice(s.length - escala);
    }
    return (neg ? '-' : '') + s;
  }
  function aNumeroSeguro(texto) {
    // Devuelve Number si no pierde precisión (≤15 cifras significativas); si no, el texto exacto.
    var n = Number(texto);
    var cifras = texto.replace(/^-/, '').replace('.', '').replace(/^0+/, '').length;
    return (isFinite(n) && cifras <= 15) ? n : texto;
  }
  function horaTexto(micro) { // microsegundos desde medianoche (BigInt o Number) -> HH:MM:SS[.ffffff]
    var m = BigInt(micro), us = Number(m % BigInt(1000000)), seg = Number(m / BigInt(1000000));
    var t = pad(Math.floor(seg / 3600)) + ':' + pad(Math.floor(seg % 3600 / 60)) + ':' + pad(seg % 60);
    return us ? t + '.' + pad(us, 6).replace(/0+$/, '') : t;
  }
  // Arrow JS 17 lee mal los INTERVAL de DuckDB (month_day_nano): se decodifican del búfer crudo.
  function intervaloTexto(columna, i) {
    var datos = columna.data, k, d = null, pos = i;
    for (k = 0; k < datos.length; k++) { if (pos < datos[k].length) { d = datos[k]; break; } pos -= datos[k].length; }
    if (!d) return null;
    var b = (d.offset + pos) * 4, v = d.values;
    var meses = v[b], dias = v[b + 1];
    var nanos = (BigInt(v[b + 3]) << BigInt(32)) | BigInt(v[b + 2] >>> 0);
    var partes = [], anios = Math.trunc(meses / 12), mm = meses % 12;
    if (anios) partes.push(anios + (Math.abs(anios) === 1 ? ' year' : ' years'));
    if (mm) partes.push(mm + (Math.abs(mm) === 1 ? ' month' : ' months'));
    if (dias) partes.push(dias + (Math.abs(dias) === 1 ? ' day' : ' days'));
    if (nanos !== BigInt(0) || !partes.length) partes.push((nanos < BigInt(0) ? '-' : '') + horaTexto((nanos < BigInt(0) ? -nanos : nanos) / BigInt(1000)));
    return partes.join(' ');
  }
  function convertidor(tipo) {
    var id = tipo.typeId;
    if (id === 2) { // enteros: BigInt -> Number si es seguro, si no texto exacto
      return function (v) {
        if (typeof v === 'bigint') {
          return (v >= BigInt(Number.MIN_SAFE_INTEGER) && v <= BigInt(Number.MAX_SAFE_INTEGER)) ? Number(v) : v.toString();
        }
        return v;
      };
    }
    if (id === 7) { var esc = tipo.scale; return function (v) { return v == null ? null : aNumeroSeguro(decimalATexto(v, esc)); }; }
    if (id === 8) return function (v) { return v == null ? null : isoFecha(typeof v === 'bigint' ? Number(v) : v); };
    if (id === 10) {
      // Arrow JS devuelve la marca temporal en milisegundos (se pierden microsegundos al mostrar).
      return function (v) { return v == null ? null : isoMarca(typeof v === 'bigint' ? Number(v) : v); };
    }
    if (id === 9) return function (v) { return v == null ? null : horaTexto(v); };
    if (id === 11) return function (v, i, columna) { return v == null ? null : intervaloTexto(columna, i); };
    if (id === 3) return function (v) { return v; }; // Float32/64: Number
    if (id === 5 || id === 6) return function (v) { return v; };
    // Resto (hora, intervalos, listas, estructuras, uuid, bit…): texto legible y nunca excepción.
    return function (v) {
      if (v == null) return null;
      if (typeof v === 'bigint') return v.toString();
      try { return String(v); } catch (e) { return '[valor no representable]'; }
    };
  }
  function tablaAFilas(tabla, limite) {
    var campos = tabla.schema.fields;
    var nc = campos.length, n = tabla.numRows;
    var tope = Math.min(n, limite);
    var conv = [], cols = [], j, i;
    for (j = 0; j < nc; j++) { conv.push(convertidor(campos[j].type)); cols.push(tabla.getChildAt(j)); }
    var filas = new Array(tope);
    for (i = 0; i < tope; i++) {
      var fila = new Array(nc);
      for (j = 0; j < nc; j++) fila[j] = conv[j](cols[j].get(i), i, cols[j]);
      filas[i] = fila;
    }
    return {
      columnas: campos.map(function (c) { return c.name; }),
      tipos: campos.map(function (c) { return String(c.type); }),
      filas: filas, total: n, truncado: n > tope
    };
  }

  function mensajeDe(e) {
    var m = (e && e.message) ? e.message : String(e);
    return m.replace(/^Error:\s*/, '');
  }
  function enCola(fn) {
    var p = S.cola.then(fn, fn);
    S.cola = p.then(function () {}, function () {});
    return p;
  }
  function comillas(id) { return '"' + String(id).replace(/"/g, '""') + '"'; }
  function nombreSeguro(nombre) {
    var n = String(nombre).replace(/[^A-Za-z0-9_]/g, '_');
    if (!/^[A-Za-z_]/.test(n)) n = '_' + n;
    return n;
  }

  // Tablas que crea un bloque SQL (para aislar ejemplos que redefinen `pedidos` u otras tablas
  // entre s�). Cada bloque verificable es independiente; la conexi�n compartida no lo era.
  function tablasCreadas(sql) {
    var out = [], vistas = Object.create(null);
    var re = /create\s+(?:or\s+replace\s+)?(?:temp(?:orary)?\s+)?table\s+(?:if\s+not\s+exists\s+)?(?:"([^"]+)"|([A-Za-z_][A-Za-z0-9_]*))/gi, m;
    while ((m = re.exec(String(sql)))) {
      var nombre = String(m[1] || m[2] || '').trim();
      if (nombre && !vistas[nombre]) { vistas[nombre] = true; out.push(nombre); }
    }
    return out;
  }

  // ---------- API pública ----------
  function iniciar(opciones) {
    opciones = opciones || {};
    if (S.promesa && S.fase !== 'cerrado' && S.fase !== 'error') return S.promesa;
    S.fase = 'iniciando';
    S.promesa = (async function () {
      var t0 = ahora(), t = {};
      try {
        S.base = resolverBase(opciones.base);
        await cargarScript(S.base + FICHEROS.api);
        t.script = redondea(ahora() - t0);
        var duck = global.duckdb;
        if (!duck || !duck.AsyncDuckDB) throw new Error('El motor SQL no expone AsyncDuckDB.');
        var t1 = ahora();
        S.worker = new Worker(S.base + FICHEROS.worker); // worker clásico, mismo origen
        S.db = new duck.AsyncDuckDB(new duck.VoidLogger(), S.worker);
        await S.db.instantiate(S.base + FICHEROS.wasm, null); // descarga + compila + arranca el wasm
        t.instanciar = redondea(ahora() - t1);
        var t2 = ahora();
        S.con = await S.db.connect();
        t.conectar = redondea(ahora() - t2);
        S.fase = 'listo';
        return { ms: redondea(ahora() - t0), detalle: t, version: String(VERSION_MOTOR) };
      } catch (e) {
        S.fase = 'error';
        try { if (S.worker) S.worker.terminate(); } catch (e2) { /* nada */ }
        S.worker = S.db = S.con = null;
        throw new Error('No se pudo iniciar el motor SQL: ' + mensajeDe(e));
      }
    })();
    return S.promesa;
  }

  async function obtenerBytes(fuente) {
    if (typeof fuente === 'string') {
      if (/[\r\n]/.test(fuente)) { // con saltos de línea es el texto del CSV; si no, es una URL
        return new TextEncoder().encode(fuente.charCodeAt(0) === 0xFEFF ? fuente.slice(1) : fuente); // texto CSV
      }
      var r = await fetch(fuente);
      if (!r.ok) throw new Error('No se pudo leer el CSV (' + r.status + '): ' + fuente);
      return new Uint8Array(await r.arrayBuffer());
    }
    if (fuente instanceof ArrayBuffer) return new Uint8Array(fuente);
    if (fuente && fuente.buffer instanceof ArrayBuffer) return new Uint8Array(fuente.buffer, fuente.byteOffset, fuente.byteLength);
    throw new Error('registrarCSV: la fuente debe ser una URL, el texto del CSV o bytes.');
  }

  async function registrarInterno(nombre, bytes, opciones) {
      var t0 = ahora();
      var tabla = nombreSeguro(nombre);
      if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) bytes = bytes.subarray(3);
      var copia = bytes.slice(); // registerFileBuffer transfiere (vacía) el búfer: se guarda una copia para reponer la tabla
      var fichero = tabla + '.csv';
      await S.db.registerFileBuffer(fichero, bytes);
      var delim = opciones.delimitador ? ", delim='" + String(opciones.delimitador).replace(/'/g, "''") + "'" : '';
      await S.con.query('CREATE OR REPLACE TABLE ' + comillas(tabla) + " AS SELECT * FROM read_csv('" + fichero +
        "', header=true, auto_detect=true" + delim + ')');
      await S.db.dropFile(fichero); // el CSV ya está en la tabla: libera el búfer
      var info = tablaAFilas(await S.con.query('SELECT COUNT(*) AS n FROM ' + comillas(tabla)), 1);
      var cols = tablaAFilas(await S.con.query('DESCRIBE ' + comillas(tabla)), 1000);
      S.tablas[tabla] = { bytes: copia, opciones: opciones }; // se recuerda para reponerla si hay que reiniciar el motor
      return {
        tabla: tabla, filas: info.filas[0][0],
        columnas: cols.filas.map(function (f) { return { nombre: f[0], tipo: f[1] }; }),
        ms: redondea(ahora() - t0)
      };
  }

  function registrarCSV(nombre, fuente, opciones) {
    opciones = opciones || {};
    return enCola(async function () {
      if (S.fase !== 'listo') throw new Error('Llama antes a MotorSQL.iniciar().');
      return registrarInterno(nombre, await obtenerBytes(fuente), opciones);
    });
  }

  // Un motor de un solo hilo no puede interrumpir una consulta en curso: la única forma de cortarla
  // es matar el worker y volver a arrancar el motor, reponiendo las tablas registradas.
  async function reiniciarTrasLimite() {
    var tablas = S.tablas, base = S.base;
    try { if (S.worker) S.worker.terminate(); } catch (e) { /* nada */ }
    S.fase = 'cerrado'; S.promesa = null; S.worker = S.db = S.con = null; S.tablas = {};
    await iniciar({ base: base });
    for (var n in tablas) await registrarInterno(n, tablas[n].bytes.slice(), tablas[n].opciones);
  }

  function ejecutar(sql, opciones) {
    opciones = opciones || {};
    return enCola(async function () {
      var t0 = ahora();
      if (S.fase !== 'listo') {
        return { columnas: [], tipos: [], filas: [], ms: 0, msConsulta: 0, truncado: false, error: 'El motor SQL no está iniciado.' };
      }
      try {
        var t1 = ahora();
        if (opciones.aislar) {
          var creadas = tablasCreadas(sql);
          for (var ic = 0; ic < creadas.length; ic++) {
            if (S.tablas[creadas[ic]]) continue;
            try { await S.con.query('DROP TABLE IF EXISTS ' + comillas(creadas[ic])); } catch (eDrop) { /* nada */ }
          }
        }
        var limiteMs = opciones.timeoutMs === undefined ? TIMEOUT_MS : opciones.timeoutMs, reloj = null;
        var consulta = S.con.query(String(sql)), tabla;
        if (limiteMs > 0) {
          consulta.catch(function () { /* si se mata el worker, esta promesa se rechaza: ya se informa abajo */ });
          var limite = new Promise(function (ok, ko) { reloj = setTimeout(function () { ko(new Error('__limite__')); }, limiteMs); });
          try { tabla = await Promise.race([consulta, limite]); }
          catch (e) {
            if (e && e.message === '__limite__') {
              await reiniciarTrasLimite();
              return { columnas: [], tipos: [], filas: [], ms: redondea(ahora() - t0), msConsulta: 0, truncado: false, reiniciado: true,
                       error: 'La consulta superó el límite de ' + (limiteMs / 1000) + ' s y se detuvo. El motor se ha reiniciado y las tablas siguen disponibles.' };
            }
            throw e;
          } finally { clearTimeout(reloj); }
        } else { tabla = await consulta; }
        var msConsulta = redondea(ahora() - t1);
        var r = tablaAFilas(tabla, opciones.limite || LIMITE_FILAS);
        return { columnas: r.columnas, tipos: r.tipos, filas: r.filas, total: r.total, truncado: r.truncado,
                 ms: redondea(ahora() - t0), msConsulta: msConsulta };
      } catch (e) {
        // Error de SQL (sintaxis, tabla inexistente…): el motor sigue vivo y la siguiente consulta funciona.
        return { columnas: [], tipos: [], filas: [], ms: redondea(ahora() - t0), msConsulta: 0, truncado: false, error: mensajeDe(e) };
      }
    });
  }

  async function cerrar() {
    var w = S.worker, db = S.db, con = S.con;
    S.fase = 'cerrado'; S.promesa = null; S.worker = S.db = S.con = null; S.tablas = {};
    try { if (con) await con.close(); } catch (e) { /* nada */ }
    try { if (db) await db.terminate(); } catch (e) { /* nada */ }
    try { if (w) w.terminate(); } catch (e) { /* nada */ }
  }

  global.MotorSQL = {
    iniciar: iniciar, registrarCSV: registrarCSV, ejecutar: ejecutar, cerrar: cerrar,
    estado: function () { return S.fase; }, _conexion: function () { return S.con; }, ficheros: FICHEROS, version: VERSION_MOTOR
  };
})(typeof self !== 'undefined' ? self : this);
