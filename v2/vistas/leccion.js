/* Vista v2: leccion (#/c/:id). Carga la fase bajo demanda, muestra el contenido
   con su indice, acciones, quiz y navegacion anterior/siguiente. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var vivo = false;
  var montaje = 0;
  var raiz = null;
  var principalActual = null;
  var pendientesFase = Object.create(null);
  var cargaPython = null;

  function mejorarPython(principal, mio) {
    if (!principal || !principal.querySelector(".codigo code.lenguaje-python")) return;
    if (window.BloquePython) {
      window.BloquePython.mejorar(principal);
      return;
    }
    if (!cargaPython) {
      cargaPython = new Promise(function (resolver) {
        var script = document.createElement("script");
        script.src = "v2/python/bloque-python.js";
        script.async = true;
        script.setAttribute("data-v2-python-componente", "1");
        script.onload = function () { resolver(window.BloquePython || null); };
        script.onerror = function () { script.remove(); cargaPython = null; resolver(null); };
        document.head.appendChild(script);
      });
    }
    cargaPython.then(function (api) {
      if (api && vivo && mio === montaje && principal.isConnected) api.mejorar(principal);
    });
  }

  function notificarAprendizaje() {
    try {
      if (window.DataSchoolUI && typeof window.DataSchoolUI.refrescarAprendizaje === "function") window.DataSchoolUI.refrescarAprendizaje();
    } catch (e) { /* el monolito se refresca al entrar */ }
  }

  function limpiarPython(principal) {
    try {
      if (principal && window.BloquePython && typeof window.BloquePython.limpiar === "function") window.BloquePython.limpiar(principal);
    } catch (e) { /* sin componente */ }
  }

  function conectarOffline(principal, id, onChange) {
    if (!window.Offline || typeof window.Offline.conectar !== "function") return;
    Array.prototype.forEach.call(principal.querySelectorAll("[data-offline-resource]"), function (panel) { panel.remove(); });
    window.Offline.conectar(principal, "concepto", id, onChange);
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function perfil() {
    try {
      if (window.DataSchoolUI && typeof window.DataSchoolUI.perfilActivo === "function") return window.DataSchoolUI.perfilActivo() || "";
    } catch (e) { /* usar almacen */ }
    try { return localStorage.getItem("aprender.perfil") || ""; } catch (e) { return ""; }
  }

  function clave(base) {
    var p = perfil();
    return base + (p ? "." + p : "");
  }

  function leer(base, fallback) {
    try {
      var raw = localStorage.getItem(clave(base));
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function escribir(base, valor) {
    try { localStorage.setItem(clave(base), JSON.stringify(valor)); } catch (e) { /* sin almacen */ }
  }

  function cargarFase(fid) {
    if (window.CONTENIDO && window.CONTENIDO[fid]) return Promise.resolve();
    if (pendientesFase[fid]) return pendientesFase[fid];
    pendientesFase[fid] = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "datos/fase-" + fid + ".js";
      script.onload = function () { delete pendientesFase[fid]; resolve(); };
      script.onerror = function () { delete pendientesFase[fid]; script.remove(); reject(new Error("No se pudo cargar datos/fase-" + fid + ".js")); };
      document.head.appendChild(script);
    });
    return pendientesFase[fid];
  }

  function conceptos() {
    return (window.PORTAL && window.PORTAL.conceptos && typeof window.PORTAL.conceptos === "object") ? window.PORTAL.conceptos : {};
  }

  function orden() {
    var cs = conceptos();
    return Object.keys(cs).map(function (id) { return cs[id]; })
      .filter(function (c) { return c && c.id; })
      .sort(function (a, b) { return (Number(a.f) || 0) - (Number(b.f) || 0) || String(a.id).localeCompare(String(b.id)); });
  }

  function contenidoDe(id) {
    var cs = conceptos();
    var meta = cs[id];
    if (!meta) return null;
    return (window.CONTENIDO && window.CONTENIDO[meta.fid] && window.CONTENIDO[meta.fid][id]) || null;
  }

  function marcar(id, campo, valor) {
    var progreso = leer("aprender.v1.progreso", {});
    var reg = progreso[id] && typeof progreso[id] === "object" ? progreso[id] : {};
    if (valor === undefined) valor = !reg[campo];
    reg[campo] = valor;
    reg.ts = Date.now();
    if (campo === "dominado" && valor) reg.visto = true;
    if (campo === "visto" && !valor && reg.dominado) reg.dominado = false;
    progreso[id] = reg;
    escribir("aprender.v1.progreso", progreso);
    escribir("aprender.v1.ultimo", id);
    notificarAprendizaje();
    return reg;
  }

  function dosDigitos(n) { return n < 10 ? "0" + n : String(n); }

  function hoyISO() {
    var d = new Date();
    return d.getFullYear() + "-" + dosDigitos(d.getMonth() + 1) + "-" + dosDigitos(d.getDate());
  }

  function sumarDias(fecha, dias) {
    var p = String(fecha).split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + Number(dias || 0));
    return d.getFullYear() + "-" + dosDigitos(d.getMonth() + 1) + "-" + dosDigitos(d.getDate());
  }

  function leerRawSeguro(base) {
    for (var intento = 0; intento < 2; intento++) {
      try {
        var raw = localStorage.getItem(clave(base));
        if (raw === null || raw === undefined || raw === "") return { ok: true, raw: null, valor: null };
        try { return { ok: true, raw: raw, valor: JSON.parse(raw) }; }
        catch (e) { return { ok: false, raw: null, valor: null }; }
      } catch (e) { /* reintentar la lectura */ }
    }
    return { ok: false, raw: null, valor: null };
  }

  function mapaDe(valor) {
    return valor && typeof valor === "object" && !Array.isArray(valor) ? valor : {};
  }

  function escribirMapaControlado(base, mapa) {
    var k = clave(base);
    var texto = JSON.stringify(mapa);
    try { localStorage.setItem(k, texto); } catch (e) { return { ok: false, escrito: false }; }
    for (var intento = 0; intento < 2; intento++) {
      try { if (localStorage.getItem(k) === texto) return { ok: true, escrito: true }; } catch (e) { /* reintentar */ }
    }
    return { ok: false, escrito: true };
  }

  function restaurarRaw(base, raw) {
    var k = clave(base);
    try {
      if (raw === null) localStorage.removeItem(k);
      else localStorage.setItem(k, raw);
      return true;
    } catch (e) { return false; }
  }

  function programarSobreMapa(srs, claveIntento, correcta, marcaLeccion) {
    var base = srs[claveIntento] && typeof srs[claveIntento] === "object" && !Array.isArray(srs[claveIntento]) ? srs[claveIntento] : { ef: 2.5, iv: 0, reps: 0, aciertos: 0, fallos: 0 };
    var t = {};
    Object.keys(base).forEach(function (k) { t[k] = base[k]; });
    var calidad = correcta ? 4 : 1;
    var ef0 = Number.isFinite(Number(t.ef)) ? Number(t.ef) : 2.5;
    var reps = Number.isFinite(Number(t.reps)) && Number(t.reps) > 0 ? Math.floor(Number(t.reps)) : 0;
    var iv = Number.isFinite(Number(t.iv)) && Number(t.iv) > 0 ? Number(t.iv) : 0;
    if (calidad <= 3) { reps = 0; iv = 1; }
    else {
      reps += 1;
      iv = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(iv * ef0);
    }
    var ef = Math.max(1.3, ef0 + (0.1 - (5 - calidad) * (0.08 + (5 - calidad) * 0.02)));
    var hoy = hoyISO();
    t.reps = reps;
    t.iv = iv;
    t.ef = ef;
    t.venc = sumarDias(hoy, iv);
    t.ultimo = hoy;
    if (correcta) t.aciertos = (Number(t.aciertos) || 0) + 1;
    else t.fallos = (Number(t.fallos) || 0) + 1;
    if (correcta) {
      if (!Array.isArray(t.dias)) t.dias = [];
      if (t.dias.indexOf(hoy) < 0) {
        t.dias.push(hoy);
        t.dias.sort();
        if (t.dias.length > 60) t.dias = t.dias.slice(-60);
      }
    }
    if (typeof marcaLeccion === "string" && marcaLeccion) t.ultimoIntentoLeccion = marcaLeccion;
    srs[claveIntento] = t;
    return t;
  }

  function nuevoIdIntento() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    } catch (e) { /* sin crypto */ }
    return "i" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function limpiarMarcaIntento(lista, idIntento) {
    return lista.map(function (it) {
      if (!it || it.id !== idIntento) return it;
      var c = {};
      Object.keys(it).forEach(function (k) { c[k] = it[k]; });
      c.estado = null;
      return c;
    });
  }

  function registrarIntento(id, indice, elegida, correcta) {
    var claveIntento = id + "#" + indice;
    var lecIntentos = leerRawSeguro("aprender.v1.intentos");
    var lecSrs = leerRawSeguro("aprender.v1.srs");
    var lecEntregas = leerRawSeguro("aprender.v1.repaso.entregas");
    if (!lecIntentos.ok || !lecSrs.ok || !lecEntregas.ok) return false;
    var intentos = mapaDe(lecIntentos.valor);
    var srs = mapaDe(lecSrs.valor);
    var lista = Array.isArray(intentos[claveIntento]) ? intentos[claveIntento].slice() : [];
    var pendiente = null;
    for (var pi = 0; pi < lista.length; pi++) {
      if (lista[pi] && lista[pi].estado === "pendiente-leccion" && lista[pi].id) { pendiente = lista[pi]; break; }
    }
    if (pendiente) {
      // Resolver primero la operación anterior pendiente; si el nuevo clic es otra opción, no se
      // consume: después se registra como intento nuevo. Si repite la misma, solo se reconcilia.
      var card = srs[claveIntento];
      var aplicada = !!(card && card.ultimoIntentoLeccion === pendiente.id);
      if (!aplicada) {
        programarSobreMapa(srs, claveIntento, !!pendiente.correcta, pendiente.id);
        var resS = escribirMapaControlado("aprender.v1.srs", srs);
        if (!resS.ok) {
          if (resS.escrito) restaurarRaw("aprender.v1.srs", lecSrs.raw);
          return false;
        }
      }
      var intentosLimpio = mapaDe(JSON.parse(JSON.stringify(intentos)));
      intentosLimpio[claveIntento] = limpiarMarcaIntento(lista, pendiente.id);
      var resI = escribirMapaControlado("aprender.v1.intentos", intentosLimpio);
      if (!resI.ok) {
        if (resI.escrito) restaurarRaw("aprender.v1.intentos", lecIntentos.raw);
        if (!aplicada) restaurarRaw("aprender.v1.srs", lecSrs.raw);
        return false;
      }
      intentos = intentosLimpio;
      lista = Array.isArray(intentos[claveIntento]) ? intentos[claveIntento].slice() : [];
      lecIntentos = { ok: true, raw: JSON.stringify(intentos), valor: intentos };
      lecSrs = { ok: true, raw: JSON.stringify(srs), valor: srs };
      if (String(pendiente.elegida) === String(elegida) && (!!pendiente.correcta) === correcta) {
        notificarAprendizaje();
        return true;
      }
    }
    var guardado = {
      id: nuevoIdIntento(),
      fecha: hoyISO(),
      elegida: String(elegida),
      correcta: !!correcta,
      seguro: null,
      segundos: 0,
      revision: "",
      ayuda: 0,
      confianza: null,
      justificacion: "",
      estado: "pendiente-leccion"
    };
    lista.push(guardado);
    var recortados = lista.length > 5 ? lista.slice(0, lista.length - 5) : [];
    var pruebas = recortados.filter(function (it) { return it && typeof it.id === "string" && it.id.indexOf("e:") === 0; });
    if (pruebas.length) {
      var entregas = mapaDe(lecEntregas.valor);
      var cambioBits = false;
      pruebas.forEach(function (prueba) {
        var resto = prueba.id.slice(2);
        var sep = resto.lastIndexOf(":");
        if (sep <= 0) return;
        var idReg = resto.slice(0, sep);
        var claveP = resto.slice(sep + 1);
        var reg = entregas[idReg];
        if (!reg || reg.estado !== "pendiente" || !Array.isArray(reg.detalle)) return;
        var idx = -1;
        for (var k = 0; k < reg.detalle.length; k++) {
          var item = reg.detalle[k];
          if (Array.isArray(item) && item[0] === claveP) { idx = k; break; }
        }
        if (idx < 0) return;
        var longitud = reg.detalle.length * 2 + 1;
        var bits = typeof reg.a === "string" && reg.a.length === longitud ? reg.a.split("") : new Array(longitud).fill("0");
        if (bits[2 * idx] !== "1") {
          bits[2 * idx] = "1";
          var copia = {};
          Object.keys(reg).forEach(function (kk) { copia[kk] = reg[kk]; });
          copia.a = bits.join("");
          entregas[idReg] = copia;
          cambioBits = true;
        }
      });
      if (cambioBits) {
        var escrituraPrueba = escribirMapaControlado("aprender.v1.repaso.entregas", entregas);
        if (!escrituraPrueba.ok) {
          if (escrituraPrueba.escrito) restaurarRaw("aprender.v1.repaso.entregas", lecEntregas.raw);
          return false;
        }
      }
    }
    var intentosNuevo = mapaDe(JSON.parse(JSON.stringify(intentos)));
    var esPendienteProtegido = function (it) {
      if (!it || it === guardado) return false;
      var id = String(it.id || "");
      return !id.startsWith("e:") && (it.estado === "pendiente-repaso" || it.estado === "pendiente-rep" || it.estado === "pendiente-leccion");
    };
    var pendientes = lista.filter(esPendienteProtegido);
    var completados = lista.filter(function (it) { return !esPendienteProtegido(it); });
    var conservar = {};
    pendientes.forEach(function (it) { conservar[it.id] = true; });
    completados.slice(-5).forEach(function (it) { if (it && it.id) conservar[it.id] = true; });
    intentosNuevo[claveIntento] = lista.filter(function (it) { return (it && conservar[it.id]) || (it && !it.id && pendientes.indexOf(it) >= 0); });
    var srsNuevo = mapaDe(JSON.parse(JSON.stringify(srs)));
    programarSobreMapa(srsNuevo, claveIntento, !!correcta, guardado.id);
    var resIntentos = escribirMapaControlado("aprender.v1.intentos", intentosNuevo);
    if (!resIntentos.ok) {
      if (resIntentos.escrito) restaurarRaw("aprender.v1.intentos", lecIntentos.raw);
      return false;
    }
    var resSrs = escribirMapaControlado("aprender.v1.srs", srsNuevo);
    if (!resSrs.ok) {
      if (resSrs.escrito) restaurarRaw("aprender.v1.srs", lecSrs.raw);
      restaurarRaw("aprender.v1.intentos", lecIntentos.raw);
      return false;
    }
    try {
      var limpiar = mapaDe(JSON.parse(JSON.stringify(intentosNuevo)));
      limpiar[claveIntento] = limpiarMarcaIntento(limpiar[claveIntento], guardado.id);
      var resLimpiar = escribirMapaControlado("aprender.v1.intentos", limpiar);
      if (!resLimpiar.ok && !resLimpiar.escrito) escribirMapaControlado("aprender.v1.intentos", limpiar);
    } catch (e) { /* el marcador y la tarjeta permiten reconciliar después */ }
    if (pruebas.length) {
      try {
        var aplicados = leer("aprender.v1.repaso.intentos.aplicados", {});
        if (!aplicados || typeof aplicados !== "object" || Array.isArray(aplicados)) aplicados = {};
        pruebas.forEach(function (it) { aplicados[it.id] = true; });
        var claves = Object.keys(aplicados);
        if (claves.length > 200) claves.slice(0, claves.length - 200).forEach(function (k) { delete aplicados[k]; });
        escribir("aprender.v1.repaso.intentos.aplicados", aplicados);
      } catch (e) { /* la prueba ya quedó en el registro pendiente */ }
    }
    notificarAprendizaje();
    return true;
  }
  function copiarTexto(texto) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(texto);
    } catch (e) { /* sin portapapeles */ }
    return Promise.reject(new Error("Sin portapapeles"));
  }

  function conectar(principal, id, cont) {
    var copias = principal.querySelectorAll("[data-copiar]");
    Array.prototype.forEach.call(copias, function (boton) {
      boton.addEventListener("click", function () {
        var caja = boton.closest(".codigo");
        var codigo = caja ? caja.querySelector("pre code") : null;
        var estado = caja ? caja.querySelector("[data-copiar-estado]") : null;
        copiarTexto(codigo ? codigo.textContent : "").then(function () {
          if (estado) estado.textContent = "Copiado";
        }, function () {
          if (estado) estado.textContent = "Selecciona el texto para copiar";
        });
      });
    });

    var quizzes = principal.querySelectorAll(".quiz");
    Array.prototype.forEach.call(quizzes, function (quiz) {
      var indice = parseInt(quiz.getAttribute("data-quiz"), 10);
      var pregunta = cont.quizzes && cont.quizzes[indice];
      if (!pregunta) return;
      var opciones = quiz.querySelectorAll(".opcion");
      Array.prototype.forEach.call(opciones, function (boton) {
        boton.addEventListener("click", function () {
          if (quiz.getAttribute("data-respondida") === "1") return;
          var elegida = Number(boton.getAttribute("data-opcion"));
          var correcta = elegida === Number(pregunta.a);
          var explicacion = quiz.querySelector(".quiz-explicacion");
          var veredicto = quiz.querySelector(".quiz-veredicto");
          if (!veredicto) {
            veredicto = document.createElement("p");
            veredicto.className = "quiz-veredicto nota-pie";
            veredicto.setAttribute("role", "status");
            veredicto.setAttribute("tabindex", "-1");
            if (explicacion && explicacion.parentNode) explicacion.parentNode.insertBefore(veredicto, explicacion);
            else quiz.appendChild(veredicto);
          }
          var registrado = registrarIntento(id, indice, elegida, correcta);
          if (registrado === false) {
            veredicto.textContent = "No se ha podido guardar el intento completo. No se ha dado la pregunta por respondida; inténtalo de nuevo.";
            veredicto.setAttribute("role", "alert");
            try { veredicto.focus({ preventScroll: false }); } catch (e) { veredicto.focus(); }
            return;
          }
          Array.prototype.forEach.call(opciones, function (b) {
            var n = Number(b.getAttribute("data-opcion"));
            b.classList.toggle("correcta", n === Number(pregunta.a));
            b.classList.toggle("incorrecta", n === elegida && !correcta);
            b.disabled = true;
          });
          if (explicacion) explicacion.hidden = false;
          veredicto.textContent = correcta ? "Respuesta correcta." : "Respuesta incorrecta. Revisa la explicación.";
          veredicto.setAttribute("role", "status");
          quiz.setAttribute("data-respondida", "1");
          try { veredicto.focus({ preventScroll: false }); } catch (e) { veredicto.focus(); }
        });
      });
    });

    var enlacesIndice = principal.querySelectorAll("#indice-ficha .indice-enlace");
    Array.prototype.forEach.call(enlacesIndice, function (enlace) {
      enlace.addEventListener("click", function (ev) {
        var destino = document.getElementById(enlace.getAttribute("data-indice"));
        if (!destino) return;
        ev.preventDefault();
        if (destino.scrollIntoView) destino.scrollIntoView({ block: "start" });
        if (!destino.hasAttribute("tabindex")) destino.setAttribute("tabindex", "-1");
        try { destino.focus({ preventScroll: true }); } catch (e) { destino.focus(); }
      });
    });

    var acciones = principal.querySelectorAll("[data-marcar]");
    function actualizarAcciones(reg) {
      Array.prototype.forEach.call(acciones, function (b) {
        var campo = b.getAttribute("data-marcar");
        var activo = campo === "visto" ? !!(reg && (reg.visto || reg.dominado)) : !!(reg && reg[campo]);
        b.classList.toggle("activo", activo);
        b.textContent = campo === "visto" ? (activo ? "Visto" : "Marcar como visto") : (activo ? "Dominado" : "Marcar como dominado");
        b.setAttribute("aria-pressed", String(activo));
      });
    }
    Array.prototype.forEach.call(acciones, function (boton) {
      boton.addEventListener("click", function () {
        var campo = boton.getAttribute("data-marcar");
        var progreso = leer("aprender.v1.progreso", {});
        var actual = progreso[id] && (campo === "visto" ? (progreso[id].visto || progreso[id].dominado) : progreso[id][campo]);
        var nuevo = marcar(id, campo, !actual);
        actualizarAcciones(nuevo);
      });
    });
  }

  function htmlError(id) {
    return '<div class="v2-leccion"><div class="migas"><a href="#/">Inicio</a> › <a href="#/temario">Temario</a> › No encontrada</div>' +
      '<div class="estado-error" id="concepto-no-existe" role="alert">' +
      '<h1 class="estado-titulo">No hay ningún concepto «' + esc(id) + '»</h1>' +
      '<p>No existe una ficha con ese identificador.</p>' +
      '<p class="acciones-fila"><a class="boton" href="#/temario">Volver al temario</a> <a class="boton" href="#/buscar">Buscar</a></p></div></div>';
  }

  function vecinos(id, cont) {
    var cs = conceptos();
    var lista = orden();
    var i = lista.findIndex(function (c) { return c.id === id; });
    var prereqs = (cont && Array.isArray(cont.prerequisitos)) ? cont.prerequisitos : ((cs[id] && cs[id].p) || []);
    var ant = null;
    for (var k = 0; k < prereqs.length; k++) if (cs[prereqs[k]]) { ant = cs[prereqs[k]]; break; }
    var sig = lista.filter(function (c) {
      var ps = cs[c.id] && Array.isArray(cs[c.id].p) ? cs[c.id].p : [];
      return c.id !== id && ps.indexOf(id) >= 0;
    })[0] || null;
    if (!ant) ant = i > 0 ? lista[i - 1] : null;
    if (!sig) sig = i >= 0 && i < lista.length - 1 ? lista[i + 1] : null;
    return { ant: ant, sig: sig };
  }

  function htmlEjercicioSql() {
    return '<section class="leccion-ejercicio" id="ejercicio-sql" aria-labelledby="ejercicio-sql-titulo">' +
      '<h2 id="ejercicio-sql-titulo">Ejercicio</h2>' +
      '<p>Usa la tabla <code>pedidos</code> del ejemplo, con cinco filas. Escribe una consulta que devuelva <strong>los pedidos sin ciudad conocida</strong>, mostrando <code>id</code>, <code>cliente</code>, <code>importe</code>, <code>fecha</code> y <code>ciudad</code>, ordenados por fecha y, a igualdad de fecha, por id.</p>' +
      '<p class="nota-pie">El esqueleto trae el error más común de esta lección. Corrige el filtro y pulsa «Comprobar consulta»: se ejecuta en tu navegador y se comparan columnas, filas, valores, nulos y orden. «Ver resultado esperado» muestra el resultado de referencia sin sustituir tu consulta.</p>' +
      '<label class="leccion-ejercicio-etiqueta" for="ejercicio-sql-editor">Tu consulta SQL para el ejercicio</label>' +
      '<textarea id="ejercicio-sql-editor" class="leccion-ejercicio-editor" rows="5" spellcheck="false">SELECT id, cliente, importe, fecha, ciudad\nFROM pedidos\nWHERE ciudad = NULL\nORDER BY fecha, id;</textarea>' +
      '<p class="acciones-fila leccion-ejercicio-acciones">' +
        '<button type="button" class="boton primario" id="ejercicio-sql-comprobar">Comprobar consulta</button>' +
        '<button type="button" class="boton" id="ejercicio-sql-esperado">Ver resultado esperado</button>' +
      '</p>' +
      '<p class="leccion-ejercicio-estado nota-pie" id="ejercicio-sql-estado" role="status" aria-live="polite"></p>' +
      '<div id="ejercicio-sql-resultado"></div>' +
    '</section>';
  }

  function htmlVista(id, cont) {
    var vec = vecinos(id, cont);
    var ant = vec.ant;
    var sig = vec.sig;
    var progreso = leer("aprender.v1.progreso", {});
    var reg = progreso[id] || {};
    var visto = !!(reg.visto || reg.dominado);
    var h2s = [];
    var html = cont.html || "";
    var re = /<h2([^>]*)>([\s\S]*?)<\/h2>/gi;
    var m;
    while ((m = re.exec(html))) {
      var attrs = m[1] || "";
      var texto = m[2].replace(/<[^>]+>/g, "").replace(/&[^;]+;/g, " ").replace(/\s+/g, " ").trim();
      var idm = /id="([^"]+)"/i.exec(attrs);
      if (!idm) {
        var slug = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        attrs += ' id="' + slug + '"';
        html = html.slice(0, m.index) + "<h2" + attrs + ">" + m[2] + "</h2>" + html.slice(m.index + m[0].length);
        re.lastIndex = m.index + ("<h2" + attrs + ">" + m[2] + "</h2>").length;
        idm = [null, slug];
      }
      h2s.push({ id: idm[1], texto: texto });
    }
    var indice = h2s.map(function (h, n) {
      return '<li><button type="button" class="indice-enlace" data-indice="' + esc(h.id) + '"><span class="indice-n">' + (n + 1) + '.</span>' + esc(h.texto) + "</button></li>";
    }).join("");
    var abierto = false;
    try { abierto = window.matchMedia("(min-width: 1100px)").matches; } catch (e) { abierto = false; }
    var etiquetas = [];
    if (cont.tags) {
      (Array.isArray(cont.tags) ? cont.tags : String(cont.tags).split(",")).forEach(function (t) {
        var limpio = String(t).trim();
        if (limpio) etiquetas.push('<span class="pastilla">' + esc(limpio) + "</span>");
      });
    }
    var prereqs = Array.isArray(cont.prerequisitos) ? cont.prerequisitos : [];
    var prereqHtml = prereqs.length
      ? "<p class=\"nota-pie\">Antes: " + prereqs.map(function (pid) {
          var pc = conceptos()[pid];
          return '<a href="#/c/' + encodeURIComponent(pid) + '">' + esc(pc ? pc.t : pid) + "</a>";
        }).join(", ") + "</p>"
      : "";
    return '<div class="v2-leccion" data-v2-leccion="1">' +
      '<div class="migas"><a href="#/">Inicio</a> › <a href="#/temario">Temario</a> › Fase ' + esc(cont.fase || "") + " › " + esc(cont.titulo || id) + "</div>" +
      '<header class="cabecera-concepto">' +
        "<h1>" + esc(cont.titulo || id) + "</h1>" +
        '<p class="resumen-ficha">' + esc(cont.resumen || "") + "</p>" +
        '<p class="nivel-ficha">Nivel: <strong>' + esc(cont.nivel || "sin nivel") + "</strong></p>" +
        '<details class="ficha-meta" id="ficha-meta"><summary><span>Detalles ▾</span></summary>' +
          '<div class="ficha-meta-cuerpo"><div class="etiquetas"><span class="pastilla">Fase ' + esc(cont.fase || "") + "</span>" + etiquetas.join("") + "</div>" + prereqHtml + "</div>" +
        "</details>" +
      "</header>" +
      '<div class="ficha-cuerpo">' +
        '<nav class="indice-ficha" id="indice-ficha" aria-label="En esta página">' +
          '<details' + (abierto ? " open" : "") + '><summary class="indice-ficha-titulo">En esta página</summary><ol>' + indice + "</ol></details>" +
        "</nav>" +
        '<article id="contenido-concepto">' + html + "</article>" +
      "</div>" +
      (id === "sql-select-y-filtros" ? htmlEjercicioSql() : "") +
      '<div class="acciones-concepto">' +
        '<button type="button" class="boton' + (visto ? " activo" : "") + '" data-marcar="visto" aria-pressed="' + (visto ? "true" : "false") + '">' + (visto ? "Visto" : "Marcar como visto") + "</button>" +
        '<button type="button" class="boton' + (reg.dominado ? " activo" : "") + '" data-marcar="dominado" aria-pressed="' + (reg.dominado ? "true" : "false") + '">' + (reg.dominado ? "Dominado" : "Marcar como dominado") + "</button>" +
        '<a class="boton" href="#/progreso">Ver mi progreso</a>' +
      "</div>" +
      '<div class="cierre-ficha">' +
        '<p class="cierre-ficha-rotulo">Lo siguiente</p>' +
        (sig ? '<h2>' + esc(sig.t) + '</h2><p class="acciones-fila"><a class="boton primario" href="#/c/' + encodeURIComponent(sig.id) + '">Seguir con esta ficha</a></p>'
             : '<h2>Has llegado al final del temario</h2><p class="acciones-fila"><a class="boton primario" href="#/progreso">Ver mi progreso</a></p>') +
      "</div>" +
      '<nav class="anterior-siguiente" aria-label="Fichas anterior y siguiente">' +
        (ant ? '<a href="#/c/' + encodeURIComponent(ant.id) + '"><span class="rotulo">Anterior</span>' + esc(ant.t) + "</a>" : "<span></span>") +
        (sig ? '<a href="#/c/' + encodeURIComponent(sig.id) + '" style="text-align:right"><span class="rotulo">Siguiente</span>' + esc(sig.t) + " →</a>" : "<span></span>") +
      "</nav>" +
    "</div>";
  }

  function conectarEjercicio(principal, id, mio) {
    if (id !== "sql-select-y-filtros") return;
    var panel = principal.querySelector("#ejercicio-sql");
    if (!panel) return;
    var editor = panel.querySelector("#ejercicio-sql-editor");
    var boton = panel.querySelector("#ejercicio-sql-comprobar");
    var botonEsperado = panel.querySelector("#ejercicio-sql-esperado");
    var estado = panel.querySelector("#ejercicio-sql-estado");
    var salida = panel.querySelector("#ejercicio-sql-resultado");
    var esperado = {
      columnas: ["id", "cliente", "importe", "fecha", "ciudad"],
      filas: [
        [2, "Luis", 80, "2024-01-06", null],
        [5, "Luis", 45.25, "2024-01-06", null]
      ]
    };
    var setupSql = "DROP TABLE IF EXISTS pedidos;\n" +
      "CREATE TABLE pedidos (id INTEGER, cliente TEXT, importe DOUBLE, fecha DATE, ciudad TEXT);\n" +
      "INSERT INTO pedidos VALUES\n" +
      "  (1, 'Ana',   120.50, DATE '2024-01-05', 'Madrid'),\n" +
      "  (2, 'Luis',   80.00, DATE '2024-01-06', NULL),\n" +
      "  (3, 'Ana',   200.00, DATE '2024-01-06', 'Madrid'),\n" +
      "  (4, 'Marta',   NULL, DATE '2024-01-07', 'Sevilla'),\n" +
      "  (5, 'Luis',    45.25, DATE '2024-01-06', NULL);";
    var motor = null;
    var ocupado = false;

    function vigente() { return vivo && mio === montaje && principal.isConnected; }

    function tabla(columnas, filas) {
      var html = '<div class="tabla"><table><thead><tr>' +
        (columnas || []).map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") +
        "</tr></thead><tbody>" +
        (filas || []).map(function (f) {
          return "<tr>" + f.map(function (v) { return "<td>" + (v === null || v === undefined ? "NULL" : esc(v)) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
      return html;
    }

    function esNumeroFinito(v) { return typeof v === "number" && isFinite(v); }

    function esFechaISO(s) {
      if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
      var p = s.split("-").map(Number);
      var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
      return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
    }

    function coincide(resultado) {
      if (!resultado || resultado.error) return false;
      var cols = resultado.columnas || [];
      if (cols.length !== esperado.columnas.length) return false;
      for (var i = 0; i < cols.length; i++) if (String(cols[i]).toLowerCase() !== esperado.columnas[i]) return false;
      var filas = resultado.filas || [];
      if (filas.length !== esperado.filas.length) return false;
      for (var r = 0; r < filas.length; r++) {
        var fila = filas[r], exp = esperado.filas[r];
        if (!fila || fila.length !== exp.length) return false;
        if (!esNumeroFinito(fila[0]) || fila[0] !== exp[0]) return false;
        if (typeof fila[1] !== "string" || fila[1] !== exp[1]) return false;
        if (!esNumeroFinito(fila[2]) || Math.abs(fila[2] - exp[2]) > 1e-9) return false;
        if (typeof fila[3] !== "string" || !esFechaISO(fila[3]) || fila[3] !== exp[3]) return false;
        if (fila[4] !== null) return false;
      }
      return true;
    }

    function obtenerMotor() {
      if (motor) return Promise.resolve(motor);
      var apiPromise;
      if (window.BloqueSQL) apiPromise = Promise.resolve(window.BloqueSQL);
      else if (window.DataSchoolUI && typeof window.DataSchoolUI.cargarBloqueSql === "function") apiPromise = window.DataSchoolUI.cargarBloqueSql(principal).then(function () { return window.BloqueSQL; });
      else apiPromise = new Promise(function (resolver) {
        var script = document.createElement("script");
        script.src = "v2/sql/bloque-sql.js";
        script.async = true;
        script.onload = function () { resolver(window.BloqueSQL || null); };
        script.onerror = function () { script.remove(); resolver(null); };
        document.head.appendChild(script);
      });
      return apiPromise.then(function (api) {
        if (!api) throw new Error("No se pudo cargar el componente SQL.");
        return api.cargarMotor().then(function (m) {
          if (m.estado() !== "listo") return m.iniciar({ base: api.vendorUrl }).then(function () { return m; });
          return m;
        });
      }).then(function (m) { if (vigente()) motor = m; return m; });
    }

    botonEsperado.addEventListener("click", function () {
      if (!vigente()) return;
      estado.textContent = "Resultado esperado del ejercicio (no sustituye tu consulta).";
      salida.innerHTML = tabla(esperado.columnas, esperado.filas);
    });

    boton.addEventListener("click", function () {
      if (ocupado || !vigente()) return;
      ocupado = true;
      boton.disabled = true;
      estado.textContent = "Ejecutando tu consulta en el navegador…";
      salida.innerHTML = "";
      obtenerMotor().then(function (m) {
        if (!vigente()) return null;
        return m.ejecutar(setupSql).then(function (preparacion) {
          if (preparacion && preparacion.error) throw new Error(preparacion.error);
          if (!vigente()) return null;
          return m.ejecutar(editor.value || "");
        });
      }).then(function (resultado) {
        if (!vigente() || !resultado) return;
        if (resultado.error) {
          estado.textContent = "Error en la consulta: " + resultado.error;
          return;
        }
        if (coincide(resultado)) {
          estado.textContent = "Correcto: columnas, filas, valores, nulos y orden coinciden.";
          salida.innerHTML = tabla(resultado.columnas, resultado.filas);
        } else {
          estado.textContent = "La consulta aún no cumple el enunciado: revisa las columnas, las filas, los valores nulos y el orden.";
          if ((resultado.columnas || []).length) salida.innerHTML = '<p class="nota-pie">Tu resultado:</p>' + tabla(resultado.columnas, resultado.filas);
        }
      }).catch(function (error) {
        if (!vigente()) return;
        estado.textContent = "No se pudo comprobar la consulta: " + (error && error.message ? error.message : String(error));
      }).then(function () {
        ocupado = false;
        if (vigente() && boton.isConnected) boton.disabled = false;
      });
    });
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    var id = pintado && pintado.arg ? String(pintado.arg) : "";
    if (!principal) return;
    var mio = ++montaje;
    vivo = true;
    raiz = null;
    limpiarPython(principalActual);
    principalActual = principal;
    var cs = conceptos();
    var meta = cs[id];
    if (!meta) {
      principal.innerHTML = htmlError(id);
      return;
    }
    escribir("aprender.v1.ultimo", id);
    notificarAprendizaje();
    principal.innerHTML = '<div class="v2-leccion"><p class="nota-pie">Cargando la ficha…</p></div>';
    cargarFase(meta.fid).then(function () {
      if (!vivo || mio !== montaje || !principal.isConnected) return;
      var cont = contenidoDe(id);
      if (!cont) {
        principal.innerHTML = htmlError(id);
        return;
      }
      principal.innerHTML = htmlVista(id, cont);
      raiz = principal.querySelector(".v2-leccion");
      conectar(principal, id, cont);
      conectarEjercicio(principal, id, mio);
      if (window.DataSchoolUI) {
        if (typeof window.DataSchoolUI.prepararMedidasUI === "function") window.DataSchoolUI.prepararMedidasUI(principal);
        if (typeof window.DataSchoolUI.cargarBloqueSql === "function" && principal.querySelector("[data-bloque-sql], .codigo code.lenguaje-sql")) {
          window.DataSchoolUI.cargarBloqueSql(principal);
        }
      }
      mejorarPython(principal, mio);
      conectarOffline(principal, id, function () {});
    }).catch(function (error) {
      if (!vivo || mio !== montaje || !principal.isConnected) return;
      var mensaje = error && error.message ? error.message : "No se pudo cargar el contenido de esta ficha";
      principal.innerHTML = '<h1>' + esc((meta && meta.t) || "No se ha podido cargar") + '</h1>' +
        '<div class="estado-error" role="alert"><p class="estado-titulo" id="contenido-error">' + esc(mensaje) + '.</p>' +
        '<p>Puede faltar material en este equipo.</p>' +
        '<p><button type="button" class="boton primario" data-reintentar-vista="1">Reintentar</button> <a class="boton" href="#/temario">Volver al temario</a></p></div>';
      var reintentar = principal.querySelector("[data-reintentar-vista]");
      if (reintentar) reintentar.addEventListener("click", function () { montar(pintado); });
      conectarOffline(principal, id, function () { montar(pintado); });
    });
  }

  function desmontar() {
    vivo = false;
    montaje++;
    limpiarPython(principalActual);
    principalActual = null;
    raiz = null;
  }

  window.V2.registrar("leccion", { montar: montar, desmontar: desmontar });
})();
