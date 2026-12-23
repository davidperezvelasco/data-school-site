/* Vista v2: progreso (#/progreso). Avance real por tronco y salida, con
   exportacion e importacion del perfil local. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var vivo = false;
  var montaje = 0;
  var raiz = null;
  var perfilActivo = null;
  var BASES = [
    "aprender.v1.progreso",
    "aprender.v1.srs",
    "aprender.v1.pref",
    "aprender.v1.dias",
    "aprender.v1.ultimo",
    "aprender.v1.intentos"
  ];

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function perfilPagina() {
    try {
      if (window.DataSchoolUI && typeof window.DataSchoolUI.perfilActivo === "function") return window.DataSchoolUI.perfilActivo() || "";
    } catch (e) { /* usar almacen */ }
    try { return localStorage.getItem("aprender.perfil") || ""; } catch (e) { return ""; }
  }

  function perfil() {
    return perfilActivo === null ? perfilPagina() : perfilActivo;
  }

  function clave(base) {
    var p = perfil();
    return base + (p ? "." + p : "");
  }

  function clavesActivas() {
    var p = perfil();
    var mapa = {};
    BASES.forEach(function (base) { mapa[base + (p ? "." + p : "")] = base; });
    return mapa;
  }

  function esFechaISO(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
  }

  function leer(base, fallback) {
    try {
      var raw = localStorage.getItem(clave(base));
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function esObjeto(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }

  function rutasDatos() {
    return window.V2_RUTAS || { TRONCO_IDS: [], ORDEN: [], SALIDAS: {} };
  }

  function conceptos() {
    return (window.PORTAL && window.PORTAL.conceptos) ? window.PORTAL.conceptos : {};
  }

  function resumen(ids, progreso) {
    var cs = conceptos();
    var validos = ids.filter(function (id) { return !!cs[id]; });
    var vistos = 0;
    var dominados = 0;
    validos.forEach(function (id) {
      var r = progreso[id];
      if (!r || typeof r !== "object") return;
      if (r.visto || r.dominado) vistos++;
      if (r.dominado) dominados++;
    });
    var total = validos.length;
    return {
      total: total,
      vistos: vistos,
      dominados: dominados,
      pct: total ? Math.round((vistos / total) * 100) : 0
    };
  }

  function htmlTarjeta(nombre, descripcion, ids, progreso) {
    var r = resumen(ids, progreso);
    return '<article class="progreso-avance">' +
      "<h2>" + esc(nombre) + "</h2>" +
      (descripcion ? '<p class="nota-pie">' + esc(descripcion) + "</p>" : "") +
      '<p class="progreso-cifra"><strong>' + r.vistos + "</strong> / " + r.total + " vistos, <strong>" + r.dominados + "</strong> dominados</p>" +
      '<div class="progreso-barra" role="progressbar" aria-label="' + esc(nombre) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + r.pct + '"><span style="width:' + r.pct + '%"></span></div>' +
      '<p class="nota-pie">' + r.pct + "% completado</p>" +
    "</article>";
  }

  function htmlVista() {
    var R = rutasDatos();
    var progreso = leer("aprender.v1.progreso", {});
    var intentos = leer("aprender.v1.intentos", {});
    var ultimo = leer("aprender.v1.ultimo", null);
    var cs = conceptos();
    var todos = Object.keys(cs);
    var global = resumen(todos, progreso);
    var nIntentos = 0;
    var aciertos = 0;
    Object.keys(intentos).forEach(function (k) {
      var lista = intentos[k];
      if (!Array.isArray(lista)) return;
      nIntentos += lista.length;
      aciertos += lista.filter(function (i) { return i && i.correcta; }).length;
    });
    var salidas = (R.ORDEN || []).map(function (slug) {
      var s = R.SALIDAS[slug] || {};
      return htmlTarjeta(s.nombre || slug, s.rol || "", s.ids || [], progreso);
    }).join("");
    var perfilNombre = perfil() || "invitado";
    return '<div class="v2-progreso" data-v2-progreso="1">' +
      '<div class="migas"><a href="#/">Inicio</a> › Progreso</div>' +
      "<h1>Tu progreso</h1>" +
      '<p class="portada-definicion">Perfil local <strong>' + esc(perfilNombre) + "</strong>. Todo se guarda en este navegador; nada se envía a ningún servidor.</p>" +
      '<section class="progreso-resumen">' +
        '<h2>En conjunto</h2>' +
        '<p class="progreso-cifra"><strong>' + global.vistos + "</strong> / " + global.total + " conceptos vistos, <strong>" + global.dominados + "</strong> dominados</p>" +
        '<div class="progreso-barra" role="progressbar" aria-label="Progreso total" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + global.pct + '"><span style="width:' + global.pct + '%"></span></div>' +
        '<p class="nota-pie">' + nIntentos + (nIntentos === 1 ? " respuesta de quiz registrada" : " respuestas de quiz registradas") + " (últimas 5 por pregunta)" + (nIntentos ? ", " + Math.round((aciertos / nIntentos) * 100) + "% correctas" : "") + "</p>" +
        (typeof ultimo === "string" && cs[ultimo] ? '<p class="nota-pie">Última ficha abierta: <a href="#/c/' + encodeURIComponent(ultimo) + '">' + esc(cs[ultimo].t) + "</a></p>" : "") +
        '<p class="acciones-fila"><a class="boton" href="#/repaso">Repasar preguntas</a></p>' +
      "</section>" +
      '<section><h2>Tronco común</h2><div class="progreso-rejilla">' + htmlTarjeta("Tronco común", "La base compartida por las cuatro salidas.", R.TRONCO_IDS || [], progreso) + "</div></section>" +
      '<section><h2>Por salida</h2><div class="progreso-rejilla">' + salidas + "</div></section>" +
      '<section class="progreso-acciones">' +
        "<h2>Exportar e importar</h2>" +
        '<p class="nota-pie">La copia incluye solo tus datos de estudio del perfil local <strong>' + esc(perfilNombre) + "</strong> (progreso, repaso, intentos, preferencias, días y última ficha). No incluye datos de otros perfiles, colas, cachés ni claves ajenas. Al importar se sustituyen esas claves del perfil: las que no traiga la copia se eliminan.</p>" +
        '<p class="acciones-fila">' +
          '<button type="button" class="boton primario" id="progreso-exportar">Exportar mis datos</button>' +
          '<button type="button" class="boton" id="progreso-importar">Importar copia</button>' +
          '<input id="progreso-importar-archivo" type="file" accept="application/json,.json" hidden>' +
        "</p>" +
        '<div id="progreso-confirmar" class="progreso-confirmar" hidden></div>' +
        '<p id="progreso-estado" role="status" class="nota-pie"></p>' +
      "</section>" +
    "</div>";
  }

  function recuperarJournalExport(activas) {
    var sufijo = perfil() ? "." + perfil() : "";
    var claveJournal = "aprender.v1.importacion" + sufijo;
    var raw;
    try { raw = localStorage.getItem(claveJournal); } catch (e) { return false; }
    if (!raw) return true;
    try {
      var j = JSON.parse(raw);
      if (!j || typeof j !== "object" || !j.objetivo || typeof j.objetivo !== "object") return false;
      var obj = j.objetivo;
      var prev = j.previos && typeof j.previos === "object" ? j.previos : {};
      var claves = Object.keys(activas);
      var actual = {};
      claves.forEach(function (k) { actual[k] = localStorage.getItem(k); });
      var igualObj = claves.every(function (k) { var e = Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : null; return actual[k] === e; });
      var igualPrev = claves.every(function (k) { var e = Object.prototype.hasOwnProperty.call(prev, k) ? prev[k] : null; return actual[k] === e; });
      if (igualObj || igualPrev) {
        localStorage.removeItem("aprender.v1.estudio.operaciones" + sufijo);
        localStorage.removeItem(claveJournal);
        return true;
      }
      var posterior = claves.some(function (k) {
        var eo = Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : null;
        var ep = Object.prototype.hasOwnProperty.call(prev, k) ? prev[k] : null;
        return actual[k] !== eo && actual[k] !== ep;
      });
      if (posterior) { localStorage.removeItem(claveJournal); return true; }
      localStorage.removeItem("aprender.v1.estudio.operaciones" + sufijo);
      claves.forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(obj, k)) localStorage.setItem(k, obj[k]);
        else localStorage.removeItem(k);
      });
      var ok = claves.every(function (k) { var e = Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : null; return localStorage.getItem(k) === e; });
      if (!ok) return false;
      localStorage.removeItem(claveJournal);
      return true;
    } catch (e) { return false; }
  }

  function exportar() {
    var activasPrev = clavesActivas();
    if (!recuperarJournalExport(activasPrev)) return { ok: false, mensaje: "Hay una importación pendiente sin resolver; recarga Progreso antes de exportar." };
    if (window.DataSchoolUI && typeof window.DataSchoolUI.prepararExportacion === "function") {
      var prep;
      try { prep = window.DataSchoolUI.prepararExportacion(); } catch (e) { prep = { ok: false, mensaje: "No se ha podido comprobar el estado de Repaso; no se ha exportado la copia." }; }
      if (!prep || !prep.ok) return { ok: false, mensaje: (prep && prep.mensaje) || "No se ha podido preparar la exportación; no se ha exportado nada." };
    }
    var activas = clavesActivas();
    var datos = { version: 1, exportado: new Date().toISOString(), perfil: perfil(), claves: {} };
    var n = 0;
    try {
      Object.keys(activas).forEach(function (k) {
        var v = localStorage.getItem(k);
        if (v !== null) {
          if (k.indexOf("aprender.v1.intentos") === 0) {
            try {
              var mapa = JSON.parse(v);
              if (mapa && typeof mapa === "object" && !Array.isArray(mapa)) {
                Object.keys(mapa).forEach(function (kk) {
                  if (Array.isArray(mapa[kk]) && mapa[kk].length === 0) delete mapa[kk];
                });
                v = JSON.stringify(mapa);
                if (mapa && Object.keys(mapa).length === 0) { n++; return; }
              }
            } catch (e) { /* se valida al importar */ }
          }
          datos.claves[k] = v; n++;
        }
      });
      if (!n) return { ok: false, mensaje: "No hay datos de estudio que exportar todavía." };
      var blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "data-school-progreso.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      return { ok: true, mensaje: "Copia exportada: data-school-progreso.json (solo perfil " + (perfil() || "invitado") + ")." };
    } catch (e) {
      return { ok: false, mensaje: "No se pudo exportar la copia en este navegador." };
    }
  }

  function progresoValido(v) {
    if (!esObjeto(v)) return false;
    return Object.keys(v).every(function (id) {
      var r = v[id];
      if (!esObjeto(r)) return false;
      if ("visto" in r && typeof r.visto !== "boolean") return false;
      if ("dominado" in r && typeof r.dominado !== "boolean") return false;
      if ("ts" in r && !(typeof r.ts === "number" && isFinite(r.ts))) return false;
      if ("leido" in r) {
        var l = r.leido;
        if (!esObjeto(l) || !(typeof l.ts === "number" && isFinite(l.ts)) || !(typeof l.segundos === "number" && isFinite(l.segundos) && l.segundos >= 0)) return false;
      }
      if ("practica" in r) {
        var p = r.practica;
        if (!esObjeto(p)) return false;
        var ranuras = Object.keys(p);
        for (var j = 0; j < ranuras.length; j++) {
          var e = p[ranuras[j]];
          if (!esObjeto(e)) return false;
          if (!(typeof e.ts === "number" && isFinite(e.ts) && e.ts >= 0)) return false;
          if ("resuelto" in e && typeof e.resuelto !== "boolean") return false;
          if ("pista" in e && typeof e.pista !== "boolean") return false;
          if ("solucion" in e && typeof e.solucion !== "boolean") return false;
          if ("autoevaluacion" in e && typeof e.autoevaluacion !== "string" && typeof e.autoevaluacion !== "boolean") return false;
        }
      }
      if ("aplazado" in r) {
        var a = r.aplazado;
        if (!esObjeto(a) || !esFechaISO(a.hasta)) return false;
        if ("ts" in a && !(typeof a.ts === "number" && isFinite(a.ts))) return false;
        if ("motivo" in a && typeof a.motivo !== "string") return false;
      }
      return true;
    });
  }

  function srsValido(v) {
    if (!esObjeto(v)) return false;
    return Object.keys(v).every(function (k) {
      var t = v[k];
      if (!esObjeto(t)) return false;
      if (!esFechaISO(t.venc)) return false;
      if (!(typeof t.ef === "number" && isFinite(t.ef) && t.ef >= 1.3)) return false;
      if (!(typeof t.iv === "number" && isFinite(t.iv) && t.iv >= 0)) return false;
      var enteros = ["reps", "aciertos", "fallos"];
      for (var n = 0; n < enteros.length; n++) {
        var c = enteros[n];
        if (!(typeof t[c] === "number" && Number.isInteger(t[c]) && t[c] >= 0)) return false;
      }
      if ("ultimo" in t && !esFechaISO(t.ultimo)) return false;
      if ("dias" in t) {
        if (!Array.isArray(t.dias) || t.dias.length > 60 || !t.dias.every(esFechaISO)) return false;
        if (new Set(t.dias).size !== t.dias.length) return false;
      }
      return true;
    });
  }

  function intentosValido(v) {
    if (!esObjeto(v)) return false;
    return Object.keys(v).every(function (k) {
      var lista = v[k];
      if (!Array.isArray(lista) || lista.length === 0 || lista.length > 5) return false;
      return lista.every(function (it) {
        if (!esObjeto(it)) return false;
        if (typeof it.correcta !== "boolean") return false;
        if (!esFechaISO(it.fecha)) return false;
        if (!("elegida" in it) || (it.elegida !== null && typeof it.elegida !== "string" && typeof it.elegida !== "number")) return false;
        if (!("seguro" in it) || (it.seguro !== null && ["poco", "bastante", "mucho"].indexOf(it.seguro) < 0)) return false;
        if (!(typeof it.segundos === "number" && isFinite(it.segundos) && it.segundos >= 0)) return false;
        if ("id" in it && typeof it.id !== "string") return false;
        if ("ayuda" in it && !(typeof it.ayuda === "number" && Number.isInteger(it.ayuda) && it.ayuda >= 0)) return false;
        if ("confianza" in it && it.confianza !== null && ["baja", "media", "alta"].indexOf(it.confianza) < 0) return false;
        if ("revision" in it && typeof it.revision !== "string") return false;
        if ("justificacion" in it && typeof it.justificacion !== "string") return false;
        if ("estado" in it && it.estado !== null && typeof it.estado !== "string") return false;
        return true;
      });
    });
  }

  function prefValido(v) {
    if (!esObjeto(v)) return false;
    var numeros = ["repasoDia", "objetivoDia", "intentosMax", "diasAbandono", "pendientesMax"];
    for (var n = 0; n < numeros.length; n++) {
      var c = numeros[n];
      if (c in v && !(typeof v[c] === "number" && Number.isInteger(v[c]) && v[c] >= 1)) return false;
    }
    if ("horasDia" in v && !(typeof v.horasDia === "number" && isFinite(v.horasDia) && v.horasDia > 0)) return false;
    if ("examen" in v && v.examen !== "" && v.examen !== null && !esFechaISO(v.examen)) return false;
    if ("modoRespuesta" in v && ["inmediata", "diferida", "interactiva"].indexOf(v.modoRespuesta) < 0) return false;
    if ("modoSesion" in v && ["inmediata", "diferida", "interactiva"].indexOf(v.modoSesion) < 0) return false;
    if ("cualCuenta" in v && ["mejor", "ultima", "primera", "media"].indexOf(v.cualCuenta) < 0) return false;
    var booleanos = ["seguridadDeclarada", "avisarPrerequisitos"];
    for (var b = 0; b < booleanos.length; b++) {
      if (booleanos[b] in v && typeof v[booleanos[b]] !== "boolean") return false;
    }
    return Object.keys(v).every(function (k) {
      var x = v[k];
      return typeof x === "string" || typeof x === "boolean" || (typeof x === "number" && isFinite(x)) || x === null;
    });
  }

  function diasValido(v) {
    if (!esObjeto(v)) return false;
    return Object.keys(v).every(function (k) {
      return esFechaISO(k) && typeof v[k] === "number" && Number.isInteger(v[k]) && v[k] >= 0;
    });
  }

  function valorValido(base, texto) {
    var v;
    try { v = JSON.parse(texto); } catch (e) { return false; }
    if (base === "aprender.v1.ultimo") return v === null || typeof v === "string";
    if (base === "aprender.v1.progreso") return progresoValido(v);
    if (base === "aprender.v1.srs") return srsValido(v);
    if (base === "aprender.v1.intentos") return intentosValido(v);
    if (base === "aprender.v1.dias") return diasValido(v);
    if (base === "aprender.v1.pref") return prefValido(v);
    return false;
  }

  function validarCopia(datos) {
    if (!esObjeto(datos)) return { ok: false, mensaje: "El archivo no tiene el formato de copia de Data School." };
    if (datos.version !== 1) return { ok: false, mensaje: "La copia no corresponde a la versión 1 de Data School." };
    if (datos.entregaPendiente === true) {
      return { ok: false, mensaje: "Este rescate incluye una entrega de Repaso pendiente a medias y no se puede restaurar como copia completa. Termina la entrega en Repaso y vuelve a exportar." };
    }
    if (!esObjeto(datos.claves)) return { ok: false, mensaje: "La copia no contiene claves de progreso." };
    var nombres = Object.keys(datos.claves);
    if (!nombres.length) return { ok: false, mensaje: "La copia está vacía." };
    var activas = clavesActivas();
    for (var i = 0; i < nombres.length; i++) {
      var k = nombres[i];
      if (!Object.prototype.hasOwnProperty.call(activas, k)) {
        return { ok: false, mensaje: "La copia contiene claves que no pertenecen a este perfil o no son de progreso." };
      }
      if (typeof datos.claves[k] !== "string" || !valorValido(activas[k], datos.claves[k])) {
        return { ok: false, mensaje: "La copia tiene datos inválidos en " + k + "." };
      }
    }
    return { ok: true, claves: datos.claves, destino: perfil() || "invitado" };
  }

  function aplicarCopia(validada) {
    if (perfilPagina() !== perfil()) {
      return { ok: false, mensaje: "El perfil activo cambió; vuelve a abrir Progreso para importar la copia en el perfil correcto." };
    }
    var activas = clavesActivas();
    var sufijo = perfil() ? "." + perfil() : "";
    var internas = ["aprender.v1.estudio.operaciones" + sufijo];
    var claveJournal = "aprender.v1.importacion" + sufijo;
    var previos = {};
    var objetivo = validada.claves;
    try {
      Object.keys(activas).forEach(function (k) { previos[k] = localStorage.getItem(k); });
      internas.forEach(function (k) { previos[k] = localStorage.getItem(k); });
    } catch (e) {
      return { ok: false, mensaje: "No se pudo leer el estado actual; no se ha modificado nada." };
    }
    if (window.DataSchoolUI && typeof window.DataSchoolUI.prepararImportacion === "function") {
      var prep;
      try { prep = window.DataSchoolUI.prepararImportacion(); } catch (e) { prep = { ok: false, mensaje: "No se ha podido comprobar el estado de Repaso; no se ha modificado nada." }; }
      if (!prep || !prep.ok) return { ok: false, mensaje: (prep && prep.mensaje) || "No se ha podido preparar la importación; no se ha modificado nada." };
      try {
        Object.keys(activas).forEach(function (k) { previos[k] = localStorage.getItem(k); });
        internas.forEach(function (k) { previos[k] = localStorage.getItem(k); });
      } catch (e) {
        return { ok: false, mensaje: "No se pudo leer el estado actual; no se ha modificado nada." };
      }
    }
    var alteradas = [];
    try {
      var previosPub = {};
      Object.keys(activas).forEach(function (k) { previosPub[k] = previos[k]; });
      localStorage.setItem(claveJournal, JSON.stringify({ perfil: perfil(), objetivo: objetivo, previos: previosPub }));
    } catch (e) {
      return { ok: false, mensaje: "No se pudo guardar la copia en este navegador; se conservó el estado anterior." };
    }
    try {
      internas.forEach(function (k) {
        localStorage.removeItem(k);
        alteradas.push(k);
      });
      Object.keys(activas).forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(objetivo, k)) {
          localStorage.removeItem(k);
          alteradas.push(k);
        }
      });
      Object.keys(objetivo).forEach(function (k) {
        localStorage.setItem(k, objetivo[k]);
        alteradas.push(k);
      });
      Object.keys(activas).forEach(function (k) {
        var esperado = Object.prototype.hasOwnProperty.call(objetivo, k) ? objetivo[k] : null;
        if (localStorage.getItem(k) !== esperado) throw new Error("verificación");
      });
      try { localStorage.removeItem(claveJournal); } catch (ignorado) { /* se limpiara al arrancar */ }
    } catch (e) {
      // Liberar solo las claves que se han tocado y restaurar sus valores previos; las demás
      // no se borran nunca. La instantánea se leyó completa antes de empezar.
      alteradas.forEach(function (k) { try { localStorage.removeItem(k); } catch (ignorado) { /* nada */ } });
      alteradas.forEach(function (k) {
        if (previos[k] !== null) {
          try { localStorage.setItem(k, previos[k]); } catch (ignorado) { /* se verifica abajo */ }
        }
      });
      try { localStorage.removeItem(claveJournal); } catch (ignorado) { /* nada */ }
      var conservado = Object.keys(activas).every(function (k) {
        try { return localStorage.getItem(k) === previos[k]; } catch (ignorado) { return false; }
      });
      return {
        ok: false,
        mensaje: conservado
          ? "No se pudo guardar la copia en este navegador; se conservó el estado anterior."
          : "No se pudo guardar la copia ni restaurar todo el estado anterior. Revisa tu copia."
      };
    }
    try {
      if (window.DataSchoolUI && typeof window.DataSchoolUI.refrescarAprendizaje === "function") window.DataSchoolUI.refrescarAprendizaje();
    } catch (e) { /* el monolito se refresca al entrar */ }
    var nClaves = Object.keys(objetivo).length;
    return { ok: true, mensaje: "Copia importada al perfil " + validada.destino + ": " + nClaves + (nClaves === 1 ? " clave restaurada." : " claves restauradas.") };
  }

  function conectar(principal, mio) {
    raiz = principal.querySelector(".v2-progreso");
    if (!raiz) return;
    var estado = raiz.querySelector("#progreso-estado");
    var confirmar = raiz.querySelector("#progreso-confirmar");
    var archivo = raiz.querySelector("#progreso-importar-archivo");
    var botonImportar = raiz.querySelector("#progreso-importar");
    var pendiente = null;
    function vigente() { return vivo && mio === montaje && raiz && raiz.isConnected; }
    function limpiarConfirmacion() {
      pendiente = null;
      if (confirmar) { confirmar.hidden = true; confirmar.innerHTML = ""; }
    }
    function cerrarConfirmacionYEnfocar() {
      limpiarConfirmacion();
      if (botonImportar && botonImportar.isConnected) botonImportar.focus();
    }
    var boton = raiz.querySelector("#progreso-exportar");
    if (boton) boton.addEventListener("click", function () {
      if (!vigente()) return;
      var r = exportar();
      if (estado) estado.textContent = r.mensaje;
    });
    if (botonImportar && archivo) {
      botonImportar.addEventListener("click", function () {
        if (!vigente()) return;
        archivo.value = "";
        archivo.click();
      });
      archivo.addEventListener("change", function () {
        var f = archivo.files && archivo.files[0];
        if (!f) return;
        limpiarConfirmacion();
        if (estado) estado.textContent = "Leyendo la copia…";
        var lector = new FileReader();
        lector.onload = function () {
          if (!vigente()) return;
          var validada = validarCopia((function () {
            try { return JSON.parse(String(lector.result || "")); } catch (e) { return null; }
          })());
          if (!validada.ok) {
            if (estado) {
              estado.textContent = validada.mensaje;
              estado.tabIndex = -1;
              try { estado.focus(); } catch (e) { estado.focus(); }
            }
            archivo.value = "";
            return;
          }
          pendiente = validada;
          if (estado) estado.textContent = "";
          confirmar.innerHTML = '<p><strong>Importar copia en el perfil local «' + esc(validada.destino) + '»</strong></p>' +
            '<p class="nota-pie">Se sustituirán tus datos de estudio de este perfil: las claves de la copia se restauran y las que no traiga se eliminan. Los datos de otros perfiles no se tocan.</p>' +
            '<p class="acciones-fila"><button type="button" class="boton primario" id="progreso-confirmar-si">Confirmar importación</button>' +
            '<button type="button" class="boton" id="progreso-confirmar-no">Cancelar</button></p>';
          confirmar.hidden = false;
          var si = confirmar.querySelector("#progreso-confirmar-si");
          var no = confirmar.querySelector("#progreso-confirmar-no");
          if (si) si.focus();
          if (no) no.addEventListener("click", cerrarConfirmacionYEnfocar);
          if (si) si.addEventListener("click", function () {
            if (!pendiente || !vigente()) return;
            var r = aplicarCopia(pendiente);
            if (!r.ok) {
              limpiarConfirmacion();
              if (estado) {
                estado.textContent = r.mensaje;
                estado.tabIndex = -1;
                try { estado.focus(); } catch (e) { estado.focus(); }
              }
              archivo.value = "";
              return;
            }
            var principalNuevo = raiz.parentNode;
            if (principalNuevo) {
              principalNuevo.innerHTML = htmlVista();
              conectar(principalNuevo, mio);
              var estadoNuevo = principalNuevo.querySelector("#progreso-estado");
              if (estadoNuevo) {
                estadoNuevo.textContent = r.mensaje;
                estadoNuevo.tabIndex = -1;
                try { estadoNuevo.focus(); } catch (e) { estadoNuevo.focus(); }
              }
            }
          });
        };
        lector.onerror = function () { if (vigente() && estado) estado.textContent = "No se pudo leer el archivo."; };
        lector.readAsText(f);
      });
    }
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    if (!principal) return;
    var mio = ++montaje;
    vivo = true;
    perfilActivo = perfilPagina();
    principal.innerHTML = htmlVista();
    conectar(principal, mio);
  }

  function desmontar() { vivo = false; montaje++; perfilActivo = null; raiz = null; }

  window.V2.registrar("progreso", { montar: montar, desmontar: desmontar });
})();
