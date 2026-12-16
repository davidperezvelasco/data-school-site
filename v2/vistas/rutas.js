/* Vista Rutas (`#/rutas`) del registro v2.
   Maqueta: INFORMES/2026-12-14/MAQUETAS/02-ruta.html (D1: tronco comun + 4 salidas).
   Script clasico. Los titulos, niveles, resumenes y prerrequisitos salen del indice real
   del producto (window.PORTAL) y los proyectos de cierre de window.Proyectos. Las secuencias
   de ids y los textos editoriales de cada salida son la curaduria de la maqueta.
   El avance se lee del perfil local real (visto/dominado en `aprender.v1.progreso`) y no
   escribe nada. */
(function () {
  "use strict";
  if (!window.V2) return;

  var TRONCO_IDS = [
    "como-estudiar",
    "entorno-python",
    "tipos-y-estructuras-python",
    "ficheros-y-encoding",
    "numpy-fundamentos",
    "pandas-fundamentos",
    "notacion-matematica",
    "probabilidad-axiomas",
    "medidas-de-centralidad",
    "medidas-de-dispersion",
    "sql-select-y-filtros",
    "sql-joins",
    "sql-agregaciones-y-group-by",
    "train-val-test"
  ];

  var ORDEN = ["analista-de-datos", "ingenieria-de-datos", "ciencia-de-datos", "ingenieria-de-ia"];

  var SALIDAS = {
    "analista-de-datos": {
      nombre: "Analista de datos",
      clase: "rutas-c-analista",
      camino: "rutas-camino-analista",
      nodo: "rutas-nodo-analista",
      boton: "rutas-sel-analista",
      punto: "rutas-p-analista",
      cierre: "P66",
      rol: "analista-de-datos",
      mapa: "Responder preguntas de negocio con SQL e informes",
      frase: "Responder preguntas de negocio con SQL, tablas limpias e informes que se leen en cinco minutos.",
      paraQuien: "Para quien quiere responder preguntas concretas de un negocio con datos que ya existen, como ventas, clientes o producto. Empieza por SQL y termina escribiendo el informe.",
      sabrasHacer: "Consultar y unir tablas en SQL, agregar sin duplicar filas, medir la calidad de lo que consultas y entregar un informe breve con la conclusión primero, el método reproducible y los límites declarados.",
      noEs: "No es la salida para construir modelos predictivos, porque eso es ciencia de datos, ni para diseñar tuberías de datos, porque eso es ingeniería de datos. Tampoco sirve si lo que buscas es crear aplicaciones con modelos de lenguaje.",
      ids: [
        "sql-subconsultas-y-cte",
        "pandas-agrupaciones-y-joins",
        "calidad-de-datos",
        "storytelling-con-datos",
        "visualizacion-honesta",
        "escribir-un-informe"
      ],
      claveIds: [
        "sql-subconsultas-y-cte",
        "pandas-agrupaciones-y-joins",
        "calidad-de-datos",
        "storytelling-con-datos",
        "visualizacion-honesta",
        "escribir-un-informe"
      ]
    },
    "ingenieria-de-datos": {
      nombre: "Ingeniería de datos",
      clase: "rutas-c-de",
      camino: "rutas-camino-de",
      nodo: "rutas-nodo-de",
      boton: "rutas-sel-de",
      punto: "rutas-p-de",
      cierre: "P47",
      rol: "ingeniero-de-datos",
      mapa: "Que los datos lleguen bien, a tiempo y sin duplicarse",
      frase: "Que los datos lleguen bien, a tiempo y sin duplicarse, con contrato y con rastro de qué se descartó.",
      paraQuien: "Para quien quiere que los datos lleguen bien a quienes los analizan: construir tablas fiables, con esquema acordado y sin duplicados, y operarlas cuando algo falla.",
      sabrasHacer: "Modelar tablas con clave y grano claros, decidir entre ETL y ELT, publicar contratos de datos comprobables con tests y orquestar cargas reintentables que no duplican filas al repetirse.",
      noEs: "No es una ruta de análisis ni de modelos: no aprenderás a contar historias con datos ni a entrenar predictores. Tampoco es una ruta de cuadros de mando, porque esos consumen lo que esta salida publica pero no se construyen aquí.",
      ids: [
        "calidad-de-datos",
        "sql-modelado-y-normalizacion",
        "oltp-vs-olap",
        "modelado-dimensional",
        "etl-vs-elt",
        "contratos-de-datos",
        "orquestacion-y-dag",
        "apis-y-peticiones-http",
        "idempotencia-y-reintentos"
      ],
      claveIds: [
        "calidad-de-datos",
        "sql-modelado-y-normalizacion",
        "oltp-vs-olap",
        "modelado-dimensional",
        "etl-vs-elt",
        "contratos-de-datos",
        "orquestacion-y-dag",
        "idempotencia-y-reintentos"
      ]
    },
    "ciencia-de-datos": {
      nombre: "Ciencia de datos",
      clase: "rutas-c-ds",
      camino: "rutas-camino-ds",
      nodo: "rutas-nodo-ds",
      boton: "rutas-sel-ds",
      punto: "rutas-p-ds",
      cierre: "P37",
      rol: "cientifico-de-datos",
      mapa: "Modelos que predicen y resisten datos nuevos",
      frase: "Modelos que predicen y resisten datos nuevos, con la métrica elegida por lo que cuesta cada error.",
      paraQuien: "Para quien quiere predecir y entender los errores: partir de datos en tabla, construir un primer modelo honesto y saber cuándo no se puede creer en su resultado.",
      sabrasHacer: "Diagnosticar por qué faltan datos, ajustar una regresión y un clasificador, elegir la métrica según el coste de cada error, validar sin fuga de información y empaquetar todo en un pipeline reproducible.",
      noEs: "No enseña a construir tuberías de datos ni aplicaciones con modelos de lenguaje. Y exige la probabilidad del tronco: sin probabilidad condicional, las métricas de clasificación se quedan en recetas que no sabes defender.",
      ids: [
        "probabilidad-condicional",
        "missing-data",
        "imputacion-de-datos",
        "covarianza-y-correlacion",
        "regresion-lineal",
        "matriz-de-confusion",
        "metricas-de-clasificacion",
        "validacion-cruzada",
        "fuga-de-datos",
        "pipelines-de-ml"
      ],
      claveIds: [
        "missing-data",
        "imputacion-de-datos",
        "regresion-lineal",
        "matriz-de-confusion",
        "metricas-de-clasificacion",
        "validacion-cruzada",
        "fuga-de-datos",
        "pipelines-de-ml"
      ]
    },
    "ingenieria-de-ia": {
      nombre: "Ingeniería de IA",
      clase: "rutas-c-ia",
      camino: "rutas-camino-ia",
      nodo: "rutas-nodo-ia",
      boton: "rutas-sel-ia",
      punto: "rutas-p-ia",
      cierre: "P45",
      rol: "ingeniero-de-ia",
      mapa: "Aplicaciones con modelos de lenguaje, evaluadas",
      frase: "Aplicaciones con modelos de lenguaje sobre tus documentos, con respuestas apoyadas en fuentes.",
      paraQuien: "Para quien quiere construir aplicaciones con modelos de lenguaje sobre sus propios documentos, recuperando el contexto correcto y sabiendo qué respuestas no tienen apoyo suficiente.",
      sabrasHacer: "Explicar qué hace un LLM por dentro, trocear y vectorizar documentos, recuperar el contexto relevante, pedir salida estructurada validable y reconocer qué respuestas no deben aceptarse sin más.",
      noEs: "No es un curso de aprendizaje profundo desde cero, porque la atención y los transformers son prerrequisitos del temario que esta selección no incluye. Tampoco enseña a desplegar modelos en producción ni a afinar prompts sin medir resultados.",
      ids: [
        "embeddings",
        "tokenizacion",
        "como-funciona-un-llm",
        "prompting",
        "ventanas-de-contexto",
        "structured-output",
        "rag-arquitectura",
        "alucinaciones-y-limites"
      ],
      claveIds: [
        "embeddings",
        "tokenizacion",
        "como-funciona-un-llm",
        "prompting",
        "ventanas-de-contexto",
        "structured-output",
        "rag-arquitectura",
        "alucinaciones-y-limites"
      ]
    }
  };

  var ESTADOS = [
    { id: "sin-datos", etiqueta: "Sin datos", salida: null, vistos: [] },
    { id: "leccion-a-medias", etiqueta: "Lección a medias", salida: null, vistos: TRONCO_IDS.slice(0, 1) },
    { id: "tronco-12", etiqueta: "Primeros 12 del tronco", salida: null, vistos: TRONCO_IDS.slice(0, 12) },
    { id: "tronco-13", etiqueta: "13 del tronco", salida: null, vistos: TRONCO_IDS.slice(0, 13) },
    { id: "tronco-completo", etiqueta: "Tronco completo", salida: null, vistos: TRONCO_IDS.slice(0, 14) },
    {
      id: "salida-a-medias",
      etiqueta: "Tronco + Ing. de datos (5)",
      salida: "ingenieria-de-datos",
      vistos: TRONCO_IDS.slice(0, 14).concat(SALIDAS["ingenieria-de-datos"].ids.slice(0, 5))
    },
    {
      id: "salida-completa",
      etiqueta: "Analista completa",
      salida: "analista-de-datos",
      vistos: TRONCO_IDS.slice(0, 14).concat(SALIDAS["analista-de-datos"].ids)
    }
  ];

  var ETIQUETAS_DATASET = {
    "precios-luz": "de precios horarios de la luz",
    "eventos-app": "de eventos de la app",
    "clientes-churn": "de clientes",
    "documentos-corpus": "del corpus de documentos del portal"
  };

  /* Avance real del perfil local; no hay estado de ejemplo ni selector de demostracion. */
  var salidaActual = null;
  var raiz = null;
  var escuchandoPop = false;

  function perfilPagina() {
    try {
      if (window.DataSchoolUI && typeof window.DataSchoolUI.perfilActivo === "function") return window.DataSchoolUI.perfilActivo() || "";
    } catch (error) { /* usar almacen */ }
    try { return localStorage.getItem("aprender.perfil") || ""; } catch (error) { return ""; }
  }

  function estadoPerfil() {
    var p = perfilPagina();
    var bruto = null;
    try { bruto = localStorage.getItem("aprender.v1.progreso" + (p ? "." + p : "")); } catch (error) { bruto = null; }
    var progreso = {};
    try { progreso = bruto ? JSON.parse(bruto) : {}; } catch (error) { progreso = {}; }
    var vistos = [];
    if (progreso && typeof progreso === "object" && !Array.isArray(progreso)) {
      Object.keys(progreso).forEach(function (id) {
        var r = progreso[id];
        if (r && typeof r === "object" && (r.visto || r.dominado)) vistos.push(id);
      });
    }
    return { id: "perfil", etiqueta: "Perfil local", salida: null, vistos: vistos };
  }

  function esc(valor) {
    return String(valor === null || valor === undefined ? "" : valor)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function conceptos() {
    var P = window.PORTAL;
    return P && P.conceptos && typeof P.conceptos === "object" ? P.conceptos : null;
  }

  function concepto(id) {
    var catalogo = conceptos();
    var c = catalogo && catalogo[id] ? catalogo[id] : null;
    return {
      id: id,
      t: c && typeof c.t === "string" && c.t ? c.t : id,
      n: c && typeof c.n === "string" ? c.n : "",
      s: c && typeof c.s === "string" ? c.s : "",
      p: c && Array.isArray(c.p) ? c.p.slice() : []
    };
  }

  function proyecto(id) {
    var P = window.Proyectos;
    var lista = P && Array.isArray(P.PROYECTOS) ? P.PROYECTOS : [];
    for (var i = 0; i < lista.length; i++) {
      if (lista[i] && lista[i].id === id) return lista[i];
    }
    return null;
  }

  function describirProyecto(p, id) {
    if (!p) return "Proyecto " + id + ".";
    var texto = p.resumen ? String(p.resumen) : "";
    var nivel = p.nivel ? "Proyecto guiado de nivel " + p.nivel : "Proyecto guiado";
    var dataset = "";
    if (p.datos) {
      var etiqueta = ETIQUETAS_DATASET[p.datos] || ("«" + p.datos + "»");
      dataset = " sobre el dataset " + etiqueta;
    }
    return (texto ? texto + " " : "") + nivel + dataset + ".";
  }

  function estadoPorId(id) {
    return estadoPerfil();
  }

  function derivar(estado, salidaSlug) {
    var visto = {};
    (estado.vistos || []).forEach(function (id) { visto[id] = true; });
    var i, id;
    var hechosTronco = 0;
    for (i = 0; i < TRONCO_IDS.length; i++) if (visto[TRONCO_IDS[i]]) hechosTronco++;
    var totalTronco = TRONCO_IDS.length;
    var pctTronco = totalTronco ? Math.round(100 * hechosTronco / totalTronco) : 0;

    var datos = salidaSlug && SALIDAS[salidaSlug] ? SALIDAS[salidaSlug] : null;
    var hechosSalida = 0, totalSalida = 0, pctSalida = 0;
    if (datos) {
      totalSalida = datos.ids.length;
      for (i = 0; i < datos.ids.length; i++) if (visto[datos.ids[i]]) hechosSalida++;
      pctSalida = totalSalida ? Math.round(100 * hechosSalida / totalSalida) : 0;
    }

    var siguiente = null;
    for (i = 0; i < TRONCO_IDS.length; i++) {
      id = TRONCO_IDS[i];
      if (!visto[id]) {
        siguiente = { tipo: "concepto", tramo: "tronco", posicion: i + 1, total: totalTronco, concepto: concepto(id) };
        break;
      }
    }
    if (!siguiente && datos) {
      for (i = 0; i < datos.ids.length; i++) {
        id = datos.ids[i];
        if (!visto[id]) {
          siguiente = { tipo: "concepto", tramo: "salida", posicion: i + 1, total: datos.ids.length, concepto: concepto(id), salida: salidaSlug };
          break;
        }
      }
      if (!siguiente) siguiente = { tipo: "proyecto", salida: salidaSlug, cierre: datos.cierre, nombre: datos.nombre };
    }
    if (!siguiente) siguiente = { tipo: "elegir-salida" };

    return {
      estado: estado.id,
      etiqueta: estado.etiqueta,
      salida: datos ? salidaSlug : null,
      salidaNombre: datos ? datos.nombre : null,
      cierre: datos ? datos.cierre : null,
      hechosTronco: hechosTronco,
      totalTronco: totalTronco,
      pctTronco: pctTronco,
      hechosSalida: hechosSalida,
      totalSalida: totalSalida,
      pctSalida: pctSalida,
      siguiente: siguiente
    };
  }

  function salidaDesdeHash() {
    var m = /(?:^|[?&])salida=([a-z0-9-]+)/i.exec(String(window.location.hash || ""));
    return m && SALIDAS[m[1]] ? m[1] : null;
  }

  function hashConSalida(slug) {
    return slug ? "#/rutas?salida=" + slug : "#/rutas";
  }

  function escribirHash(slug) {
    var nuevo = hashConSalida(slug);
    if (window.location.hash === nuevo) return;
    try {
      if (window.history && typeof window.history.pushState === "function") {
        window.history.pushState(null, "", nuevo);
        return;
      }
    } catch (error) { /* sin history: se escribe el hash */ }
    window.location.hash = nuevo;
  }

  function alPopstate() {
    if (!raiz || !document.body.contains(raiz)) return;
    var slug = salidaDesdeHash();
    if (slug !== salidaActual) {
      salidaActual = slug;
      pintar();
    }
  }

  function htmlSelector() {
    return ORDEN.map(function (slug) {
      var s = SALIDAS[slug];
      return '<button type="button" class="' + s.boton + '" data-rutas-salida="' + slug + '" aria-pressed="false">' +
        '<span class="rutas-punto ' + s.punto + '" aria-hidden="true"></span>' +
        esc(s.nombre) + '<small>' + s.ids.length + ' conceptos tras el tronco</small></button>';
    }).join("");
  }

  function htmlSvg() {
    var n = TRONCO_IDS.length;
    var caminos = [
      { slug: "analista-de-datos", d: "M252 192 C 340 192, 360 44, 436 44", color: "var(--azul)" },
      { slug: "ingenieria-de-datos", d: "M252 192 C 340 192, 360 140, 436 140", color: "var(--ambar)" },
      { slug: "ciencia-de-datos", d: "M252 192 C 340 192, 360 236, 436 236", color: "var(--morado)" },
      { slug: "ingenieria-de-ia", d: "M252 192 C 340 192, 360 332, 436 332", color: "var(--acento)" }
    ];
    var nodos = [
      { slug: "analista-de-datos", y: 12, color: "var(--azul)", ty: 40, dy: 64 },
      { slug: "ingenieria-de-datos", y: 108, color: "var(--ambar)", ty: 136, dy: 160 },
      { slug: "ciencia-de-datos", y: 204, color: "var(--morado)", ty: 232, dy: 256 },
      { slug: "ingenieria-de-ia", y: 300, color: "var(--acento)", ty: 328, dy: 352 }
    ];
    var html = '<svg class="rutas-esquema-escritorio" id="esquema-svg" viewBox="0 0 1000 384" role="img" aria-label="Esquema: un tronco común de ' + n + ' conceptos se bifurca en cuatro salidas, analista de datos, ingeniería de datos, ciencia de datos e ingeniería de IA.">' +
      '<title>Tronco común y cuatro salidas</title><defs></defs>';
    caminos.forEach(function (c) {
      var s = SALIDAS[c.slug];
      html += '<path id="' + s.camino + '" d="' + c.d + '" fill="none" stroke="' + c.color + '" stroke-width="3"></path>';
    });
    html += '<rect x="16" y="132" width="236" height="120" rx="8" fill="var(--fondo-suave)" stroke="var(--acento)" stroke-width="2"></rect>' +
      '<text x="36" y="170" font-size="21" font-weight="700" fill="var(--texto)">Tronco común</text>' +
      '<text x="36" y="198" font-size="15" fill="var(--texto-suave)">' + n + ' conceptos, para todas</text>' +
      '<text x="36" y="222" font-size="15" fill="var(--texto-suave)">las salidas, en orden.</text>' +
      '<text x="36" y="246" font-size="13" fill="var(--texto-suave)">Primero esto. Siempre.</text>';
    nodos.forEach(function (nd) {
      var s = SALIDAS[nd.slug];
      html += '<g id="' + s.nodo + '">' +
        '<rect x="436" y="' + nd.y + '" width="548" height="64" rx="8" fill="var(--fondo-panel)" stroke="' + nd.color + '" stroke-width="2"></rect>' +
        '<text x="458" y="' + nd.ty + '" font-size="19" font-weight="700" fill="var(--texto)">' + esc(s.nombre) + '</text>' +
        '<text x="458" y="' + nd.dy + '" font-size="14" fill="var(--texto-suave)">' + esc(s.mapa) + '</text>' +
        '</g>';
    });
    return html + '</svg>';
  }

  function htmlEsquemaMovil() {
    var html = '<div class="rutas-tronco-movil"><h3>Tronco común, primero</h3>' +
      '<p>' + TRONCO_IDS.length + ' conceptos en orden, para las cuatro salidas. Empieza aquí, elijas lo que elijas después.</p></div>';
    html += ORDEN.map(function (slug) {
      var s = SALIDAS[slug];
      var lista = s.ids.map(function (id) {
        return '<li><a href="#/c/' + encodeURIComponent(id) + '">' + esc(concepto(id).t) + '</a></li>';
      }).join("");
      return '<details><summary><span class="rutas-punto ' + s.punto + '" aria-hidden="true"></span>' +
        esc(s.nombre + ", " + s.ids.length + " conceptos") + '</summary>' +
        '<div class="rutas-cuerpo"><p>' + esc(s.frase) + '</p><ul>' + lista + '</ul>' +
        '<button type="button" class="rutas-boton-continuar" data-rutas-salida="' + slug + '" data-rutas-elegir="1">Elegir esta salida</button>' +
        '</div></details>';
    }).join("");
    return html;
  }

  function renderSecuencia(ol, ids, hechos, conjunto) {
    if (!ol) return;
    ol.innerHTML = "";
    ids.forEach(function (id, i) {
      var c = concepto(id);
      var li = document.createElement("li");
      if (i < hechos) li.className = "hecho";
      if (i === hechos) li.className = "siguiente-paso";

      var a = document.createElement("a");
      a.className = "rutas-titulo-paso";
      a.href = "#/c/" + encodeURIComponent(id);
      a.textContent = c.t;
      li.appendChild(a);

      var niv = document.createElement("span");
      niv.className = "rutas-nivel";
      niv.textContent = c.n;
      li.appendChild(niv);
      li.appendChild(document.createElement("br"));

      if (c.s) {
        var por = document.createElement("span");
        por.className = "rutas-porque";
        por.textContent = c.s;
        li.appendChild(por);
      }

      var externos = c.p.filter(function (pid) { return conjunto.indexOf(pid) < 0; });
      if (externos.length) {
        var antes = document.createElement("div");
        antes.className = "rutas-antes-de-empezar";
        var strong = document.createElement("strong");
        strong.textContent = "Antes de empezar";
        antes.appendChild(strong);
        var ul = document.createElement("ul");
        externos.forEach(function (pid) {
          var item = document.createElement("li");
          var enlace = document.createElement("a");
          enlace.href = "#/c/" + encodeURIComponent(pid);
          enlace.textContent = concepto(pid).t;
          item.appendChild(enlace);
          ul.appendChild(item);
        });
        antes.appendChild(ul);
        li.appendChild(antes);
      }
      ol.appendChild(li);
    });
  }

  function pintarSalida(d) {
    var cabecera = raiz.querySelector("#cabecera-salida");
    var titulo = raiz.querySelector("#titulo-salida");
    var frase = raiz.querySelector("#frase-salida");
    var detalle = raiz.querySelector("#detalle-salida");
    var s = salidaActual && SALIDAS[salidaActual] ? SALIDAS[salidaActual] : null;
    if (!s) {
      if (cabecera) cabecera.className = "rutas-salida-cabecera";
      if (titulo) titulo.textContent = "Elige una salida";
      if (frase) frase.textContent = "Cuatro profesiones comparten el tronco y después se especializan. Elige una para ver para quién es, qué sabrás hacer al terminar y su proyecto de cierre.";
      if (detalle) {
        detalle.hidden = true;
        detalle.innerHTML = "";
      }
      return;
    }
    if (cabecera) cabecera.className = "rutas-salida-cabecera " + s.clase;
    if (titulo) titulo.textContent = s.nombre;
    if (frase) frase.textContent = s.frase;
    if (!detalle) return;

    var p = proyecto(s.cierre);
    var tituloProyecto = p && p.titulo ? p.titulo : s.cierre;
    detalle.innerHTML =
      '<div class="rutas-rejilla-salida">' +
        '<div class="rutas-dato"><h3>Para quién es</h3><p id="para-quien"></p></div>' +
        '<div class="rutas-dato"><h3>Conceptos clave de la salida</h3><ul id="conceptos-clave"></ul></div>' +
      '</div>' +
      '<div class="rutas-entregable">' +
        '<h3>Al terminar, sabrás hacer esto</h3>' +
        '<p id="sabras-hacer"></p>' +
        '<p><strong>Proyecto guiado de cierre:</strong> <a id="enlace-proyecto" href="#/proyectos/' + encodeURIComponent(s.cierre) + '"></a></p>' +
        '<p id="descripcion-proyecto"></p>' +
        '<p>Proyectos asociados a esta salida en la <a id="enlace-asociados" href="#/proyectos?rol=' + encodeURIComponent(s.rol) + '">ruta de proyectos</a>.</p>' +
      '</div>' +
      '<div class="rutas-no-es"><h3>Para quién no es</h3><p id="para-quien-no"></p></div>' +
      '<h3>Tramo 2, secuencia de la salida</h3>' +
      '<p>En este orden, después del tronco. El nivel es el de cada ficha en el temario.</p>' +
      '<ol class="rutas-secuencia" id="secuencia-salida"></ol>';
    detalle.hidden = false;

    var paraQuien = detalle.querySelector("#para-quien");
    if (paraQuien) paraQuien.textContent = s.paraQuien;
    var sabras = detalle.querySelector("#sabras-hacer");
    if (sabras) sabras.textContent = s.sabrasHacer;
    var enlace = detalle.querySelector("#enlace-proyecto");
    if (enlace) enlace.textContent = s.cierre + ", " + tituloProyecto;
    var desc = detalle.querySelector("#descripcion-proyecto");
    if (desc) desc.textContent = describirProyecto(p, s.cierre);
    var noEs = detalle.querySelector("#para-quien-no");
    if (noEs) noEs.textContent = s.noEs;
    var clave = detalle.querySelector("#conceptos-clave");
    if (clave) {
      s.claveIds.forEach(function (id) {
        var li = document.createElement("li");
        li.textContent = concepto(id).t;
        clave.appendChild(li);
      });
    }
    renderSecuencia(detalle.querySelector("#secuencia-salida"), s.ids, d.hechosSalida, TRONCO_IDS.concat(s.ids));
  }

  function pintar() {
    if (!raiz) return;
    var estado = estadoPerfil();
    var d = derivar(estado, salidaActual);
    raiz.setAttribute("data-estado", "perfil");
    raiz.setAttribute("data-salida", salidaActual || "");

    var textoJornada = raiz.querySelector("#texto-tronco");
    if (textoJornada) textoJornada.textContent = d.hechosTronco + " de " + d.totalTronco + " conceptos";
    var barraTronco = raiz.querySelector("#barra-tronco");
    if (barraTronco) {
      barraTronco.setAttribute("aria-valuemax", String(d.totalTronco));
      barraTronco.setAttribute("aria-valuenow", String(d.hechosTronco));
      barraTronco.setAttribute("aria-valuetext", d.hechosTronco + " de " + d.totalTronco + " conceptos");
    }
    var rellenoTronco = raiz.querySelector("#relleno-tronco");
    if (rellenoTronco) rellenoTronco.style.width = d.pctTronco + "%";

    var nombreSalida = raiz.querySelector("#nombre-tramo-salida");
    var textoSalida = raiz.querySelector("#texto-salida");
    var barraSalida = raiz.querySelector("#barra-salida");
    var rellenoSalida = raiz.querySelector("#relleno-salida");
    if (d.salida) {
      if (nombreSalida) nombreSalida.textContent = "Salida de " + d.salidaNombre.toLowerCase();
      if (textoSalida) textoSalida.textContent = d.hechosSalida + " de " + d.totalSalida + " conceptos";
      if (barraSalida) {
        barraSalida.setAttribute("aria-valuemax", String(d.totalSalida));
        barraSalida.setAttribute("aria-valuenow", String(d.hechosSalida));
        barraSalida.setAttribute("aria-valuetext", d.hechosSalida + " de " + d.totalSalida + " conceptos");
      }
      if (rellenoSalida) rellenoSalida.style.width = d.pctSalida + "%";
    } else {
      if (nombreSalida) nombreSalida.textContent = "Salida sin elegir";
      if (textoSalida) textoSalida.textContent = "Elige una salida para ver su avance";
      if (barraSalida) {
        barraSalida.setAttribute("aria-valuemax", "0");
        barraSalida.setAttribute("aria-valuenow", "0");
        barraSalida.setAttribute("aria-valuetext", "Sin salida elegida");
      }
      if (rellenoSalida) rellenoSalida.style.width = "0%";
    }

    var boton = raiz.querySelector("#boton-continuar");
    var texto = raiz.querySelector("#texto-siguiente");
    var sig = d.siguiente;
    if (boton) {
      boton.removeAttribute("data-rutas-accion");
      if (sig.tipo === "concepto") {
        boton.setAttribute("href", "#/c/" + encodeURIComponent(sig.concepto.id));
        boton.textContent = (sig.tramo === "tronco" && d.hechosTronco === 0 ? "Empezar por " : "Continuar: ") + sig.concepto.t;
      } else if (sig.tipo === "elegir-salida") {
        boton.setAttribute("href", "#/rutas");
        boton.setAttribute("data-rutas-accion", "elegir");
        boton.textContent = "Elige una salida";
      } else {
        boton.setAttribute("href", "#/proyectos/" + encodeURIComponent(sig.cierre));
        boton.textContent = "Proyecto de cierre: " + sig.cierre;
      }
    }
    if (texto) {
      if (sig.tipo === "concepto") {
        texto.textContent = sig.tramo === "tronco"
          ? "Siguiente paso del tronco común (paso " + sig.posicion + " de " + sig.total + ")."
          : "El tronco está completo y sigues por tu salida (paso " + sig.posicion + " de " + sig.total + ").";
      } else if (sig.tipo === "elegir-salida") {
        texto.textContent = "El tronco está completo; elige una salida para continuar.";
      } else {
        texto.textContent = "Has completado la salida " + sig.nombre + "; toca el proyecto de cierre.";
      }
    }

    ORDEN.forEach(function (slug) {
      var s = SALIDAS[slug];
      var activa = slug === salidaActual;
      var camino = raiz.querySelector("#" + s.camino);
      if (camino) {
        camino.setAttribute("stroke-width", activa ? "6" : "2");
        camino.setAttribute("opacity", activa ? "1" : "0.45");
      }
      var nodo = raiz.querySelector("#" + s.nodo);
      var rect = nodo ? nodo.querySelector("rect") : null;
      if (rect) rect.setAttribute("stroke-width", activa ? "4" : "2");
    });

    var botones = raiz.querySelectorAll("#selector-salidas button");
    for (var i = 0; i < botones.length; i++) {
      botones[i].setAttribute("aria-pressed", String(botones[i].getAttribute("data-rutas-salida") === salidaActual));
    }

    renderSecuencia(raiz.querySelector("#secuencia-tronco"), TRONCO_IDS, d.hechosTronco, TRONCO_IDS);
    pintarSalida(d);
  }

  function seleccionar(slug, cambiarHash) {
    salidaActual = slug && SALIDAS[slug] ? slug : null;
    if (cambiarHash) escribirHash(salidaActual);
    pintar();
  }

  function enfocarTituloSalida() {
    if (!raiz) return;
    var titulo = raiz.querySelector("#titulo-salida");
    if (!titulo) return;
    if (titulo.scrollIntoView) titulo.scrollIntoView({ block: "start" });
    try { titulo.focus({ preventScroll: true }); } catch (error) { titulo.focus(); }
  }

  function enfocarSelector() {
    if (!raiz) return;
    var destino = null;
    var botones = raiz.querySelectorAll("#selector-salidas button");
    for (var i = 0; i < botones.length; i++) {
      if (botones[i].offsetParent !== null) { destino = botones[i]; break; }
    }
    if (!destino) {
      var movil = raiz.querySelector("#esquema-movil summary");
      if (movil) destino = movil;
    }
    if (!destino) return;
    if (destino.scrollIntoView) destino.scrollIntoView({ block: "center" });
    try { destino.focus({ preventScroll: true }); } catch (error) { destino.focus(); }
  }

  function alClick(ev) {
    if (!raiz) return;
    var objetivo = ev.target && ev.target.closest ? ev.target.closest("[data-rutas-salida], [data-rutas-accion]") : null;
    if (!objetivo || !raiz.contains(objetivo)) return;
    var slug = objetivo.getAttribute("data-rutas-salida");
    if (slug && SALIDAS[slug]) {
      seleccionar(slug, true);
      if (objetivo.hasAttribute("data-rutas-elegir")) enfocarTituloSalida();
      return;
    }
    if (objetivo.getAttribute("data-rutas-accion") === "elegir") {
      ev.preventDefault();
      enfocarSelector();
    }
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    if (!principal) return;
    salidaActual = salidaDesdeHash();

    raiz = document.createElement("div");
    raiz.className = "rutas-vista";
    raiz.setAttribute("data-v2-rutas", "1");
    raiz.innerHTML =
      '<div class="migas"><a href="#/">Inicio</a> › Rutas</div>' +
      '<h1>Un tronco común y cuatro salidas</h1>' +
      '<p class="rutas-bajada">Sigue el tronco y elige una salida. Algunos pasos enlazan conocimientos previos.</p>' +
      '<p class="rutas-nota-forma">El tronco concentra lo que ninguna salida puede saltarse, y cada rama añade los conceptos que esa profesión necesita en ese orden. Si un paso pide algo que está en el temario pero fuera de esta ruta, lo avisa con «Antes de empezar». Cambiar de salida más tarde no pierde el tronco ya hecho.</p>' +

      '<section class="rutas-panel" aria-labelledby="titulo-avance">' +
        '<div class="rutas-avance-cabecera">' +
          '<h2 id="titulo-avance">Por dónde empiezas</h2>' +
          '<div class="rutas-demo rutas-perfil">' +
            '<span class="rutas-perfil-etiqueta">Tu avance real</span>' +
            '<span class="rutas-perfil-nombre">Perfil local: <strong>' + esc(perfilPagina() || "invitado") + '</strong></span>' +
          '</div>' +
        '</div>' +
        '<div class="rutas-tramos">' +
          '<div class="rutas-tramo">' +
            '<p><span>Tronco común</span><span id="texto-tronco">0 de ' + TRONCO_IDS.length + ' conceptos</span></p>' +
            '<div class="rutas-barra" role="progressbar" aria-label="Avance del tronco común" aria-valuemin="0" aria-valuemax="' + TRONCO_IDS.length + '" aria-valuenow="0" id="barra-tronco"><div id="relleno-tronco"></div></div>' +
          '</div>' +
          '<div class="rutas-tramo">' +
            '<p><span id="nombre-tramo-salida">Salida sin elegir</span><span id="texto-salida">Elige una salida para ver su avance</span></p>' +
            '<div class="rutas-barra" role="progressbar" aria-label="Avance de la salida elegida" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" id="barra-salida"><div id="relleno-salida"></div></div>' +
          '</div>' +
        '</div>' +
        '<div class="rutas-siguiente">' +
          '<a class="rutas-boton-continuar" id="boton-continuar" href="#/c/como-estudiar">Empezar por Cómo estudiar esto</a>' +
          '<p id="texto-siguiente">Empiezas por el primer concepto del tronco.</p>' +
        '</div>' +
      '</section>' +

      '<section class="rutas-panel" aria-labelledby="titulo-esquema">' +
        '<h2 id="titulo-esquema">El mapa completo</h2>' +
        htmlSvg() +
        '<div class="rutas-esquema-movil" id="esquema-movil" aria-label="Esquema en vertical: tronco común y cuatro salidas plegables">' + htmlEsquemaMovil() + '</div>' +
        '<h3 id="titulo-selector" class="rutas-solo-escritorio">Elige tu salida</h3>' +
        '<div class="rutas-selector rutas-solo-escritorio" role="group" aria-labelledby="titulo-selector" id="selector-salidas">' + htmlSelector() + '</div>' +
      '</section>' +

      '<section class="rutas-panel" aria-labelledby="titulo-tronco">' +
        '<h2 id="titulo-tronco">Tramo 1, el tronco común</h2>' +
        '<p>' + TRONCO_IDS.length + ' conceptos en orden. Ninguna salida empieza sin esto, porque todo lo demás se apoya en estas fichas. Todos son de nivel básico en el temario, y cada uno declara como prerrequisito solo conceptos anteriores de esta misma lista.</p>' +
        '<ol class="rutas-secuencia" id="secuencia-tronco"></ol>' +
      '</section>' +

      '<section class="rutas-panel" aria-labelledby="titulo-salida" id="panel-salida">' +
        '<div class="rutas-salida-cabecera" id="cabecera-salida">' +
          '<h2 id="titulo-salida" tabindex="-1">Elige una salida</h2>' +
          '<p id="frase-salida"></p>' +
        '</div>' +
        '<div id="detalle-salida" hidden></div>' +
      '</section>';

    principal.appendChild(raiz);

    raiz.addEventListener("click", alClick);
    if (!escuchandoPop) {
      window.addEventListener("popstate", alPopstate);
      escuchandoPop = true;
    }
    pintar();
  }

  function desmontar() {
    if (escuchandoPop) {
      window.removeEventListener("popstate", alPopstate);
      escuchandoPop = false;
    }
    if (raiz) {
      raiz.removeEventListener("click", alClick);
      raiz = null;
    }
  }

  window.V2.registrar("rutas", {
    montar: montar,
    desmontar: desmontar
  });
})();
