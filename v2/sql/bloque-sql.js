/* Bloque SQL reutilizable de Data School v2.
   Pinta un editor, un boton «Ejecutar» y la tabla de resultados. El motor SQL
   (motor-sql.js + duckdb-wasm) NO se pide hasta que se pulsa «Ejecutar»; el
   bloque se puede montar en portada, ficha y datasets sin cargar nada pesado
   en la carga inicial. API: window.BloqueSQL.crear(opciones), montar(), mejorar(). */
(function (global) {
  "use strict";
  if (!global || global.BloqueSQL) return;

  var scriptActual = "";
  try {
    if (typeof document !== "undefined" && document.currentScript && document.currentScript.src) scriptActual = document.currentScript.src;
  } catch (error) { /* sin document */ }
  var base = scriptActual ? new URL(".", scriptActual).href : new URL("v2/sql/", document.baseURI).href;
  var MOTOR_URL = new URL("motor-sql.js", base).href;
  var VENDOR_URL = new URL("../../vendor/duckdb/", base).href;
  var CSS_URL = new URL("bloque-sql.css", base).href;

  var contador = 0;
  var cssPuesta = false;
  var cargaMotor = null;
  var registradas = Object.create(null);

  function asegurarCss() {
    if (cssPuesta || typeof document === "undefined") return;
    cssPuesta = true;
    if (document.querySelector('link[data-bloque-sql-css="1"]')) return;
    var hoja = document.createElement("link");
    hoja.rel = "stylesheet";
    hoja.href = CSS_URL;
    hoja.setAttribute("data-bloque-sql-css", "1");
    document.head.appendChild(hoja);
  }

  function cargarMotor() {
    if (global.MotorSQL) return Promise.resolve(global.MotorSQL);
    if (cargaMotor) return cargaMotor;
    cargaMotor = new Promise(function (resolver, rechazar) {
      var script = document.createElement("script");
      script.src = MOTOR_URL;
      script.async = true;
      script.setAttribute("data-bloque-sql-motor", "1");
      script.onload = function () {
        if (global.MotorSQL) resolver(global.MotorSQL);
        else { cargaMotor = null; rechazar(new Error("El motor SQL no se registro al cargarse.")); }
      };
      script.onerror = function () {
        if (script.parentNode) script.parentNode.removeChild(script);
        cargaMotor = null;
        rechazar(new Error("No se pudo cargar el motor SQL."));
      };
      document.head.appendChild(script);
    });
    return cargaMotor;
  }

  function nombreSeguro(nombre) {
    var n = String(nombre == null ? "" : nombre).replace(/[^A-Za-z0-9_]/g, "_");
    if (!/^[A-Za-z_]/.test(n)) n = "_" + n;
    return n;
  }

  function tablasDe(opciones) {
    if (Array.isArray(opciones.tablas) && opciones.tablas.length) {
      return opciones.tablas.map(function (t) {
        return { nombre: nombreSeguro(t.nombre || t.tabla || t.id), url: t.url || t.fichero || ("datos/datasets/" + (t.dataset || t.id) + ".csv") };
      }).filter(function (t) { return t.url; });
    }
    if (opciones.dataset || opciones.url || opciones.fichero) {
      var nombre = nombreSeguro(opciones.tabla || opciones.dataset || "datos");
      var url = opciones.url || opciones.fichero || ("datos/datasets/" + opciones.dataset + ".csv");
      return [{ nombre: nombre, url: url }];
    }
    return [];
  }

  function registrarTabla(motor, tabla) {
    var clave = tabla.nombre + "|" + tabla.url;
    if (!registradas[clave]) {
      registradas[clave] = motor.registrarCSV(tabla.nombre, tabla.url).catch(function (error) {
        delete registradas[clave];
        throw error;
      });
    }
    return registradas[clave];
  }

  function textoCelda(valor, columna, opciones) {
    if (valor === null || valor === undefined) {
      if (opciones.rotularTotal && columna === 0) return "Total";
      return opciones.textoNulo === undefined ? "NULL" : String(opciones.textoNulo);
    }
    return String(valor);
  }

  function construirEn(contenedor, opciones) {
    opciones = opciones || {};
    asegurarCss();
    contenedor.className = (contenedor.className ? contenedor.className + " " : "") + "bloque-sql";
    if (opciones.id) contenedor.id = opciones.id;
    contenedor.innerHTML = "";
    contenedor.setAttribute("data-bloque-sql-montado", "1");
    contenedor.setAttribute("data-bloque-sql-estado", "sin-cargar");
    contenedor.setAttribute("data-bloque-sql-ejecuciones", "0");

    var idEditor = "bloque-sql-" + (++contador);
    var etiqueta = document.createElement("label");
    etiqueta.className = "bloque-sql-etiqueta";
    etiqueta.htmlFor = idEditor;
    etiqueta.textContent = opciones.etiqueta || "Consulta SQL";

    var tablas = tablasDe(opciones);
    var editor = document.createElement("textarea");
    editor.id = idEditor;
    editor.className = "bloque-sql-editor";
    editor.rows = opciones.filas || 5;
    editor.spellcheck = false;
    editor.setAttribute("aria-label", etiqueta.textContent);
    editor.value = opciones.sql != null ? String(opciones.sql) :
      (tablas.length ? "SELECT * FROM " + tablas[0].nombre + " LIMIT 10;" : "");

    var acciones = document.createElement("div");
    acciones.className = "bloque-sql-acciones";
    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton primario bloque-sql-ejecutar";
    boton.textContent = opciones.textoBoton || "Ejecutar";
    acciones.appendChild(boton);

    var estado = document.createElement("p");
    estado.className = "bloque-sql-estado";
    estado.setAttribute("role", "status");
    estado.setAttribute("aria-live", "polite");
    estado.textContent = opciones.estadoInicial || "Motor sin cargar.";

    var aviso = document.createElement("p");
    aviso.className = "nota-pie bloque-sql-aviso";
    aviso.textContent = opciones.aviso || "El motor SQL se descarga solo al pulsar «Ejecutar» (unos 8 MB la primera vez).";

    var salida = document.createElement("div");
    salida.className = "bloque-sql-salida";

    var enCurso = false;
    var ejecuciones = 0;

    function pintarError(mensaje) {
      salida.innerHTML = "";
      var caja = document.createElement("pre");
      caja.className = "bloque-sql-error";
      caja.setAttribute("role", "alert");
      caja.textContent = mensaje;
      salida.appendChild(caja);
      contenedor.setAttribute("data-bloque-sql-estado", "error");
    }

    function pintarResultado(resultado) {
      salida.innerHTML = "";
      var tabla = document.createElement("table");
      tabla.className = "bloque-sql-tabla";
      var thead = document.createElement("thead");
      var filaCabecera = document.createElement("tr");
      (resultado.columnas || []).forEach(function (columna) {
        var th = document.createElement("th");
        th.scope = "col";
        th.textContent = columna;
        filaCabecera.appendChild(th);
      });
      thead.appendChild(filaCabecera);
      tabla.appendChild(thead);
      var tbody = document.createElement("tbody");
      (resultado.filas || []).forEach(function (fila) {
        var tr = document.createElement("tr");
        fila.forEach(function (valor, i) {
          var td = document.createElement("td");
          td.textContent = textoCelda(valor, i, opciones);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tabla.appendChild(tbody);
      var envoltorio = document.createElement("div");
      envoltorio.className = "bloque-sql-tabla-envoltorio";
      envoltorio.appendChild(tabla);
      salida.appendChild(envoltorio);
      if (!(resultado.filas || []).length) {
        var vacio = document.createElement("p");
        vacio.className = "nota-pie bloque-sql-vacio";
        vacio.textContent = "La consulta no devolvió filas.";
        salida.appendChild(vacio);
      }
    }

    async function ejecutar() {
      if (enCurso) return;
      enCurso = true;
      boton.disabled = true;
      estado.classList.remove("error");
      salida.innerHTML = "";
      var inicio = (global.performance && performance.now) ? performance.now() : Date.now();
      try {
        var motorListo = global.MotorSQL && global.MotorSQL.estado() === "listo";
        contenedor.setAttribute("data-bloque-sql-estado", motorListo ? "ejecutando" : "cargando");
        estado.textContent = motorListo ? "Ejecutando la consulta…" : "Cargando el motor SQL (la primera vez descarga unos 8 MB)…";
        var motor = await cargarMotor();
        if (motor.estado() !== "listo") {
          await motor.iniciar({ base: opciones.baseVendor || VENDOR_URL });
        }
        if (tablas.length) {
          estado.textContent = "Cargando los datos del conjunto…";
          for (var i = 0; i < tablas.length; i++) await registrarTabla(motor, tablas[i]);
        }
        estado.textContent = "Ejecutando la consulta…";
        contenedor.setAttribute("data-bloque-sql-estado", "ejecutando");
        var opcionesMotor = { aislar: true };
        if (opciones.limite) opcionesMotor.limite = opciones.limite;
        var resultado = await motor.ejecutar(editor.value, opcionesMotor);
        var msTotal = Math.round((((global.performance && performance.now) ? performance.now() : Date.now()) - inicio) * 10) / 10;
        if (resultado.error) {
          pintarError(resultado.error);
          estado.textContent = "Error en la consulta.";
          estado.classList.add("error");
        } else {
          pintarResultado(resultado);
          contenedor.setAttribute("data-bloque-sql-estado", "listo");
          var texto = (resultado.filas ? resultado.filas.length : 0) + (resultado.filas && resultado.filas.length === 1 ? " fila" : " filas") +
            " en " + msTotal + " ms (consulta " + (resultado.msConsulta != null ? resultado.msConsulta : resultado.ms) + " ms).";
          if (resultado.truncado) texto += " Se muestran las primeras " + resultado.filas.length + " de " + resultado.total + ".";
          estado.textContent = texto;
          estado.dataset.msTotal = String(msTotal);
          estado.dataset.msConsulta = String(resultado.msConsulta != null ? resultado.msConsulta : resultado.ms);
        }
      } catch (error) {
        pintarError(error && error.message ? error.message : String(error));
        estado.textContent = "No se pudo ejecutar la consulta.";
        estado.classList.add("error");
      } finally {
        ejecuciones++;
        contenedor.setAttribute("data-bloque-sql-ejecuciones", String(ejecuciones));
        enCurso = false;
        boton.disabled = false;
      }
    }

    boton.addEventListener("click", ejecutar);

    contenedor.appendChild(etiqueta);
    contenedor.appendChild(editor);
    contenedor.appendChild(acciones);
    contenedor.appendChild(estado);
    contenedor.appendChild(aviso);
    contenedor.appendChild(salida);

    contenedor.__bloqueSQL = { editor: editor, boton: boton, estado: estado, salida: salida, ejecutar: ejecutar };
    return contenedor;
  }

  function crear(opciones) {
    var contenedor = document.createElement("div");
    return construirEn(contenedor, opciones);
  }

  function leerOpciones(contenedor) {
    var d = contenedor.dataset || {};
    var opciones = {};
    if (d.id) opciones.id = d.id;
    if (d.sql !== undefined) opciones.sql = d.sql;
    if (d.dataset) opciones.dataset = d.dataset;
    if (d.tabla) opciones.tabla = d.tabla;
    if (d.url) opciones.url = d.url;
    if (d.fichero) opciones.fichero = d.fichero;
    if (d.etiqueta) opciones.etiqueta = d.etiqueta;
    else if (d.titulo) opciones.etiqueta = d.titulo;
    if (d.rotularTotal === "1" || d.rotularTotal === "true") opciones.rotularTotal = true;
    if (d.filas) opciones.filas = Number(d.filas);
    if (d.textoBoton) opciones.textoBoton = d.textoBoton;
    if (d.aviso) opciones.aviso = d.aviso;
    if (d.tablas) {
      try { opciones.tablas = JSON.parse(d.tablas); } catch (error) { /* atributo opcional */ }
    }
    return opciones;
  }

  function mejorar(raiz) {
    raiz = raiz || document;
    if (!raiz || !raiz.querySelectorAll) return;
    Array.prototype.forEach.call(raiz.querySelectorAll("[data-bloque-sql]"), function (contenedor) {
      if (contenedor.getAttribute("data-bloque-sql-montado") === "1") return;
      construirEn(contenedor, leerOpciones(contenedor));
    });
    Array.prototype.forEach.call(raiz.querySelectorAll(".codigo"), function (caja) {
      if (caja.getAttribute("data-bloque-sql-mejorado") === "1") return;
      var codigo = caja.querySelector("code.lenguaje-sql");
      if (!codigo) return;
      caja.setAttribute("data-bloque-sql-mejorado", "1");
      var acciones = document.createElement("div");
      acciones.className = "bloque-sql-invocar";
      var boton = document.createElement("button");
      boton.type = "button";
      boton.className = "boton bloque-sql-abrir";
      boton.textContent = "Ejecutar en navegador";
      acciones.appendChild(boton);
      var destino = null;
      boton.addEventListener("click", function () {
        if (destino) {
          destino.hidden = !destino.hidden;
          if (!destino.hidden) {
            var editor = destino.querySelector("textarea");
            if (editor) editor.focus();
          }
          return;
        }
        destino = document.createElement("div");
        destino.className = "bloque-sql-en-ficha";
        destino.appendChild(crear({
          sql: codigo.textContent || codigo.innerText || "",
          etiqueta: "Consulta SQL de la ficha",
          filas: 10,
        }));
        acciones.parentNode.insertBefore(destino, acciones.nextSibling);
        var editor = destino.querySelector("textarea");
        if (editor) editor.focus();
      });
      if (caja.parentNode) caja.parentNode.insertBefore(acciones, caja.nextSibling);
    });
  }

  function montar(contenedor, opciones) {
    if (!contenedor) throw new Error("BloqueSQL.montar necesita un contenedor.");
    return construirEn(contenedor, opciones || {});
  }

  function cerrar() {
    registradas = Object.create(null);
    if (global.MotorSQL && typeof global.MotorSQL.cerrar === "function") return global.MotorSQL.cerrar();
    return Promise.resolve();
  }

  global.BloqueSQL = {
    crear: crear,
    montar: montar,
    mejorar: mejorar,
    cargarMotor: cargarMotor,
    cerrar: cerrar,
    motorUrl: MOTOR_URL,
    vendorUrl: VENDOR_URL,
    cssUrl: CSS_URL
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { mejorar(document); });
    else mejorar(document);
  }
})(typeof self !== "undefined" ? self : this);
