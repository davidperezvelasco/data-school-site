/* Vista v2: temario (#/temario). Entrada por nivel, fases como vista secundaria
   y lista filtrable de los 467 conceptos. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var raiz = null;
  var vista = { q: "", nivel: "", salida: "", pagina: 1 };
  var POR_PAGINA = 24;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function normalizar(s) {
    return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function portal() { return window.PORTAL || {}; }
  function conceptos() { return portal().conceptos || {}; }

  function orden() {
    var cs = conceptos();
    return Object.keys(cs).map(function (id) { return cs[id]; })
      .filter(function (c) { return c && c.id; })
      .sort(function (a, b) { return (Number(a.f) || 0) - (Number(b.f) || 0) || String(a.id).localeCompare(String(b.id)); });
  }

  function rutasDatos() {
    return window.V2_RUTAS || { TRONCO_IDS: [], ORDEN: [], SALIDAS: {} };
  }

  function pertenece(id, clave) {
    var R = rutasDatos();
    if (clave === "tronco") return R.TRONCO_IDS.indexOf(id) >= 0;
    var s = R.SALIDAS[clave];
    return !!(s && s.ids && s.ids.indexOf(id) >= 0);
  }

  function salidasDe(id) {
    var R = rutasDatos();
    var out = [];
    if (R.TRONCO_IDS.indexOf(id) >= 0) out.push("tronco");
    R.ORDEN.forEach(function (slug) { if (pertenece(id, slug)) out.push(slug); });
    return out;
  }

  function etiquetaSalida(clave) {
    if (clave === "tronco") return "Tronco común";
    var R = rutasDatos();
    return R.SALIDAS[clave] ? R.SALIDAS[clave].nombre : clave;
  }

  function filtrados() {
    var q = normalizar(vista.q.trim());
    return orden().filter(function (c) {
      if (vista.nivel) {
        var nivel = normalizar(c.n);
        if (vista.nivel === "avanzado" ? !(nivel === "avanzado" || nivel === "experto") : nivel !== vista.nivel) return false;
      }
      if (vista.salida && !pertenece(c.id, vista.salida)) return false;
      if (!q) return true;
      var campos = [c.t, c.s, c.id, c.n, (c.g || []).join(" ")].map(normalizar);
      return campos.some(function (x) { return x.indexOf(q) >= 0; });
    });
  }

  function htmlColumnas() {
    var cs = orden();
    var cnt = { basico: 0, intermedio: 0, avanzado: 0, experto: 0 };
    cs.forEach(function (c) {
      if (c.n === "básico") cnt.basico++;
      else if (c.n === "intermedio") cnt.intermedio++;
      else if (c.n === "avanzado") cnt.avanzado++;
      else if (c.n === "experto") cnt.experto++;
    });
    function col(clave, titulo, n, desc, extra) {
      return '<article class="temario-columna" data-nivel-col="' + clave + '">' +
        "<h2>" + esc(titulo) + "</h2>" +
        '<p class="temario-cuenta"><strong>' + n + "</strong> conceptos</p>" +
        "<p>" + esc(desc) + "</p>" + (extra || "") +
        '<button type="button" class="boton temario-ver-nivel" data-temario-nivel="' + clave + '" aria-pressed="' + (vista.nivel === clave ? "true" : "false") + '">Ver ' + esc(titulo) + "</button>" +
        "</article>";
    }
    var experto = cnt.experto
      ? '<p class="temario-experto"><strong>' + cnt.experto + "</strong> de nivel experto: al filtrar Avanzado se muestran " + (cnt.avanzado + cnt.experto) + ".</p>"
      : "";
    return '<div class="temario-columnas">' +
      col("basico", "Básico", cnt.basico, "Sin requisitos: qué es un dato, cómo se mide y con qué se trabaja.") +
      col("intermedio", "Intermedio", cnt.intermedio, "Consultas, modelos y proyectos con datos de verdad.") +
      col("avanzado", "Avanzado", cnt.avanzado, "Producción, escala y criterio: lo que se pregunta en un trabajo real.", experto) +
    "</div>";
  }

  function htmlFases() {
    var P = portal();
    var cs = conceptos();
    var fases = Array.isArray(P.fases) ? P.fases : [];
    return '<details class="temario-fases" id="temario-fases"><summary>Ver por fases (' + fases.length + ')</summary><div id="temario-fases-lista"></div></details>';
  }

  function pintarFases() {
    var cont = raiz && raiz.querySelector("#temario-fases-lista");
    if (!cont || cont.getAttribute("data-pintado") === "1") return;
    var P = portal();
    var cs = conceptos();
    var porFase = {};
    orden().forEach(function (c) {
      if (!porFase[c.fid]) porFase[c.fid] = [];
      porFase[c.fid].push(c);
    });
    cont.innerHTML = (P.fases || []).map(function (f) {
      var lista = porFase[f.id] || [];
      return '<details class="temario-fase"><summary>Fase ' + esc(f.num) + ", " + esc(f.corto) + " (" + lista.length + ")</summary>" +
        '<ul class="temario-fase-lista">' + lista.map(function (c) {
          return '<li><a href="#/c/' + encodeURIComponent(c.id) + '">' + esc(c.t) + "</a>" +
            (Number(c.v) > 0 ? "" : ' <span class="temario-chip temario-chip-sin-codigo">Concepto sin código</span>') + "</li>";
        }).join("") + "</ul></details>";
    }).join("");
    cont.setAttribute("data-pintado", "1");
  }

  function htmlLista() {
    var R = rutasDatos();
    var opcionesSalida = [{ k: "", t: "Todas" }, { k: "tronco", t: "Tronco común" }].concat(
      R.ORDEN.map(function (slug) { return { k: slug, t: etiquetaSalida(slug) }; })
    );
    return '<section class="temario-catalogo" aria-labelledby="temario-lista-titulo">' +
      '<h2 id="temario-lista-titulo">Los conceptos, por filtro</h2>' +
      '<div class="temario-herramientas">' +
        '<label class="temario-busqueda-label" for="temario-busqueda">Buscar un concepto</label>' +
        '<input id="temario-busqueda" type="search" placeholder="título, resumen o etiqueta" autocomplete="off" value="' + esc(vista.q) + '">' +
        '<div class="temario-filtros">' +
          '<fieldset class="temario-filtro"><legend>Nivel</legend><div class="temario-chips">' +
            '<input type="radio" name="temario-nivel" id="temario-nivel-todos" value=""' + (vista.nivel === "" ? " checked" : "") + '><label for="temario-nivel-todos">Todos</label>' +
            '<input type="radio" name="temario-nivel" id="temario-nivel-basico" value="basico"' + (vista.nivel === "basico" ? " checked" : "") + '><label for="temario-nivel-basico">Básico</label>' +
            '<input type="radio" name="temario-nivel" id="temario-nivel-intermedio" value="intermedio"' + (vista.nivel === "intermedio" ? " checked" : "") + '><label for="temario-nivel-intermedio">Intermedio</label>' +
            '<input type="radio" name="temario-nivel" id="temario-nivel-avanzado" value="avanzado"' + (vista.nivel === "avanzado" ? " checked" : "") + '><label for="temario-nivel-avanzado">Avanzado</label>' +
          "</div></fieldset>" +
          '<fieldset class="temario-filtro"><legend>Salida</legend><div class="temario-chips">' +
            opcionesSalida.map(function (o, i) {
              return '<input type="radio" name="temario-salida" id="temario-salida-' + i + '" value="' + esc(o.k) + '"' + (vista.salida === o.k ? " checked" : "") + '><label for="temario-salida-' + i + '">' + esc(o.t) + "</label>";
            }).join("") +
          "</div></fieldset>" +
        "</div>" +
      "</div>" +
      '<p class="temario-resumen" id="temario-resumen" role="status"></p>' +
      '<div class="temario-lista" id="temario-lista"></div>' +
      '<nav class="temario-paginacion" id="temario-paginacion" aria-label="Páginas del temario"></nav>' +
    "</section>";
  }

  function pintarLista() {
    if (!raiz) return;
    var lista = filtrados();
    var total = lista.length;
    var paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
    if (vista.pagina > paginas) vista.pagina = paginas;
    if (vista.pagina < 1) vista.pagina = 1;
    var inicio = (vista.pagina - 1) * POR_PAGINA;
    var visibles = lista.slice(inicio, inicio + POR_PAGINA);
    var cont = raiz.querySelector("#temario-lista");
    var resumen = raiz.querySelector("#temario-resumen");
    var paginacion = raiz.querySelector("#temario-paginacion");
    if (!cont) return;
    if (total === 0) {
      cont.innerHTML = '<div class="temario-vacio"><p>Ningún concepto coincide con esos filtros.</p><button type="button" class="boton" id="temario-limpiar">Limpiar filtros</button></div>';
      var limpiar = raiz.querySelector("#temario-limpiar");
      if (limpiar) limpiar.addEventListener("click", function () {
        vista = { q: "", nivel: "", salida: "", pagina: 1 };
        var campo = raiz.querySelector("#temario-busqueda");
        if (campo) campo.value = "";
        var todos = raiz.querySelector("#temario-nivel-todos");
        if (todos) todos.checked = true;
        var salidaTodas = raiz.querySelector("#temario-salida-0");
        if (salidaTodas) salidaTodas.checked = true;
        pintarLista();
      });
    } else {
      cont.innerHTML = visibles.map(function (c) {
        var salidas = salidasDe(c.id).map(etiquetaSalida).join(", ");
        return '<article class="temario-tarjeta">' +
          '<p class="temario-tarjeta-fase">Fase ' + esc(c.f) + "</p>" +
          '<h3><a href="#/c/' + encodeURIComponent(c.id) + '">' + esc(c.t) + "</a></h3>" +
          '<p class="temario-tarjeta-resumen">' + esc(c.s || "") + "</p>" +
          '<p class="temario-tarjeta-chips"><span class="temario-chip">' + esc(c.n || "") + "</span>" +
          (salidas ? '<span class="temario-chip">' + esc(salidas) + "</span>" : "") +
          (Number(c.v) > 0 ? "" : '<span class="temario-chip temario-chip-sin-codigo">Concepto sin código</span>') +
          "</p></article>";
      }).join("");
    }
    if (resumen) resumen.textContent = total === 0 ? "0 conceptos" : "Mostrando " + (inicio + 1) + "–" + Math.min(inicio + POR_PAGINA, total) + " de " + total + " conceptos";
    if (paginacion) {
      if (paginas <= 1) { paginacion.innerHTML = ""; }
      else {
        paginacion.innerHTML =
          '<button type="button" class="boton" data-temario-pagina="' + (vista.pagina - 1) + '"' + (vista.pagina <= 1 ? " disabled" : "") + '>Anterior</button>' +
          '<span class="temario-pagina-info">Página ' + vista.pagina + " de " + paginas + "</span>" +
          '<button type="button" class="boton" data-temario-pagina="' + (vista.pagina + 1) + '"' + (vista.pagina >= paginas ? " disabled" : "") + '>Siguiente</button>';
      }
    }
    if (raiz) {
      Array.prototype.forEach.call(raiz.querySelectorAll("[data-temario-nivel]"), function (b) {
        b.setAttribute("aria-pressed", String(vista.nivel === b.getAttribute("data-temario-nivel")));
      });
    }
  }

  function conectar(principal) {
    raiz = principal.querySelector(".v2-temario");
    if (!raiz) return;
    var campo = raiz.querySelector("#temario-busqueda");
    if (campo) campo.addEventListener("input", function () {
      vista.q = campo.value;
      vista.pagina = 1;
      pintarLista();
    });
    raiz.addEventListener("change", function (ev) {
      var t = ev.target;
      if (!t || !t.name) return;
      if (t.name === "temario-nivel") { vista.nivel = t.value; vista.pagina = 1; pintarLista(); }
      if (t.name === "temario-salida") { vista.salida = t.value; vista.pagina = 1; pintarLista(); }
    });
    raiz.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target : null;
      if (!t) return;
      var nivelBtn = t.closest("[data-temario-nivel]");
      if (nivelBtn) {
        var nivel = nivelBtn.getAttribute("data-temario-nivel");
        vista.nivel = vista.nivel === nivel ? "" : nivel;
        vista.pagina = 1;
        var radio = raiz.querySelector('input[name="temario-nivel"][value="' + (vista.nivel || "") + '"]');
        if (radio) radio.checked = true;
        pintarLista();
        return;
      }
      var pag = t.closest("[data-temario-pagina]");
      if (pag && !pag.disabled) {
        var n = parseInt(pag.getAttribute("data-temario-pagina"), 10);
        if (Number.isFinite(n) && n >= 1) {
          var direccion = n > vista.pagina ? "siguiente" : "anterior";
          vista.pagina = n;
          pintarLista();
          var contPag = raiz.querySelector("#temario-paginacion");
          var botones = contPag ? contPag.querySelectorAll("[data-temario-pagina]") : [];
          var destino = null;
          for (var i = 0; i < botones.length; i++) {
            if (botones[i].disabled) continue;
            var texto = (botones[i].textContent || "").toLowerCase();
            if (direccion === "siguiente" && /siguiente/.test(texto)) destino = botones[i];
            if (direccion === "anterior" && /anterior/.test(texto)) destino = botones[i];
            if (!destino) destino = botones[i];
          }
          if (destino) destino.focus();
          else {
            var lista = raiz.querySelector("#temario-lista");
            if (lista) { lista.tabIndex = -1; lista.focus(); }
          }
        }
      }
    });
    var fases = raiz.querySelector("#temario-fases");
    if (fases) fases.addEventListener("toggle", function () { if (fases.open) pintarFases(); });
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    if (!principal) return;
    var P = portal();
    var cs = conceptos();
    var total = Object.keys(cs).length;
    vista = { q: "", nivel: "", salida: "", pagina: 1 };
    principal.innerHTML =
      '<div class="v2-temario" data-v2-temario="1">' +
        '<div class="migas"><a href="#/">Inicio</a> › Temario</div>' +
        "<h1>Temario</h1>" +
        '<p class="temario-lead">' + total + " conceptos en " + ((P.fases || []).length) + ' fases. Entra por nivel o busca un tema concreto.</p>' +
        htmlColumnas() +
        '<p class="temario-rutas-linea">¿Buscas un camino completo? <a href="#/rutas">Ver las rutas</a>.</p>' +
        htmlFases() +
        htmlLista() +
      "</div>";
    conectar(principal);
    pintarLista();
  }

  function desmontar() { raiz = null; }

  window.V2.registrar("temario", { montar: montar, desmontar: desmontar });
})();
