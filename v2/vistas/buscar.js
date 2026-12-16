/* Vista v2: buscar (#/buscar). El indice completo se carga solo al enfocar
   el campo; los resultados se agrupan por tipo. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var vivo = false;
  var raiz = null;
  var indiceCargado = false;
  var cargando = null;
  var errorCarga = null;
  var consulta = "";
  var LIMITE_GRUPO = 12;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function normalizar(s) {
    return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function portal() { return window.PORTAL || {}; }

  function cargarIndice() {
    if (indiceCargado || window.BUSQUEDA) { indiceCargado = true; return Promise.resolve(); }
    if (cargando) return cargando;
    errorCarga = null;
    cargando = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "datos/busqueda.js";
      script.onload = function () { indiceCargado = true; resolve(); };
      script.onerror = function () { script.remove(); errorCarga = new Error("No se pudo cargar el índice"); reject(errorCarga); };
      document.head.appendChild(script);
    }).finally(function () { cargando = null; });
    return cargando;
  }

  function recursoDe(id) {
    var P = portal();
    return (P.recursos && P.recursos[id]) || (P.conceptos && P.conceptos[id]) || null;
  }

  function hrefDe(id, r) {
    if (r && r.href) return r.href;
    if (id.indexOf("proj:") === 0) return "#/proyectos/" + encodeURIComponent(id.slice(5));
    if (id.indexOf("lab:") === 0) return "#/laboratorios/" + encodeURIComponent(id.slice(4));
    return "#/c/" + encodeURIComponent(id);
  }

  function htmlResultados(q) {
    var indice = Array.isArray(window.BUSQUEDA) ? window.BUSQUEDA : [];
    var terminos = normalizar(q).split(/\s+/).filter(Boolean);
    if (!terminos.length) {
      return '<p class="nota-pie" role="status">Escribe para buscar entre ' + indice.length + " recursos: conceptos, laboratorios y proyectos.</p>";
    }
    var grupos = { concepto: [], laboratorio: [], proyecto: [] };
    indice.forEach(function (e) {
      if (!e || !e.id) return;
      var x = normalizar(e.x || "");
      if (!terminos.every(function (t) { return x.indexOf(t) >= 0; })) return;
      var r = recursoDe(e.id) || {};
      var tipo = e.id.indexOf("lab:") === 0 || r.resourceType === "lab" ? "laboratorio"
        : e.id.indexOf("proj:") === 0 || r.resourceType === "project" ? "proyecto" : "concepto";
      var piezas = String(e.x || "").split("\u0001");
      grupos[tipo].push({
        id: e.id,
        t: r.t || piezas[0] || e.id,
        s: r.s || piezas[2] || "",
        n: r.n || piezas[1] || "",
        href: hrefDe(e.id, r),
        tipo: tipo
      });
    });
    var total = grupos.concepto.length + grupos.laboratorio.length + grupos.proyecto.length;
    if (!total) {
      return '<div class="estado-vacio buscar-vacio" role="status"><p>Sin resultados para «' + esc(q) + '».</p><p class="nota-pie">Prueba con otra palabra o revisa el <a href="#/temario">temario</a>.</p></div>';
    }
    function bloque(titulo, lista) {
      if (!lista.length) return "";
      var visibles = lista.slice(0, LIMITE_GRUPO);
      return '<section class="buscar-grupo" data-buscar-grupo="' + esc(titulo.toLowerCase()) + '">' +
        "<h2>" + esc(titulo) + " <span class=\"nota-pie\">(" + lista.length + ")</span></h2>" +
        '<ul class="buscar-lista">' + visibles.map(function (r) {
          return '<li><a href="' + esc(r.href) + '">' + esc(r.t) + "</a>" +
            (r.s ? '<p class="nota-pie">' + esc(r.s) + "</p>" : "") +
            (r.n ? '<p class="nota-pie">' + esc(r.n) + "</p>" : "") + "</li>";
        }).join("") + "</ul>" +
        (lista.length > visibles.length ? '<p class="nota-pie">Se muestran ' + visibles.length + " de " + lista.length + ".</p>" : "") +
      "</section>";
    }
    return '<p id="buscar-resumen" role="status">' + total + " resultado" + (total === 1 ? "" : "s") + " para «" + esc(q) + "».</p>" +
      '<div class="buscar-grupos">' +
      bloque("Conceptos", grupos.concepto) +
      bloque("Laboratorios", grupos.laboratorio) +
      bloque("Proyectos", grupos.proyecto) +
      "</div>";
  }

  function pintar() {
    if (!raiz) return;
    var cont = raiz.querySelector("#buscar-resultados");
    if (!cont) return;
    if (errorCarga) {
      cont.innerHTML = '<p role="alert">No se pudo cargar el índice de búsqueda. Comprueba la conexión y vuelve a enfocar el campo.</p>';
      return;
    }
    if (!indiceCargado && !window.BUSQUEDA) {
      cont.innerHTML = '<p class="nota-pie">El índice se cargará al enfocar el buscador.</p>';
      return;
    }
    cont.innerHTML = htmlResultados(consulta);
  }

  function alEnfocar() {
    if (indiceCargado || window.BUSQUEDA) { indiceCargado = true; pintar(); return; }
    if (raiz) {
      var cont = raiz.querySelector("#buscar-resultados");
      if (cont) cont.innerHTML = '<p class="nota-pie" role="status">Cargando índice de búsqueda…</p>';
    }
    cargarIndice().then(function () {
      if (!vivo) return;
      pintar();
    }).catch(function () {
      if (!vivo) return;
      pintar();
    });
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    if (!principal) return;
    vivo = true;
    consulta = "";
    raiz = null;
    principal.innerHTML =
      '<div class="v2-buscar" data-v2-buscar="1">' +
        '<div class="migas"><a href="#/">Inicio</a> › Buscar</div>' +
        "<h1>Buscar</h1>" +
        '<p class="portada-definicion">Encuentra conceptos, laboratorios y proyectos del portal.</p>' +
        '<label class="buscar-etiqueta" for="buscar-campo">Qué quieres buscar</label>' +
        '<input class="buscar-campo" id="buscar-campo" type="search" placeholder="por ejemplo: pandas, varianza, SQL" autocomplete="off" spellcheck="false">' +
        '<div class="buscar-grupos" id="buscar-resultados"><p class="nota-pie">El índice se cargará al enfocar el buscador.</p></div>' +
      "</div>";
    raiz = principal.querySelector(".v2-buscar");
    var campo = raiz.querySelector("#buscar-campo");
    if (campo) {
      campo.addEventListener("focus", alEnfocar);
      campo.addEventListener("input", function () {
        consulta = campo.value || "";
        if (!indiceCargado && !window.BUSQUEDA) return;
        pintar();
      });
    }
  }

  function desmontar() { vivo = false; raiz = null; }

  window.V2.registrar("buscar", { montar: montar, desmontar: desmontar });
})();
