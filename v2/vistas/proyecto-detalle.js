/* Vista v2: proyecto-detalle (#/proyectos/:id). Ficha de un proyecto guiado del catalogo real:
   encargo, resultado, preparacion, datos y materiales, plan, comprobacion con rubrica plegada,
   entrega y continuacion. El estado de los ocho bloques se guarda en este navegador. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var BLOQUES = [
    "El encargo",
    "El resultado que vas a construir",
    "Preparación",
    "Datos y materiales",
    "Plan de trabajo",
    "Comprobación",
    "Tu entrega",
    "Referencia y continuación"
  ];
  var ESTADOS = ["sin-empezar", "en-curso", "hecho"];
  var ETIQUETA_ESTADO = { "sin-empezar": "Sin empezar", "en-curso": "En curso", "hecho": "Hecho" };
  var ETIQUETA_ARIA = { "sin-empezar": "sin empezar", "en-curso": "en curso", "hecho": "hecho" };
  var NIVELES = { "básico": "Básico", "intermedio": "Intermedio", "avanzado": "Avanzado" };
  var ROL_A_SALIDA = {
    "analista-de-datos": "Analista de datos",
    "ingeniero-de-datos": "Ingeniería de datos",
    "cientifico-de-datos": "Ciencia de datos",
    "ingeniero-de-ia": "Ingeniería de IA"
  };
  var MINIATURAS = {
    "P11": "figuras/eda-pasos-grano-y-ticket-medio.svg",
    "P12": "figuras/eda-pasos-grano-y-ticket-medio.svg",
    "P13": "figuras/contraste-region-critica-y-su-intervalo.svg",
    "P14": "figuras/metricas-riesgo-frecuencia-de-medida.svg",
    "P15": "figuras/alpha-y-beta-pendiente-y-altura.svg",
    "P16": "figuras/prediccion-incertidumbre-intervalo-fijo-o-proporcional.svg",
    "P17": "figuras/rechazos-cuarentena-y-umbral.svg",
    "P18": "figuras/fuga-de-datos-cuatro-huellas.svg",
    "P19": "figuras/confusor-correlacion-que-desaparece.svg",
    "P20": "figuras/algoritmos-de-join-coste-y-sesgo.svg",
    "P21": "figuras/calibracion-fiabilidad-y-brier.svg",
    "P22": "figuras/centralidad-media-fragil-mediana-robusta.svg",
    "P23": "figuras/glm-sigmoide-y-logit.svg",
    "P24": "figuras/metricas-de-ranking-corte-y-orden.svg",
    "P25": "figuras/factores-alpha-que-era-una-carga.svg",
    "P26": "figuras/volatilidad-realizada-camino-y-sesgo.svg",
    "P27": "figuras/ventanas-y-watermarks-cierre.svg",
    "P28": "figuras/series-temporales-tendencia-y-patron.svg",
    "P29": "figuras/ventanas-y-watermarks-cierre.svg",
    "P30": "figuras/desbalanceo-accuracy-y-umbral.svg",
    "P31": "figuras/evolucion-de-esquema-compatibilidad.svg",
    "P32": "figuras/reformar-tablas-ancho-y-largo-celdas.svg",
    "P33": "figuras/factoriales-interaccion-paralelas-y-cruzadas.svg",
    "P34": "figuras/distribuciones-reales-cuatro-patrones.svg",
    "P35": "figuras/backtesting-vectorizado-cuatro-curvas.svg",
    "P36": "figuras/nulos-sesgo-y-varianza.svg",
    "P37": "figuras/pipelines-de-ml-fuga-segun-transformacion.svg",
    "P38": "figuras/boosting-ganancia-regularizada-y-crecimiento.svg",
    "P39": "figuras/metricas-retencion-y-estado-estacionario.svg",
    "P40": "figuras/ab-testing-muestra-y-mirar-cada-dia.svg",
    "P41": "figuras/rechazos-cuarentena-y-umbral.svg",
    "P42": "figuras/exactamente-una-vez-deduplicar.svg",
    "P43": "figuras/texto-idf-y-pesos.svg",
    "P44": "figuras/tokenizacion-bpe-y-coste.svg",
    "P45": "figuras/rag-fusion-de-ranks-y-consenso.svg",
    "P46": "figuras/agentes-presupuesto-de-pasos.svg",
    "P47": "figuras/dag-tres-papeles-de-z.svg",
    "P48": "figuras/pca-varianza-y-proyeccion.svg",
    "P49": "figuras/retornos-log-aditivos-y-error.svg",
    "P50": "figuras/datos-de-mercado-acciones-bruto-ajustado-acumulada.svg",
    "P51": "figuras/curva-tipos-y-descuento.svg",
    "P52": "figuras/metricas-riesgo-frecuencia-de-medida.svg",
    "P53": "figuras/carteras-diversificacion-riesgo-y-apuestas.svg",
    "P54": "figuras/lgd-media-y-ritmo-de-convergencia.svg",
    "P55": "figuras/kelly-crecimiento-y-sobreapuesta.svg",
    "P56": "figuras/backtesting-vectorizado-cuatro-curvas.svg",
    "P57": "figuras/monte-carlo-barajar-y-remuestrear.svg",
    "P58": "figuras/gradiente-campo-y-descenso.svg",
    "P59": "figuras/perceptron-mlp-recta-frente-a-capa-oculta.svg",
    "P60": "figuras/sesgo-varianza-descomposicion-y-ajuste.svg",
    "P61": "figuras/desbalanceo-accuracy-y-umbral.svg",
    "P62": "figuras/series-temporales-ventanas-y-etiquetas.svg",
    "P63": "figuras/series-temporales-ventanas-y-etiquetas.svg",
    "P64": "figuras/monte-carlo-barajar-y-remuestrear.svg",
    "P65": "figuras/train-val-test-ganador-optimista.svg",
    "P66": "figuras/eda-pasos-grano-y-ticket-medio.svg",
    "P67": "figuras/metricas-retencion-y-estado-estacionario.svg",
    "P68": "figuras/regresion-lineal-recta-y-residuos.svg",
    "P69": "figuras/regresion-lineal-recta-y-residuos.svg",
    "P70": "figuras/dispersion-misma-media-dos-equipos.svg",
    "P71": "figuras/series-temporales-tendencia-y-patron.svg",
    "P72": "figuras/metricas-retencion-y-estado-estacionario.svg",
    "P73": "figuras/metricas-retencion-y-estado-estacionario.svg"
  };

  var vivo = false;
  var raiz = null;
  var proyectoActual = null;
  var estados = ["sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar"];
  var temporizador = null;
  var manejadorClick = null;
  var perfilMontado = null;

  function escapar(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function perfilActual() {
    try {
      if (window.DataSchoolUI && typeof window.DataSchoolUI.perfilActivo === "function") return window.DataSchoolUI.perfilActivo() || "";
    } catch (error) { /* usar almacen */ }
    try { return localStorage.getItem("aprender.perfil") || ""; } catch (error) { return ""; }
  }

  function claveEstado(id) {
    var perfil = perfilMontado == null ? perfilActual() : perfilMontado;
    return "aprender.v1.proyectos.bloques." + id + (perfil ? "." + perfil : "");
  }

  function cargarEstados(id) {
    estados = ["sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar"];
    try {
      var bruto = localStorage.getItem(claveEstado(id));
      if (!bruto) return;
      var dato = JSON.parse(bruto);
      if (!Array.isArray(dato)) return;
      for (var i = 0; i < 8; i++) {
        if (ESTADOS.indexOf(dato[i]) >= 0) estados[i] = dato[i];
      }
    } catch (error) { /* almacenamiento bloqueado o dato ilegible */ }
  }

  function guardarEstados() {
    if (!proyectoActual) return;
    try {
      localStorage.setItem(claveEstado(proyectoActual.id), JSON.stringify(estados));
    } catch (error) { /* almacenamiento bloqueado */ }
  }

  function listaProyectos() {
    return (window.Proyectos && Array.isArray(window.Proyectos.PROYECTOS))
      ? window.Proyectos.PROYECTOS : [];
  }

  function extraDe(id) {
    return (window.PROYECTOS_EXTRA && window.PROYECTOS_EXTRA[id]) || {};
  }

  function salidasDe(p) {
    var roles = Array.isArray(p.roles) ? p.roles : [];
    var resultado = [];
    for (var i = 0; i < roles.length; i++) {
      var etiqueta = ROL_A_SALIDA[roles[i]];
      if (etiqueta && resultado.indexOf(etiqueta) < 0) resultado.push(etiqueta);
    }
    return resultado;
  }

  function paqueteDe(p) {
    return (window.PAQUETES && window.PAQUETES[p.id]) || p.paquete || null;
  }

  function salidaDe(id) {
    return (window.SALIDAS_PAQUETES && window.SALIDAS_PAQUETES[id]) || null;
  }

  function conceptoDe(id) {
    var portal = window.PORTAL;
    if (portal && portal.conceptos && portal.conceptos[id]) return portal.conceptos[id];
    return null;
  }

  function enlaceConcepto(id) {
    return "#/c/" + encodeURIComponent(id);
  }

  function bloqueIndiceHTML() {
    var html = "";
    for (var i = 0; i < BLOQUES.length; i++) {
      var n = i + 1;
      var estado = estados[i];
      html += "<li>" +
        '<a class="bloque-link" href="#/proyectos/' + encodeURIComponent(proyectoActual.id) + "?bloque=" + n + '" data-ir-bloque="' + n + '">' + n + ". " + escapar(BLOQUES[i]) + "</a>" +
        '<button type="button" class="estado-btn" data-bloque="' + n + '" data-estado="' + estado + '" aria-label="Cambiar el estado del bloque ' + n + ", " + escapar(BLOQUES[i]) + ". Estado actual: " + ETIQUETA_ARIA[estado] + '. ">' + ETIQUETA_ESTADO[estado] + "</button>" +
        "</li>";
    }
    return html;
  }

  function bloque1HTML(p, extra) {
    return '<section class="bloque detalle-encargo" id="bloque-1" aria-labelledby="t-bloque-1">' +
      '<h2 id="t-bloque-1">1. El encargo</h2>' +
      "<p>" + escapar(p.resumen || "") + "</p>" +
      (extra.destinatario
        ? '<p class="suave">Para quién: ' + escapar(extra.destinatario) + (extra.resultado ? " — se entrega un " + escapar(extra.resultado.toLowerCase()) : "") + ".</p>"
        : "") +
      (p.criterioTerminado ? "<p><strong>Cuándo estará terminado:</strong> " + escapar(p.criterioTerminado) + "</p>" : "") +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="1">Marcar como hecho y seguir</button></div>' +
      "</section>";
  }

  function bloque2HTML(p) {
    var salida = salidaDe(p.id);
    var figura = MINIATURAS[p.id] || "";
    var lineas = salida && Array.isArray(salida.lineas) ? salida.lineas : [];
    return '<section class="bloque" id="bloque-2" aria-labelledby="t-bloque-2">' +
      '<h2 id="t-bloque-2">2. El resultado que vas a construir</h2>' +
      (p.entregable ? "<p><strong>Entregable:</strong> " + escapar(p.entregable) + "</p>" : "") +
      (figura
        ? '<figure class="figura"><img class="figura-mini" src="' + escapar(figura) + '" alt="Figura del temario relacionada con ' + escapar(p.titulo || p.id) + '" loading="lazy" decoding="async"><figcaption>Figura real del temario relacionada con este proyecto.</figcaption></figure>'
        : "") +
      (lineas.length
        ? '<h3>Salida esperada del paquete</h3><pre class="codigo"><code>' + escapar(lineas.join("\n")) + "</code></pre>"
        : '<p class="suave">La salida esperada del paquete no está disponible en este momento.</p>') +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="2">Marcar como hecho y seguir</button></div>' +
      "</section>";
  }

  function bloque3HTML(p) {
    var rutas = Array.isArray(p.rutaAprendizaje) ? p.rutaAprendizaje : [];
    var conceptos = rutas.map(function (id) {
      var c = conceptoDe(id);
      if (!c) return '<li><a href="' + enlaceConcepto(id) + '">' + escapar(id) + "</a></li>";
      var detalle = [];
      if (c.f != null) detalle.push("fase " + c.f);
      if (c.n) detalle.push("nivel " + c.n);
      return '<li><a href="' + enlaceConcepto(id) + '">' + escapar(c.t || id) + "</a>" +
        (detalle.length ? ' <span class="suave">(' + escapar(id + ", " + detalle.join(", ")) + ")</span>" : "") + "</li>";
    }).join("");
    var herramientas = Array.isArray(p.herramientas) ? p.herramientas : [];
    var apis = [];
    try {
      if (window.Proyectos && typeof window.Proyectos.apiDe === "function") apis = window.Proyectos.apiDe(p) || [];
    } catch (error) { apis = []; }
    var aprende = Array.isArray(p.aprende) ? p.aprende : [];
    return '<section class="bloque" id="bloque-3" aria-labelledby="t-bloque-3">' +
      '<h2 id="t-bloque-3">3. Preparación</h2>' +
      (conceptos
        ? "<p>Antes de tocar los datos, repasa los conceptos del temario que usa este proyecto.</p><ul>" + conceptos + "</ul>"
        : "") +
      (herramientas.length
        ? "<h3>Herramientas</h3><p>" + escapar(herramientas.join(", ")) + "</p>"
        : "") +
      (apis.length
        ? "<h3>Fuentes de datos</h3><ul>" + apis.map(function (a) {
            return "<li><a href=\"" + escapar(a.url || "#/datasets") + "\" rel=\"noopener\">" + escapar(a.nombre || a.id) + "</a>" +
              (a.licencia ? ' <span class="suave">' + escapar(a.licencia) + "</span>" : "") + "</li>";
          }).join("") + "</ul>"
        : "") +
      (aprende.length
        ? "<h3>Qué vas a aprender</h3><ul>" + aprende.map(function (x) { return "<li>" + escapar(x) + "</li>"; }).join("") + "</ul>"
        : "") +
      (p.starter
        ? '<h3>Plantilla de partida</h3><pre class="codigo"><code>' + escapar(p.starter) + "</code></pre>"
        : "") +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="3">Marcar como hecho y seguir</button></div>' +
      "</section>";
  }

  function bloque4HTML(p) {
    var contenido;
    var tablaSql = "";
    if (p.datos) {
      tablaSql = String(p.datos).replace(/[^A-Za-z0-9_]/g, "_").replace(/^([^A-Za-z_])/, "_$1");
      contenido = '<p><strong>Conjunto del cat\u00e1logo:</strong> <a href="#/datasets/' + encodeURIComponent(p.datos) + '">' + escapar(p.datos) + "</a>.</p>" +
        '<div id="detalle-datos" aria-live="polite"><p class="suave" id="detalle-datos-estado" role="status">Cargando vista previa del conjunto.</p></div>' +
        '<h3 id="proyecto-sql">Abrir datos en SQL</h3>' +
        '<p class="suave">La tabla se carga desde este CSV en tu navegador. El motor se descarga solo al pulsar \u00abEjecutar\u00bb.</p>' +
        '<div data-bloque-sql data-id="sql-proyecto-' + escapar(p.id) + '" data-dataset="' + escapar(p.datos) + '" data-tabla="' + escapar(tablaSql) + '" data-url="datos/datasets/' + escapar(p.datos) + '.csv" data-etiqueta="Consulta sobre ' + escapar(tablaSql) + '" data-sql="SELECT * FROM ' + escapar(tablaSql) + ' LIMIT 10;"></div>';
    } else if (p.datosPropios) {
      contenido = '<p class="suave">' + escapar(p.datosPropios) + "</p>";
    } else {
      contenido = '<p class="suave">Los datos de ejemplo van incluidos en el paquete del proyecto.</p>';
    }
    return '<section class="bloque" id="bloque-4" aria-labelledby="t-bloque-4">' +
      '<h2 id="t-bloque-4">4. Datos y materiales</h2>' +
      contenido +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="4">Marcar como hecho y seguir</button></div>' +
      "</section>";
  }

  function bloque5HTML(p) {
    var roadmap = Array.isArray(p.roadmap) ? p.roadmap : [];
    var hitos = Array.isArray(p.hitos) ? p.hitos : [];
    var fases = roadmap.map(function (r) {
      return '<li><span class="fase-nombre">' + escapar(r.fase || "") + "</span>" +
        escapar(r.objetivo || "") + (r.entregable ? ". Entregable de la fase: " + escapar(r.entregable) : "") + "</li>";
    }).join("");
    var listaHitos = hitos.map(function (h) {
      return "<li>" + (h.id ? "<strong>" + escapar(h.id) + " — " : "<strong>") + escapar(h.titulo || "") + ".</strong> " +
        "Criterio de cierre: " + escapar(h.criterio || "") + "</li>";
    }).join("");
    return '<section class="bloque" id="bloque-5" aria-labelledby="t-bloque-5">' +
      '<h2 id="t-bloque-5">5. Plan de trabajo</h2>' +
      (fases ? "<h3>Plan de " + roadmap.length + " fases</h3><ol class=\"fases\">" + fases + "</ol>" : "") +
      (listaHitos ? "<h3>Hitos</h3><ol>" + listaHitos + "</ol>" : "") +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="5">Marcar como hecho y seguir</button></div>' +
      "</section>";
  }

  function bloque6HTML(p) {
    var rubrica = Array.isArray(p.rubrica) ? p.rubrica : [];
    var total = 0;
    var filas = rubrica.map(function (r) {
      var peso = Number(r.peso) || 0;
      total += peso;
      return "<tr><td>" + escapar(r.criterio || "") + '</td><td class="mono">' + escapar(String(peso)) + "</td></tr>";
    }).join("");
    var auto = Array.isArray(p.validacionAutomatica) ? p.validacionAutomatica : [];
    var autoeval = Array.isArray(p.validacionAutoevaluada) ? p.validacionAutoevaluada : [];
    var detalle = rubrica.length
      ? '<details class="desplegable detalle-rubrica" id="rubrica">' +
          "<summary>Rúbrica: cómo se evalúa este proyecto (" + rubrica.length + " criterios)</summary>" +
          '<div class="contenido">' +
            '<p class="suave">La rúbrica está plegada por defecto, pero es la que decide si el proyecto está terminado. Cada criterio vale hasta su peso; máximo ' + escapar(String(total)) + ".</p>" +
            '<div class="tabla-scroll" role="region" tabindex="0" aria-label="Rúbrica del proyecto ' + escapar(p.id) + '">' +
              '<table class="datos"><caption class="sr">Rúbrica del proyecto ' + escapar(p.id) + "</caption>" +
              '<thead><tr><th scope="col">Criterio</th><th scope="col">Peso</th></tr></thead>' +
              "<tbody>" + filas + "</tbody></table>" +
            "</div>" +
            (auto.length ? '<h3>Qué se comprueba solo</h3><ul>' + auto.map(function (x) { return "<li>" + escapar(x) + "</li>"; }).join("") + "</ul>" : "") +
            (autoeval.length ? '<h3>Qué te autoevalúas tú</h3><ul>' + autoeval.map(function (x) { return "<li>" + escapar(x) + "</li>"; }).join("") + "</ul>" : "") +
          "</div>" +
        "</details>"
      : '<p class="suave">Este proyecto no tiene rúbrica declarada.</p>';
    return '<section class="bloque" id="bloque-6" aria-labelledby="t-bloque-6">' +
      '<h2 id="t-bloque-6">6. Comprobación</h2>' +
      (p.criterioTerminado ? "<p><strong>Criterio de terminado:</strong> " + escapar(p.criterioTerminado) + "</p>" : "") +
      detalle +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="6">Marcar como hecho y seguir</button></div>' +
      "</section>";
  }

  function bloque7HTML(p) {
    var paquete = paqueteDe(p);
    var bytes = paquete && Number.isFinite(Number(paquete.bytes)) ? Number(paquete.bytes).toLocaleString("es-ES") + " bytes" : "";
    return '<section class="bloque" id="bloque-7" aria-labelledby="t-bloque-7">' +
      '<h2 id="t-bloque-7">7. Tu entrega</h2>' +
      (p.entregable ? "<p><strong>Qué se entrega:</strong> " + escapar(p.entregable) + "</p>" : "") +
      (paquete && paquete.archivo
        ? "<h3>Paquete verificable " + escapar(paquete.archivo) + "</h3>" +
          (bytes ? '<p class="suave">' + escapar(bytes) + ". Huella SHA-256 del ZIP:</p>" : "") +
          (paquete.sha256 ? '<p class="mono">' + escapar(paquete.sha256) + "</p>" : "") +
          '<p class="acciones-fila"><a class="btn-secundario" href="paquetes/' + escapar(paquete.archivo) + '" download>Descargar el paquete ' + escapar(p.id) + "</a></p>"
        : '<p class="suave">No hay paquete descargable para este proyecto en el manifiesto.</p>') +
      (p.starter
        ? '<p class="acciones-fila"><button type="button" class="btn-secundario" data-descargar-starter="' + escapar(p.id) + '">Descargar starter</button></p>'
        : "") +
      '<p class="acciones-fila"><a class="btn-secundario" href="#/proyecto">Ir a mi espacio de entrega</a></p>' +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="7">Marcar como hecho y seguir</button></div>' +
      "</section>";
  }

  function bloque8HTML(p) {
    var rutas = Array.isArray(p.rutaAprendizaje) ? p.rutaAprendizaje : [];
    var enlaces = rutas.map(function (id) {
      var c = conceptoDe(id);
      return '<li><a href="' + enlaceConcepto(id) + '">' + escapar(c ? (c.t || id) : id) + "</a></li>";
    }).join("");
    var fuente = p.datos
      ? "Este proyecto trabaja con el conjunto " + escapar(p.datos) + " del catálogo, declarado como datos sintéticos con licencia CC0-1.0."
      : (p.datosPropios ? escapar(p.datosPropios) : "Los datos de ejemplo están incluidos en el paquete del proyecto.");
    return '<section class="bloque" id="bloque-8" aria-labelledby="t-bloque-8">' +
      '<h2 id="t-bloque-8">8. Referencia y continuación</h2>' +
      "<h3>Fuente y límite</h3>" +
      "<p>" + fuente + " El alcance del ejercicio es el que fija el encargo y el criterio de terminado; lo que no se mide no se puede prometer.</p>" +
      (!p.referencia || !p.erronea ? '<p class="suave">Ficha sin solución de referencia todavía.</p>' : "") +
      (enlaces
        ? "<h3>Sigue aprendiendo</h3><ul>" + enlaces +
          (p.datos ? '<li><a href="#/datasets/' + encodeURIComponent(p.datos) + '">El dataset ' + escapar(p.datos) + " en el catálogo de datos</a></li>" : "") +
          (p.id === "P66" ? '<li><a href="#/casos?id=pvpc-luz">Comparar con el caso real del precio de la luz</a></li>' : "") +
          "</ul>"
        : "") +
      '<p><a href="#/proyectos">Volver al catálogo de proyectos</a></p>' +
      '<div class="acciones-fila"><button type="button" class="btn-secundario marcar-hecho" data-bloque="8">Marcar como hecho y revisar entrega</button></div>' +
      "</section>";
  }

  function fichaHTML(p, extra) {
    var salidas = salidasDe(p);
    var nivel = NIVELES[p.nivel] || p.nivel || "";
    var horas = Number(p.tiempoHoras);
    var datos = p.datos ? "Sintéticos CC0-1.0" : "Datos del paquete";
    var etiquetas = [];
    if (nivel) etiquetas.push('<li><span class="meta-etiqueta">Nivel</span> ' + escapar(nivel) + "</li>");
    if (salidas.length) etiquetas.push('<li><span class="meta-etiqueta">Salida profesional</span> ' + escapar(salidas.join(", ")) + "</li>");
    if (Number.isFinite(horas) && horas > 0) etiquetas.push('<li><span class="meta-etiqueta">Esfuerzo</span> ' + escapar(String(horas)) + " horas</li>");
    etiquetas.push('<li><span class="meta-etiqueta">Datos</span> ' + escapar(datos) + "</li>");
    etiquetas.push('<li><span class="meta-etiqueta">Proyecto</span> ' + escapar(p.id) + "</li>");
    return '<div class="v2-proyecto">' +
      '<div class="migas"><a href="#/">Inicio</a> › <a href="#/proyectos">Proyectos</a> › ' + escapar(p.id) + "</div>" +
      '<div class="layout">' +
        '<aside aria-label="Índice del proyecto">' +
          '<details class="indice" id="indice" open>' +
            '<summary>Índice del proyecto: ocho bloques</summary>' +
            '<div class="indice-cuerpo">' +
              '<h2 class="indice-titulo">Índice del proyecto</h2>' +
              '<p class="aviso-demo">El estado se guarda en este navegador</p>' +
              '<ol class="bloques" id="lista-bloques">' + bloqueIndiceHTML() + "</ol>" +
              '<div class="progreso-demo">' +
                '<div class="progreso-barra" role="progressbar" aria-label="Avance en este proyecto" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0" id="progreso-barra"><div class="progreso-relleno" id="progreso-relleno"></div></div>' +
                '<p class="progreso-texto" id="progreso-texto">0 de 8 bloques hechos.</p>' +
              "</div>" +
            "</div>" +
          "</details>" +
        "</aside>" +
        '<div class="detalle-contenido" id="detalle-contenido">' +
          "<h1>" + escapar(p.titulo || p.id) + "</h1>" +
          '<p class="pregunta">' + escapar(extra.pregunta || p.resumen || "") + "</p>" +
          '<ul class="meta-ficha">' + etiquetas.join("") + "</ul>" +
          '<div class="cta-area">' +
            '<a class="btn-primario" id="cta-principal" href="#/proyectos/' + encodeURIComponent(p.id) + '?bloque=1" data-ir-bloque="1">Empezar por el encargo</a>' +
            '<a class="btn-secundario" href="#/proyectos/' + encodeURIComponent(p.id) + '?bloque=4" data-ir-bloque="4">Ver datos</a>' +
            '<a class="btn-secundario" id="btn-rubrica" href="#/proyectos/' + encodeURIComponent(p.id) + '?bloque=6" data-abrir-rubrica="1">Ver la rúbrica</a>' +
            '<button class="btn-secundario" id="btn-reiniciar" type="button" hidden>Empezar de nuevo</button>' +
          "</div>" +
          '<p class="cta-nota" id="cta-nota">El botón sigue al primer bloque que no esté hecho; con los ocho hechos ofrece revisar la entrega. El estado se guarda en este navegador.</p>' +
          bloque1HTML(p, extra) +
          bloque2HTML(p) +
          bloque3HTML(p) +
          bloque4HTML(p) +
          bloque5HTML(p) +
          bloque6HTML(p) +
          bloque7HTML(p) +
          bloque8HTML(p) +
        "</div>" +
      "</div>" +
      "</div>";
  }

  function noEncontradoHTML(id) {
    return '<div class="v2-proyecto">' +
      '<div class="migas"><a href="#/">Inicio</a> › <a href="#/proyectos">Proyectos</a> › No encontrado</div>' +
      '<div class="detalle-vacio" id="proyecto-no-existe" data-estado-error role="alert">' +
        '<h1 class="estado-titulo">Ese proyecto no está: ' + escapar(id || "") + "</h1>" +
        "<p>No hay ningún proyecto con el identificador <code>" + escapar(id || "") + "</code>.</p>" +
        '<p><a class="btn-primario" href="#/proyectos">Volver al catálogo de proyectos</a> <a class="btn-secundario" href="#/buscar">Buscar un concepto o un proyecto</a></p>' +
      "</div>" +
      "</div>";
  }

  function actualizarEstado() {
    if (!raiz) return;
    var hechos = 0;
    var primero = -1;
    for (var i = 0; i < 8; i++) {
      var estado = estados[i];
      if (estado === "hecho") hechos++;
      else if (primero < 0) primero = i;
      var boton = raiz.querySelector('.estado-btn[data-bloque="' + (i + 1) + '"]');
      if (boton) {
        boton.setAttribute("data-estado", estado);
        boton.textContent = ETIQUETA_ESTADO[estado];
        boton.setAttribute("aria-label", "Cambiar el estado del bloque " + (i + 1) + ", " + BLOQUES[i] + ". Estado actual: " + ETIQUETA_ARIA[estado] + ".");
      }
    }
    var relleno = raiz.querySelector("#progreso-relleno");
    if (relleno) relleno.style.width = (hechos / 8 * 100) + "%";
    var barra = raiz.querySelector("#progreso-barra");
    if (barra) barra.setAttribute("aria-valuenow", String(hechos));
    var texto = raiz.querySelector("#progreso-texto");
    if (texto) texto.textContent = hechos + " de 8 bloques hechos.";
    var cta = raiz.querySelector("#cta-principal");
    if (cta) {
      if (primero < 0) {
        cta.textContent = "Revisar entrega";
        cta.setAttribute("data-ir-bloque", "7");
        cta.setAttribute("href", "#/proyectos/" + encodeURIComponent(proyectoActual.id) + "?bloque=7");
      } else if (primero === 0) {
        cta.textContent = "Empezar por el encargo";
        cta.setAttribute("data-ir-bloque", "1");
        cta.setAttribute("href", "#/proyectos/" + encodeURIComponent(proyectoActual.id) + "?bloque=1");
      } else {
        cta.textContent = "Continuar en el bloque " + (primero + 1);
        cta.setAttribute("data-ir-bloque", String(primero + 1));
        cta.setAttribute("href", "#/proyectos/" + encodeURIComponent(proyectoActual.id) + "?bloque=" + (primero + 1));
      }
    }
    var reiniciar = raiz.querySelector("#btn-reiniciar");
    if (reiniciar) reiniciar.hidden = hechos < 8;
  }

  function irABloque(n) {
    if (!raiz) return;
    var numero = parseInt(n, 10);
    if (!Number.isFinite(numero) || numero < 1 || numero > 8) numero = 1;
    var destino = raiz.querySelector("#bloque-" + numero);
    if (!destino) return;
    if (proyectoActual) {
      try {
        history.replaceState(null, "", "#/proyectos/" + encodeURIComponent(proyectoActual.id) + "?bloque=" + numero);
      } catch (error) { /* sin history */ }
    }
    if (destino.scrollIntoView) destino.scrollIntoView({ block: "start" });
    var titulo = destino.querySelector("h2");
    if (titulo) {
      if (!titulo.hasAttribute("tabindex")) titulo.setAttribute("tabindex", "-1");
      try { titulo.focus({ preventScroll: true }); } catch (error) { titulo.focus(); }
    }
  }

  function abrirRubrica() {
    if (!raiz) return;
    var detalles = raiz.querySelector("#rubrica");
    if (!detalles) return;
    detalles.open = true;
    if (proyectoActual) {
      try { history.replaceState(null, "", "#/proyectos/" + encodeURIComponent(proyectoActual.id) + "?bloque=6&rubrica=1"); } catch (error) { /* sin history */ }
    }
    if (detalles.scrollIntoView) detalles.scrollIntoView({ block: "start" });
    var resumen = detalles.querySelector("summary");
    if (resumen) {
      try { resumen.focus({ preventScroll: true }); } catch (error) { resumen.focus(); }
    }
  }

  function descargarStarter(p) {
    if (!p) return;
    try {
      var blob = new Blob([String(p.starter || "")], { type: "text/markdown;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = String(p.id || "proyecto").toLowerCase() + "-starter.md";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (error) { /* nada */ } }, 1000);
    } catch (error) { /* sin descarga */ }
  }

  function parsearLineaCSV(linea) {
    var celdas = [];
    var actual = "";
    var entreComillas = false;
    for (var i = 0; i < linea.length; i++) {
      var ch = linea.charAt(i);
      if (entreComillas) {
        if (ch === '"') {
          if (linea.charAt(i + 1) === '"') { actual += '"'; i++; }
          else entreComillas = false;
        } else actual += ch;
      } else if (ch === '"') entreComillas = true;
      else if (ch === ",") { celdas.push(actual); actual = ""; }
      else actual += ch;
    }
    celdas.push(actual);
    return celdas;
  }

  function renderDatos(contenedor, c, textoCSV) {
    if (!contenedor || !vivo) return;
    var columnas = Array.isArray(c.columnas) ? c.columnas : [];
    var html = "";
    var filasCSV = [];
    if (textoCSV) {
      var lineas = textoCSV.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
      if (lineas.length > 1) {
        var cabecera = parsearLineaCSV(lineas[0]);
        filasCSV = lineas.slice(1, 6).map(parsearLineaCSV);
        html += '<p class="suave">' + escapar(c.titulo || c.id) + " · " +
          escapar(Number(c.filas || 0).toLocaleString("es-ES")) + " filas · " +
          escapar(String(columnas.length || cabecera.length)) + " columnas · licencia " +
          escapar(c.licencia || "—") + " · origen " +
          escapar(String(c.origen || "—").replace("sintetico", "sintético")) + ".</p>";
        html += '<h3 id="ver-datos">Ver datos</h3>' +
          '<p>Las cinco primeras filas del conjunto, con descarga del CSV completo y su diccionario de columnas.</p>' +
          '<div class="tabla-scroll" role="region" tabindex="0" aria-label="Primeras cinco filas de ' + escapar(c.id) + '">' +
            '<table class="datos"><caption class="sr">Primeras cinco filas de ' + escapar(c.id) + "</caption>" +
            "<thead><tr>" + cabecera.map(function (x) { return '<th scope="col" class="mono">' + escapar(x) + "</th>"; }).join("") + "</tr></thead>" +
            "<tbody>" + filasCSV.map(function (fila) {
              return "<tr>" + fila.map(function (x) { return '<td class="mono">' + escapar(x) + "</td>"; }).join("") + "</tr>";
            }).join("") + "</tbody></table>" +
          "</div>";
      }
    } else {
      html += '<p class="suave">' + escapar(c.titulo || c.id) + " · " +
        escapar(Number(c.filas || 0).toLocaleString("es-ES")) + " filas · " +
        escapar(String(columnas.length)) + " columnas · licencia " +
        escapar(c.licencia || "—") + ".</p>";
      html += '<h3 id="ver-datos">Ver datos</h3><p class="suave">No se pudo cargar la vista previa del fichero; puedes abrir su ficha en el catálogo de datos.</p>';
    }
    if (columnas.length) {
      html += '<h3 id="diccionario-columnas">Diccionario de columnas</h3>' +
        '<div class="tabla-scroll" role="region" tabindex="0" aria-label="Diccionario de columnas de ' + escapar(c.id) + '">' +
          '<table class="datos"><caption class="sr">Diccionario de columnas de ' + escapar(c.id) + "</caption>" +
          '<thead><tr><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col">Unidad</th></tr></thead>' +
          "<tbody>" + columnas.map(function (col) {
            return "<tr><td class=\"mono\">" + escapar(col.nombre || "") + "</td><td>" + escapar(col.tipo || "") + "</td><td>" + escapar(col.unidad || "—") + "</td></tr>";
          }).join("") + "</tbody></table>" +
        "</div>";
    }
    if (c.fichero) {
      html += '<div class="acciones-fila">' +
        '<a class="btn-secundario" href="' + escapar(c.fichero) + '" download>Descargar CSV</a>' +
        '<a class="btn-secundario" href="#/datasets/' + encodeURIComponent(c.id) + '">Ver la ficha del conjunto</a>' +
        "</div>";
    }
    if (c.checksum) html += '<p class="pequeno suave">Huella SHA-256: <span class="mono">' + escapar(c.checksum) + "</span></p>";
    contenedor.innerHTML = html;
    if (window.DataSchoolUI && typeof window.DataSchoolUI.prepararMedidasUI === "function") {
      window.DataSchoolUI.prepararMedidasUI(contenedor);
    }
  }

  function cargarDatos(p) {
    if (!p.datos || !vivo) return;
    var id = p.id;
    fetch("datos/datasets.json")
      .then(function (r) { if (!r.ok) throw new Error("sin manifiesto"); return r.json(); })
      .then(function (manifiesto) {
        if (!vivo) return null;
        var conjuntos = manifiesto && Array.isArray(manifiesto.conjuntos) ? manifiesto.conjuntos : [];
        var c = null;
        for (var i = 0; i < conjuntos.length; i++) if (conjuntos[i] && conjuntos[i].id === p.datos) { c = conjuntos[i]; break; }
        if (!c) {
          var contenedor = raiz && raiz.querySelector("#detalle-datos");
          if (contenedor && vivo && proyectoActual && proyectoActual.id === id) {
            contenedor.innerHTML = '<p class="suave">Este conjunto no está en el catálogo local. <a href="#/datasets/' + encodeURIComponent(p.datos) + '">Abrir la ficha del conjunto</a>.</p>';
          }
          return null;
        }
        return fetch(c.fichero)
          .then(function (r) { return r.ok ? r.text() : ""; })
          .catch(function () { return ""; })
          .then(function (texto) {
            if (!vivo || !raiz || !proyectoActual || proyectoActual.id !== id) return;
            var cont = raiz.querySelector("#detalle-datos");
            renderDatos(cont, c, texto);
          });
      })
      .catch(function () {
        if (!vivo || !raiz || !proyectoActual || proyectoActual.id !== id) return;
        var cont = raiz.querySelector("#detalle-datos");
        if (cont) {
          cont.innerHTML = '<p class="suave">No se pudo cargar la vista previa del conjunto. <a href="#/datasets/' + encodeURIComponent(p.datos) + '">Abrir la ficha del conjunto</a>.</p>';
        }
      });
  }

  function montar(pintado) {
    var principal = pintado.principal;
    var arg = pintado.arg;
    var id = "";
    try { id = decodeURIComponent(String(arg || "")); } catch (error) { id = String(arg || ""); }
    vivo = true;
    raiz = null;
    proyectoActual = null;
    perfilMontado = null;
    estados = ["sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar"];

    var p = null;
    var lista = listaProyectos();
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) { p = lista[i]; break; }
    }
    if (!p) {
      principal.innerHTML = noEncontradoHTML(id);
      raiz = principal.querySelector(".v2-proyecto");
      return;
    }
    proyectoActual = p;
    perfilMontado = perfilActual();
    cargarEstados(p.id);
    principal.innerHTML = fichaHTML(p, extraDe(p.id));
    raiz = principal.querySelector(".v2-proyecto");
    if (!raiz) { vivo = false; proyectoActual = null; return; }

    manejadorClick = function (ev) {
      if (!raiz || !proyectoActual) return;
      var objetivo = ev.target;
      if (!objetivo || !objetivo.closest) return;
      var enlaceBloque = objetivo.closest("[data-ir-bloque]");
      if (enlaceBloque) {
        ev.preventDefault();
        irABloque(enlaceBloque.getAttribute("data-ir-bloque"));
        return;
      }
      var enlaceRubrica = objetivo.closest("[data-abrir-rubrica]");
      if (enlaceRubrica) {
        ev.preventDefault();
        abrirRubrica();
        return;
      }
      var estadoBtn = objetivo.closest(".estado-btn");
      if (estadoBtn) {
        var numero = parseInt(estadoBtn.getAttribute("data-bloque"), 10);
        if (Number.isFinite(numero) && numero >= 1 && numero <= 8) {
          var actual = estados[numero - 1];
          var siguiente = ESTADOS[(ESTADOS.indexOf(actual) + 1) % ESTADOS.length];
          estados[numero - 1] = siguiente;
          guardarEstados();
          actualizarEstado();
        }
        return;
      }
      var marcar = objetivo.closest(".marcar-hecho");
      if (marcar) {
        var n = parseInt(marcar.getAttribute("data-bloque"), 10);
        if (Number.isFinite(n) && n >= 1 && n <= 8) {
          estados[n - 1] = "hecho";
          guardarEstados();
          actualizarEstado();
          irABloque(n === 8 ? 7 : n + 1);
        }
        return;
      }
      var reiniciar = objetivo.closest("#btn-reiniciar");
      if (reiniciar) {
        var confirma = true;
        try {
          confirma = window.confirm("¿Empezar de nuevo? Se borrarán los ocho estados de este proyecto.");
        } catch (error) { confirma = false; }
        if (!confirma) return;
        estados = ["sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar", "sin-empezar"];
        guardarEstados();
        actualizarEstado();
        return;
      }
      var starter = objetivo.closest("[data-descargar-starter]");
      if (starter) {
        descargarStarter(proyectoActual);
      }
    };
    raiz.addEventListener("click", manejadorClick);

    actualizarEstado();
    cargarDatos(p);

    var bloqueInicial = null;
    var abrirRubricaInicial = false;
    try {
      var indice = (location.hash || "").indexOf("?");
      if (indice >= 0) {
        var parametros = new URLSearchParams((location.hash || "").slice(indice + 1));
        var b = parseInt(parametros.get("bloque"), 10);
        if (Number.isFinite(b) && b >= 1 && b <= 8) bloqueInicial = b;
        abrirRubricaInicial = parametros.get("rubrica") === "1";
      }
    } catch (error) { bloqueInicial = null; }
    if (bloqueInicial || abrirRubricaInicial) {
      temporizador = setTimeout(function () {
        if (!vivo) return;
        if (abrirRubricaInicial) abrirRubrica();
        else irABloque(bloqueInicial);
      }, 0);
    }
  }

  function desmontar() {
    vivo = false;
    if (temporizador) { clearTimeout(temporizador); temporizador = null; }
    if (raiz && manejadorClick) {
      raiz.removeEventListener("click", manejadorClick);
    }
    manejadorClick = null;
    raiz = null;
    proyectoActual = null;
  }

  window.V2.registrar("proyecto-detalle", { montar: montar, desmontar: desmontar });
})();
