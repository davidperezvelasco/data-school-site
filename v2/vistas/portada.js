/* Vista v2: portada (`#/`).
   Maqueta: INFORMES/2026-12-14/MAQUETAS/01-portada.html y 01-portada.md.
   Datos reales del producto: conceptos y fases de window.PORTAL, proyectos de
   window.Proyectos, datasets de los recursos del portal y los 7 casos de sitio/casos.
   Sin motor SQL, sin Pyodide y sin indice de busqueda en la carga inicial. */
(function () {
  "use strict";
  if (!window.V2) return;

  /* Casos de analisis publicados en sitio/casos. El de undercut es el unico que usa
     datos sinteticos para la simulacion de pista; el resto son datos reales. */
  var CASOS = [
    { id: "pvpc-luz", datos: "reales" },
    { id: "f1", datos: "reales" },
    { id: "futbol", datos: "reales" },
    { id: "airbnb-madrid", datos: "reales" },
    { id: "taxis-nyc", datos: "reales" },
    { id: "clasificacion-simulada", datos: "reales" },
    { id: "undercuts", datos: "simulacion" }
  ];

  var SALIDAS = [
    {
      nombre: "Tronco común",
      desc: "Probabilidad, Python, SQL y estadística: la base que comparten las cuatro salidas.",
      href: "#/rutas",
      relevante: true
    },
    {
      nombre: "Analista de datos",
      desc: "Consultar, resumir y explicar datos a quien decide, con SQL y visualización honesta.",
      href: "#/rutas?salida=analista-de-datos"
    },
    {
      nombre: "Ingeniería de datos",
      desc: "Convertir datos en bruto en tablas fiables, reproducibles y con trazabilidad.",
      href: "#/rutas?salida=ingenieria-de-datos"
    },
    {
      nombre: "Ciencia de datos",
      desc: "Formular una pregunta, modelar y validar sin fuga de datos ni conclusiones inventadas.",
      href: "#/rutas?salida=ciencia-de-datos"
    },
    {
      nombre: "Ingeniería de IA",
      desc: "Construir y evaluar aplicaciones con modelos de lenguaje y tus documentos.",
      href: "#/rutas?salida=ingenieria-de-ia"
    }
  ];

  var SQL_EJECUTABLE = "SELECT strftime(fecha,'%Y-%m') AS mes, COUNT(*) AS horas, ROUND(AVG(precio_eur_mwh),2) AS precio_medio FROM precios_luz_2024 WHERE fecha < DATE '2024-04-01' GROUP BY GROUPING SETS ((mes),()) ORDER BY mes NULLS LAST";

  var TEXTO = {
    tituloHtml: 'Aprende datos e IA <span class="v2-portada-resalte">ejecutando de verdad</span>',
    leadHtml: 'Aprende datos e IA con <strong>SQL y Python</strong>. Practica con datos sintéticos y analiza <strong>casos reales</strong>.',
    botonPrincipal: "Empezar por el tronco común",
    botonRutas: "Ver las rutas",
    miniTitulo: "El precio de la luz, mes a mes — €/MWh",
    miniValores: [
      { mes: "Ene", valor: "139,51" },
      { mes: "Feb", valor: "106,64" },
      { mes: "Mar", valor: "89,97" }
    ],
    miniEnlace: "Ver consulta y tabla",
    notaInicio: "Sin registro para empezar. El primer concepto es «Cómo estudiar esto» y no necesita saber programar.",
    pruebaTitulo: "El precio de la luz, mes a mes",
    sello: "Salida ejecutada",
    consultaSql: [
      "SELECT strftime(fecha, '%Y-%m') AS mes,",
      "       COUNT(*) AS horas,",
      "       ROUND(AVG(precio_eur_mwh), 2) AS precio_medio",
      "FROM precios_luz_2024",
      "WHERE fecha &lt; DATE '2024-04-01'",
      "GROUP BY GROUPING SETS ((mes), ())",
      "ORDER BY mes NULLS LAST"
    ].join("\n"),
    pruebaDescripcion: "Precio horario PVPC medio por mes, en euros por megavatio hora (€/MWh).",
    tablaCaption: "Resultado exacto de la consulta",
    colMes: "Mes",
    colHoras: "Horas",
    colPrecio: "Precio medio (€/MWh)",
    filas: [
      { mes: "2024-01", horas: 744, precio: "139,51" },
      { mes: "2024-02", horas: 696, precio: "106,64" },
      { mes: "2024-03", horas: 743, precio: "89,97" }
    ],
    totalEtiqueta: "Total (trimestre)",
    totalHoras: 2183,
    totalPrecio: "112,17",
    comoResumen: "Cómo se obtuvo",
    comoParrafo1: 'Ejecutado con <strong>DuckDB 1.5.6</strong> el 15 de diciembre de 2026 sobre <code>precios-luz-2024.csv</code>, el CSV del portal (2.184 observaciones horarias).',
    comoParrafo2: 'La media de enero a marzo es <strong>112,17 €/MWh</strong> sobre las 2.183 horas de ese trimestre. Al sumar la hora 0 del 1 de abril (2.184 observaciones), la media pasa a <strong>112,14 €/MWh</strong>.',
    verRutaHtml: 'Ver ruta <span aria-hidden="true">→</span>',
    marcaInicio: "Empieza aquí",
    rutasTitulo: "Un tronco común y cuatro salidas",
    rutasBajada: "Todo el mundo empieza por el mismo tronco. Después eliges una salida, y cada salida termina en un proyecto guiado defendible.",
    verificaTitulo: "Cómo se verifica",
    verificaBajada: "«Ejecutado» significa que el código se ha corrido de verdad y que su salida coincide con lo que lees. Sin esa evidencia, la lección no se presenta como verificada.",
    verificaTitulo1: "Cada ejemplo, corrido",
    verificaTexto1: "Las salidas de los ejemplos se guardan en <code>.verificacion/salidas</code> y se comparan con lo publicado en cada revisión.",
    verificaTitulo3: "La misma regla en esta portada",
    verificaTexto3: "La consulta de arriba se ejecuta con DuckDB sobre el CSV del portal y su origen completo se abre en «Cómo se obtuvo». Si cambian los datos, cambia la tabla."
  };

  var SVG_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';

  var montado = null;

  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function leerUltimoLeido(conceptos) {
    try {
      var perfil = "";
      try {
        if (window.DataSchoolUI && typeof window.DataSchoolUI.perfilActivo === "function") perfil = window.DataSchoolUI.perfilActivo() || "";
        else perfil = localStorage.getItem("aprender.perfil") || "";
      } catch (errorPerfil) { perfil = ""; }
      var sufijo = perfil ? "." + perfil : "";
      var idUltimo = null;
      try {
        var u = JSON.parse(localStorage.getItem("aprender.v1.ultimo" + sufijo) || "null");
        if (typeof u === "string" && conceptos[u]) idUltimo = u;
      } catch (error) { idUltimo = null; }
      if (!idUltimo) {
        var prog = {};
        try { prog = JSON.parse(localStorage.getItem("aprender.v1.progreso" + sufijo) || "{}") || {}; } catch (error) { prog = {}; }
        var maxTs = 0;
        Object.keys(prog).forEach(function (id) {
          if (!conceptos[id]) return;
          var g = prog[id] || {};
          var t = Math.max(Number(g.ts) || 0, Number(g.leido && g.leido.ts) || 0, Number(g.practica && g.practica.ts) || 0);
          if (t > maxTs) { maxTs = t; idUltimo = id; }
        });
        if (!(maxTs > 0)) idUltimo = null;
      }
      if (!idUltimo) return null;
      return { id: idUltimo, titulo: (conceptos[idUltimo] && conceptos[idUltimo].t) || idUltimo };
    } catch (error) { return null; }
  }

  function leerDatos() {
    var portal = window.PORTAL || {};
    var conceptos = portal.conceptos || {};
    var ids = Object.keys(conceptos);
    var sinCodigo = [];
    var conEvidencia = 0;
    ids.forEach(function (id) {
      var c = conceptos[id] || {};
      if (Number(c.v) > 0) conEvidencia++;
      else sinCodigo.push(c.t || id);
    });

    var fases = Array.isArray(portal.fases) ? portal.fases : [];
    var recursos = portal.recursos || {};
    var proyectos = 0;
    if (window.Proyectos && Array.isArray(window.Proyectos.PROYECTOS)) {
      proyectos = window.Proyectos.PROYECTOS.length;
    }
    if (!proyectos) {
      proyectos = Object.keys(recursos).filter(function (k) { return k.indexOf("proj:") === 0; }).length;
    }

    var datasets = {};
    Object.keys(recursos).forEach(function (k) {
      var d = recursos[k] && recursos[k].dataset;
      if (d) datasets[d] = true;
    });

    var casosReales = 0;
    var casosSimulacion = 0;
    CASOS.forEach(function (c) {
      if (c.datos === "simulacion") casosSimulacion++;
      else casosReales++;
    });

    var ultimoLeido = leerUltimoLeido(conceptos);

    return {
      ultimoLeido: ultimoLeido,
      totalConceptos: ids.length || Number(portal.total) || 0,
      conEvidencia: conEvidencia,
      sinCodigo: sinCodigo,
      fasesTotal: fases.length,
      faseInicio: fases.length ? fases[0].id : "",
      faseFin: fases.length ? fases[fases.length - 1].id : "",
      proyectos: proyectos,
      datasets: Object.keys(datasets).length,
      casos: CASOS.length,
      casosReales: casosReales,
      casosSimulacion: casosSimulacion
    };
  }

  function textoConceptos(d) {
    return d.totalConceptos + " conceptos en " + d.fasesTotal + " fases, de la " + d.faseInicio + " a la " + d.faseFin;
  }

  function textoProyectos(d) {
    return d.proyectos + " proyectos guiados con paquete verificable";
  }

  function textoDatasets(d) {
    return d.datasets + " datasets en el portal, con diccionario de columnas";
  }

  function textoCasos(d) {
    return d.casos + " casos de análisis: " + d.casosReales + " con datos reales y " + d.casosSimulacion + " simulación";
  }

  function textoEvidencia(d) {
    return d.conEvidencia + " de " + d.totalConceptos + " con evidencia";
  }

  function textoSinCodigo(d) {
    if (!d.sinCodigo.length) return "Todos los conceptos tienen código ejecutado.";
    var articulo = d.sinCodigo.length === 1
      ? "El concepto sin código ejecutado es"
      : (d.sinCodigo.length === 2
        ? "Los dos conceptos sin código ejecutado son"
        : "Los " + d.sinCodigo.length + " conceptos sin código ejecutado son");
    var lista = d.sinCodigo.map(function (t) { return "«" + esc(t) + "»"; });
    var union = lista.length > 1
      ? lista.slice(0, -1).join(", ") + " y " + lista[lista.length - 1]
      : lista[0];
    return articulo + " " + union + ". Están señalados como tales, no ocultos.";
  }

  function textoFuente() {
    return 'Consulta y salida: <a href="datos/datasets/precios-luz-2024.csv" download>precios-luz-2024.csv</a> y <a href="casos/pvpc-luz.html">el caso completo</a>.';
  }

  function rutaHtml(r) {
    var clase = r.relevante ? "v2-portada-ruta v2-portada-ruta-relevante" : "v2-portada-ruta";
    var marca = r.relevante ? ' <span class="v2-portada-marca-inicio">' + esc(TEXTO.marcaInicio) + "</span>" : "";
    return '<li class="' + clase + '">' +
      '<a href="' + esc(r.href) + '">' +
        '<span class="v2-portada-ruta-nombre">' + esc(r.nombre) + marca + "</span>" +
        '<span class="v2-portada-ruta-desc">' + esc(r.desc) + "</span>" +
        '<span class="v2-portada-ruta-ir">' + TEXTO.verRutaHtml + "</span>" +
      "</a>" +
    "</li>";
  }

  function construirHtml(d) {
    var miniValores = TEXTO.miniValores.map(function (v) {
      return '<li><span class="v2-portada-mini-mes">' + esc(v.mes) + '</span><span class="v2-portada-mini-valor">' + esc(v.valor) + "</span></li>";
    }).join("");

    var filas = TEXTO.filas.map(function (f) {
      return "<tr><td>" + esc(f.mes) + '</td><td class="num">' + esc(f.horas) + '</td><td class="num">' + esc(f.precio) + "</td></tr>";
    }).join("");

    var rutas = SALIDAS.map(rutaHtml).join("");

    var botonPrincipal = d.ultimoLeido
      ? '<a class="v2-portada-boton v2-portada-boton-principal" href="#/c/' + esc(d.ultimoLeido.id) + '">Continuar: ' + esc(d.ultimoLeido.titulo) + "</a>"
      : '<a class="v2-portada-boton v2-portada-boton-principal" href="#/c/como-estudiar">' + esc(TEXTO.botonPrincipal) + "</a>";

    var cifras = [
      { clave: "conceptos", href: "#/temario", num: d.totalConceptos, etiqueta: textoConceptos(d) },
      { clave: "datasets", href: "#/datasets", num: d.datasets, etiqueta: textoDatasets(d) },
      { clave: "proyectos", href: "#/proyectos", num: d.proyectos, etiqueta: textoProyectos(d) },
      { clave: "casos", href: "#/casos", num: d.casos, etiqueta: textoCasos(d) }
    ].map(function (c) {
      return '<li class="v2-portada-cifra" data-v2-portada-cifra="' + esc(c.clave) + '">' +
        '<a href="' + esc(c.href) + '">' +
          '<span class="v2-portada-cifra-num">' + esc(c.num) + "</span>" +
          '<span class="v2-portada-cifra-etiqueta">' + esc(c.etiqueta) + "</span>" +
        "</a>" +
      "</li>";
    }).join("");

    return [
      '<div id="v2-portada" class="v2-portada" data-v2-portada="1">',

      '  <section class="v2-portada-hero" aria-labelledby="titulo-portada">',
      '    <div class="v2-portada-hero-grid">',
      '      <div class="v2-portada-entrada">',
      '        <h1 id="titulo-portada">' + TEXTO.tituloHtml + "</h1>",
      '        <p class="v2-portada-lead">' + TEXTO.leadHtml + "</p>",
      '        <div class="v2-portada-ctas">',
      '          ' + botonPrincipal,
      '          <a class="v2-portada-boton v2-portada-boton-secundario" href="#/" data-v2-portada-ver-rutas="1">' + esc(TEXTO.botonRutas) + "</a>",
      "        </div>",
      '        <div class="v2-portada-mini" aria-label="' + esc(TEXTO.miniTitulo) + '">',
      '          <p class="v2-portada-mini-titulo">' + esc(TEXTO.miniTitulo) + "</p>",
      '          <ul class="v2-portada-mini-valores">' + miniValores + "</ul>",
      '          <a class="v2-portada-mini-enlace" href="#prueba" data-v2-portada-ver-prueba="1">' + esc(TEXTO.miniEnlace) + "</a>",
      "        </div>",
      '        <p class="v2-portada-nota">' + esc(TEXTO.notaInicio) + "</p>",
      "      </div>",

      '      <figure class="v2-portada-prueba" id="prueba" aria-labelledby="prueba-titulo" data-v2-portada-prueba="1">',
      '        <div class="v2-portada-prueba-cabecera">',
      '          <h2 id="prueba-titulo">' + esc(TEXTO.pruebaTitulo) + "</h2>",
      '          <span class="v2-portada-sello">' + SVG_CHECK + " " + esc(TEXTO.sello) + "</span>",
      "        </div>",
      "        <pre><code>" + TEXTO.consultaSql + "</code></pre>",
      '        <div class="v2-portada-prueba-cuerpo">',
      '          <p>' + esc(TEXTO.pruebaDescripcion) + "</p>",
      '          <table class="v2-portada-tabla">',
      '            <caption class="v2-portada-sr">' + esc(TEXTO.tablaCaption) + "</caption>",
      "            <thead>",
      '              <tr><th scope="col">' + esc(TEXTO.colMes) + '</th><th scope="col" class="num">' + esc(TEXTO.colHoras) + '</th><th scope="col" class="num">' + esc(TEXTO.colPrecio) + "</th></tr>",
      "            </thead>",
      "            <tbody>",
      "              " + filas,
      "            </tbody>",
      "            <tfoot>",
      '              <tr><td>' + esc(TEXTO.totalEtiqueta) + '</td><td class="num">' + esc(TEXTO.totalHoras) + '</td><td class="num">' + esc(TEXTO.totalPrecio) + "</td></tr>",
      "            </tfoot>",
      "          </table>",
      "        </div>",
      '        <details class="v2-portada-como">',
      "          <summary>" + esc(TEXTO.comoResumen) + "</summary>",
      "          <p>" + TEXTO.comoParrafo1 + "</p>",
      "          <p>" + TEXTO.comoParrafo2 + "</p>",
      "          <p>" + textoFuente() + "</p>",
      "        </details>",
      "      </figure>",
      "    </div>",
      "  </section>",

      '  <section class="v2-portada-seccion v2-portada-sql" aria-labelledby="portada-sql-titulo">',
      '    <h2 id="portada-sql-titulo">Prueba real en SQL</h2>',
      '    <p class="v2-portada-bajada">Un dataset del portal y una consulta que se ejecuta en tu navegador. El motor se descarga solo al pulsar «Ejecutar».</p>',
      '    <div data-bloque-sql data-id="sql-portada" data-dataset="precios-luz-2024" data-tabla="precios_luz_2024" data-rotular-total="1" data-etiqueta="Consulta sobre precios_luz_2024" data-sql="' + esc(SQL_EJECUTABLE) + '"></div>',
      "  </section>",

      '  <section class="v2-portada-cifras" aria-label="Cifras del portal">',
      '    <ul class="v2-portada-cifras-lista">' + cifras + "</ul>",
      "  </section>",

      '  <section class="v2-portada-seccion" id="rutas" aria-labelledby="rutas-titulo">',
      '    <h2 id="rutas-titulo">' + esc(TEXTO.rutasTitulo) + "</h2>",
      '    <p class="v2-portada-bajada">' + esc(TEXTO.rutasBajada) + "</p>",
      '    <ul class="v2-portada-rutas">' + rutas + "</ul>",
      "  </section>",

      '  <section class="v2-portada-seccion" id="como-se-verifica" aria-labelledby="verifica-titulo">',
      '    <h2 id="verifica-titulo">' + esc(TEXTO.verificaTitulo) + "</h2>",
      '    <p class="v2-portada-bajada">' + esc(TEXTO.verificaBajada) + "</p>",
      '    <ul class="v2-portada-verifica">',
      "      <li>",
      '        <h3 class="v2-portada-verifica-titulo">' + SVG_CHECK + " " + esc(TEXTO.verificaTitulo1) + "</h3>",
      "        <p>" + TEXTO.verificaTexto1 + "</p>",
      "      </li>",
      "      <li>",
      '        <h3 class="v2-portada-verifica-titulo">' + SVG_CHECK + " " + esc(textoEvidencia(d)) + "</h3>",
      "        <p>" + textoSinCodigo(d) + "</p>",
      "      </li>",
      "      <li>",
      '        <h3 class="v2-portada-verifica-titulo">' + SVG_CHECK + " " + esc(TEXTO.verificaTitulo3) + "</h3>",
      "        <p>" + esc(TEXTO.verificaTexto3) + "</p>",
      "      </li>",
      "    </ul>",
      "  </section>",

      "</div>"
    ].join("\n");
  }

  function desplazar(destino) {
    if (!destino || typeof destino.scrollIntoView !== "function") return;
    var sinMovimiento = false;
    try {
      sinMovimiento = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (error) {
      sinMovimiento = false;
    }
    destino.scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "start" });
  }

  function engancharEnlace(raiz, selector, destinoId) {
    var enlace = raiz.querySelector(selector);
    var destino = destinoId ? document.getElementById(destinoId) : null;
    if (!enlace || !destino) return;
    var oyente = function (ev) {
      ev.preventDefault();
      desplazar(destino);
    };
    enlace.addEventListener("click", oyente);
    if (montado) montado.oyentes.push({ el: enlace, tipo: "click", fn: oyente });
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    if (!principal) throw new Error("La portada v2 necesita un contenedor principal");
    var datos = leerDatos();
    principal.innerHTML = construirHtml(datos);
    var raiz = principal.querySelector("#v2-portada");
    if (!raiz) return;
    montado = { raiz: raiz, oyentes: [] };
    engancharEnlace(raiz, "[data-v2-portada-ver-rutas]", "rutas");
    engancharEnlace(raiz, "[data-v2-portada-ver-prueba]", "prueba");
  }

  function desmontar() {
    if (!montado) return;
    montado.oyentes.forEach(function (o) {
      try { o.el.removeEventListener(o.tipo, o.fn); } catch (error) { /* elemento ya retirado */ }
    });
    montado = null;
  }

  window.V2.registrar("portada", { montar: montar, desmontar: desmontar });
})();
