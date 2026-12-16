/* Vista v2: leccion (#/c/:id). Carga la fase bajo demanda, muestra el contenido
   con su indice, acciones, quiz y navegacion anterior/siguiente. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var vivo = false;
  var raiz = null;
  var pendientesFase = Object.create(null);
  var cargaPython = null;

  function mejorarPython(principal) {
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
      if (api && vivo && principal.isConnected) api.mejorar(principal);
    });
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function perfil() {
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
    progreso[id] = reg;
    escribir("aprender.v1.progreso", progreso);
    escribir("aprender.v1.ultimo", id);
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

  function programarRepaso(claveIntento, correcta) {
    var srs = leer("aprender.v1.srs", {});
    var t = srs[claveIntento] && typeof srs[claveIntento] === "object" ? srs[claveIntento] : { ef: 2.5, iv: 0, reps: 0, aciertos: 0, fallos: 0 };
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
    srs[claveIntento] = t;
    escribir("aprender.v1.srs", srs);
  }

  function registrarIntento(id, indice, elegida, correcta) {
    var intentos = leer("aprender.v1.intentos", {});
    var claveIntento = id + "#" + indice;
    var lista = Array.isArray(intentos[claveIntento]) ? intentos[claveIntento] : [];
    lista.push({
      fecha: hoyISO(),
      elegida: String(elegida),
      correcta: !!correcta,
      seguro: null,
      segundos: 0,
      revision: "",
      ayuda: 0,
      confianza: null,
      justificacion: "",
      estado: null
    });
    intentos[claveIntento] = lista.slice(-5);
    escribir("aprender.v1.intentos", intentos);
    programarRepaso(claveIntento, !!correcta);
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
          Array.prototype.forEach.call(opciones, function (b) {
            var n = Number(b.getAttribute("data-opcion"));
            b.classList.toggle("correcta", n === Number(pregunta.a));
            b.classList.toggle("incorrecta", n === elegida && !correcta);
            b.disabled = true;
          });
          var explicacion = quiz.querySelector(".quiz-explicacion");
          if (explicacion) explicacion.hidden = false;
          quiz.setAttribute("data-respondida", "1");
          registrarIntento(id, indice, elegida, correcta);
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
    Array.prototype.forEach.call(acciones, function (boton) {
      boton.addEventListener("click", function () {
        var campo = boton.getAttribute("data-marcar");
        var progreso = leer("aprender.v1.progreso", {});
        var actual = progreso[id] && progreso[id][campo];
        marcar(id, campo, !actual);
        var nuevo = leer("aprender.v1.progreso", {})[id] || {};
        boton.classList.toggle("activo", !!nuevo[campo]);
        boton.textContent = campo === "visto"
          ? (nuevo.visto ? "Visto" : "Marcar como visto")
          : (nuevo.dominado ? "Dominado" : "Marcar como dominado");
        boton.setAttribute("aria-pressed", String(!!nuevo[campo]));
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

  function htmlVista(id, cont) {
    var lista = orden();
    var i = lista.findIndex(function (c) { return c.id === id; });
    var ant = i > 0 ? lista[i - 1] : null;
    var sig = i >= 0 && i < lista.length - 1 ? lista[i + 1] : null;
    var progreso = leer("aprender.v1.progreso", {});
    var reg = progreso[id] || {};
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
      return '<li><button type="button" class="indice-enlace" data-indice="' + esc(h.id) + '"><span class="indice-n">§' + (n + 1) + '</span>' + esc(h.texto) + "</button></li>";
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
      '<div class="acciones-concepto">' +
        '<button type="button" class="boton' + (reg.visto ? " activo" : "") + '" data-marcar="visto" aria-pressed="' + (reg.visto ? "true" : "false") + '">' + (reg.visto ? "Visto" : "Marcar como visto") + "</button>" +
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

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    var id = pintado && pintado.arg ? String(pintado.arg) : "";
    if (!principal) return;
    vivo = true;
    raiz = null;
    var cs = conceptos();
    var meta = cs[id];
    if (!meta) {
      principal.innerHTML = htmlError(id);
      return;
    }
    escribir("aprender.v1.ultimo", id);
    principal.innerHTML = '<div class="v2-leccion"><p class="nota-pie">Cargando la ficha…</p></div>';
    cargarFase(meta.fid).then(function () {
      if (!vivo) return;
      var cont = contenidoDe(id);
      if (!cont) {
        principal.innerHTML = htmlError(id);
        return;
      }
      principal.innerHTML = htmlVista(id, cont);
      raiz = principal.querySelector(".v2-leccion");
      conectar(principal, id, cont);
      if (window.DataSchoolUI) {
        if (typeof window.DataSchoolUI.prepararMedidasUI === "function") window.DataSchoolUI.prepararMedidasUI(principal);
        if (typeof window.DataSchoolUI.cargarBloqueSql === "function" && principal.querySelector("[data-bloque-sql], .codigo code.lenguaje-sql")) {
          window.DataSchoolUI.cargarBloqueSql(principal);
        }
      }
      mejorarPython(principal);
      if (window.Offline && typeof window.Offline.conectar === "function") {
        window.Offline.conectar(principal, "concepto", id, function () {});
      }
    }).catch(function (error) {
      if (!vivo) return;
      var mensaje = error && error.message ? error.message : "No se pudo cargar el contenido de esta ficha";
      principal.innerHTML = '<h1>' + esc((meta && meta.t) || "No se ha podido cargar") + '</h1>' +
        '<div class="estado-error" role="alert"><p class="estado-titulo" id="contenido-error">' + esc(mensaje) + '.</p>' +
        '<p>Puede faltar material en este equipo.</p>' +
        '<p><button type="button" class="boton primario" data-reintentar-vista="1">Reintentar</button> <a class="boton" href="#/temario">Volver al temario</a></p></div>';
      var reintentar = principal.querySelector("[data-reintentar-vista]");
      if (reintentar) reintentar.addEventListener("click", function () { montar(pintado); });
      if (window.Offline && typeof window.Offline.conectar === "function") {
        window.Offline.conectar(principal, "concepto", id, function () { montar(pintado); });
      }
    });
  }

  function desmontar() {
    vivo = false;
    raiz = null;
  }

  window.V2.registrar("leccion", { montar: montar, desmontar: desmontar });
})();
