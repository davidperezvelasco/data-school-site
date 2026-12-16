/* Vista v2: proyectos (#/proyectos). Catalogo de los 63 proyectos reales del producto:
   filtros visibles por nivel y salida, busqueda, paginado, estado conservado al volver y
   miniaturas con figuras SVG locales cargadas bajo demanda (D-054). */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var CLAVE = "data-school.proyectos.estado";
  var POR_PAGINA = 12;
  var NIVELES = { "básico": "Básico", "intermedio": "Intermedio", "avanzado": "Avanzado" };
  var SALIDAS = ["Analista de datos", "Ingeniería de datos", "Ciencia de datos", "Ingeniería de IA"];
  var ROL_A_SALIDA = {
    "analista-de-datos": "Analista de datos",
    "ingeniero-de-datos": "Ingeniería de datos",
    "cientifico-de-datos": "Ciencia de datos",
    "ingeniero-de-ia": "Ingeniería de IA"
  };
  var CIERRES = {
    P66: "Analista de datos",
    P47: "Ingeniería de datos",
    P37: "Ciencia de datos",
    P45: "Ingeniería de IA"
  };
  /* Figura real del temario (web/figuras) elegida para cada proyecto a partir de su
     rutaAprendizaje; las ocho ultimas sin figura propia usan una figura real afin a su tema. */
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

  var estado = { nivel: "", salida: "", q: "", pagina: 1, scrollY: 0 };
  var vivo = false;
  var montado = false;
  var raiz = null;
  var temporizadorScroll = null;
  var temporizadorGuardar = null;
  var alScroll = null;
  var comportamientoPrevio = null;
  var scrollObjetivo = 0;

  function escapar(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizar(s) {
    return String(s == null ? "" : s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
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

  function rolDeSalida(label) {
    for (var k in ROL_A_SALIDA) if (ROL_A_SALIDA[k] === label) return k;
    return "";
  }

  function actualizarURL() {
    var hashActual = String(location.hash || "");
    if (!/^#\/proyectos(?:\?|$)/.test(hashActual)) return;
    var partes = [];
    if (estado.nivel) partes.push("nivel=" + encodeURIComponent(estado.nivel));
    if (estado.salida) {
      var rol = rolDeSalida(estado.salida);
      partes.push(rol ? "rol=" + encodeURIComponent(rol) : "salida=" + encodeURIComponent(estado.salida));
    }
    if (estado.q && estado.q.trim()) partes.push("q=" + encodeURIComponent(estado.q));
    if (estado.pagina > 1) partes.push("pagina=" + estado.pagina);
    var hash = "#/proyectos" + (partes.length ? "?" + partes.join("&") : "");
    if (hashActual === hash) return;
    try { history.replaceState(null, "", hash); } catch (error) { /* sin history */ }
  }

  function guardar() {
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch (error) { /* almacenamiento bloqueado */ }
  }

  function guardarConURL() {
    guardar();
    actualizarURL();
  }

  function aplicarParams(params) {
    if (!params) return false;
    var tocado = false;
    var rol = params.get("rol");
    if (rol) {
      var salidaRol = ROL_A_SALIDA[rol] || (SALIDAS.indexOf(rol) >= 0 ? rol : "");
      if (salidaRol) { estado.salida = salidaRol; estado.pagina = 1; tocado = true; }
    }
    var salida = params.get("salida");
    if (salida) {
      var salidaParam = SALIDAS.indexOf(salida) >= 0 ? salida : (ROL_A_SALIDA[salida] || "");
      if (salidaParam) { estado.salida = salidaParam; estado.pagina = 1; tocado = true; }
    }
    var nivel = params.get("nivel");
    if (nivel && NIVELES[nivel]) { estado.nivel = nivel; estado.pagina = 1; tocado = true; }
    var q = params.get("q");
    if (q !== null) { estado.q = q; estado.pagina = 1; tocado = true; }
    var pagina = params.get("pagina");
    if (pagina !== null) {
      var nPagina = parseInt(pagina, 10);
      if (Number.isFinite(nPagina) && nPagina > 0) { estado.pagina = nPagina; tocado = true; }
    }
    return tocado;
  }

  function cargar() {
    estado = { nivel: "", salida: "", q: "", pagina: 1, scrollY: 0 };
    var hash = window.location.hash || "";
    var i = hash.indexOf("?");
    var conQuery = false;
    if (i >= 0) {
      try {
        conQuery = aplicarParams(new URLSearchParams(hash.slice(i + 1)));
      } catch (error) { conQuery = false; }
    }
    try {
      var bruto = sessionStorage.getItem(CLAVE);
      if (!bruto) return;
      var dato = JSON.parse(bruto);
      if (!dato || typeof dato !== "object") return;
      if (!conQuery) {
        estado.nivel = NIVELES[dato.nivel] ? dato.nivel : "";
        estado.salida = SALIDAS.indexOf(dato.salida) >= 0 ? dato.salida : "";
        estado.q = typeof dato.q === "string" ? dato.q : "";
        var pagina = parseInt(dato.pagina, 10);
        estado.pagina = Number.isFinite(pagina) && pagina > 0 ? pagina : 1;
        var scrollY = parseInt(dato.scrollY, 10);
        estado.scrollY = Number.isFinite(scrollY) && scrollY > 0 ? scrollY : 0;
      } else {
        var mismoNivel = estado.nivel === (NIVELES[dato.nivel] ? dato.nivel : "");
        var mismoSalida = estado.salida === (SALIDAS.indexOf(dato.salida) >= 0 ? dato.salida : "");
        var mismoQ = estado.q === (typeof dato.q === "string" ? dato.q : "");
        var mismaPagina = estado.pagina === (Number.isFinite(parseInt(dato.pagina, 10)) && parseInt(dato.pagina, 10) > 0 ? parseInt(dato.pagina, 10) : 1);
        if (mismoNivel && mismoSalida && mismoQ && mismaPagina) {
          var scroll = parseInt(dato.scrollY, 10);
          estado.scrollY = Number.isFinite(scroll) && scroll > 0 ? scroll : 0;
        }
      }
    } catch (error) { /* estado ilegible: se empieza limpio */ }
  }

  function filtrados() {
    var q = normalizar(estado.q.trim());
    return listaProyectos().filter(function (p) {
      var extra = extraDe(p.id);
      if (estado.nivel && p.nivel !== estado.nivel) return false;
      if (estado.salida && salidasDe(p).indexOf(estado.salida) < 0) return false;
      if (!q) return true;
      var campos = [p.titulo, extra.pregunta, extra.destinatario, p.id, p.resumen];
      for (var i = 0; i < campos.length; i++) {
        if (normalizar(campos[i]).indexOf(q) >= 0) return true;
      }
      return false;
    });
  }

  function tarjetaHTML(p) {
    var extra = extraDe(p.id);
    var paquete = paqueteDe(p);
    var salidas = salidasDe(p);
    var cierre = CIERRES[p.id] || null;
    var guiado = !!(Array.isArray(p.rubrica) && p.rubrica.length &&
      Array.isArray(p.hitos) && p.hitos.length &&
      Array.isArray(p.roadmap) && p.roadmap.length);
    var sinRef = !p.referencia || !p.erronea;
    var titulo = p.titulo || p.id;
    var enlace = "#/proyectos/" + encodeURIComponent(p.id);
    var miniatura = MINIATURAS[p.id] || "";
    var badges = "";
    if (guiado) badges += '<span class="badge-guiado">Proyecto guiado</span>';
    if (cierre) badges += '<span class="badge-cierre">Cierre de la salida — ' + escapar(cierre) + "</span>";
    var chips = '<span class="chip chip-nivel">' + escapar(NIVELES[p.nivel] || p.nivel || "") + "</span>";
    for (var i = 0; i < salidas.length; i++) {
      chips += '<span class="chip chip-salida">' + escapar(salidas[i]) + "</span>";
    }
    var horas = Number(p.tiempoHoras);
    var destinatario = extra.destinatario ? "Para: " + escapar(extra.destinatario) : "Para: —";
    if (Number.isFinite(horas) && horas > 0) destinatario += " — " + escapar(String(horas)) + " h";
    var pregunta = extra.pregunta || p.resumen || "";
    var res = extra.resultado ? '<span class="res">— ' + escapar(extra.resultado) + "</span>" : "";
    return '<article class="tarjeta" data-proyecto="' + escapar(p.id) + '"' +
      ' data-paquete="' + escapar(paquete ? paquete.archivo : "") + '">' +
      '<div class="tarjeta-miniatura">' +
        (miniatura
          ? '<img class="mini" src="' + escapar(miniatura) + '" alt="Figura de ' + escapar(titulo) + '" width="120" height="76" loading="lazy" decoding="async">'
          : "") +
      "</div>" +
      '<div class="tarjeta-badges">' + badges + "</div>" +
      '<p class="tarjeta-id">' + escapar(p.id) + " " + res + "</p>" +
      '<h3><a href="' + enlace + '">' + escapar(titulo) + "</a></h3>" +
      '<p class="pregunta">' + escapar(pregunta) + "</p>" +
      '<p class="destinatario">' + destinatario + "</p>" +
      '<div class="chips-tarjeta">' + chips + "</div>" +
      (p.entregable ? '<p class="entrega">Entrega: ' + escapar(p.entregable) + "</p>" : "") +
      '<p class="tarjeta-accion"><a href="' + enlace + '">Ver el proyecto: ' + escapar(titulo) + "</a></p>" +
      (sinRef ? '<p class="nota-sinref">Ficha sin solución de referencia todavía.</p>' : "") +
      "</article>";
  }

  function numerosDePagina(pagina, total) {
    var resultado = [];
    if (total <= 7) {
      for (var i = 1; i <= total; i++) resultado.push(i);
      return resultado;
    }
    resultado.push(1);
    var izq = Math.max(2, pagina - 1);
    var der = Math.min(total - 1, pagina + 1);
    if (izq > 2) resultado.push("…");
    for (var j = izq; j <= der; j++) resultado.push(j);
    if (der < total - 1) resultado.push("…");
    resultado.push(total);
    return resultado;
  }

  function nodo(id) {
    return raiz ? raiz.querySelector("#" + id) : null;
  }

  function render() {
    if (!raiz) return;
    var lista = filtrados();
    var total = lista.length;
    var paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
    if (estado.pagina > paginas) estado.pagina = paginas;
    if (estado.pagina < 1) estado.pagina = 1;
    var inicio = (estado.pagina - 1) * POR_PAGINA;
    var fin = Math.min(total, inicio + POR_PAGINA);
    var visibles = lista.slice(inicio, fin);
    var rejilla = nodo("rejilla");
    var textoRango = nodo("textoRango");
    var infoPagina = nodo("infoPagina");
    var numerosPagina = nodo("numerosPagina");
    var btnAnterior = nodo("btnAnterior");
    var btnSiguiente = nodo("btnSiguiente");
    var paginacion = nodo("paginacion");
    var totalSpan = nodo("totalProyectos");
    if (totalSpan) totalSpan.textContent = String(listaProyectos().length);
    if (!rejilla) return;

    if (total === 0) {
      rejilla.innerHTML = '<p class="vacio">Ningún proyecto coincide con la búsqueda y los filtros elegidos.<br><button type="button" id="btnLimpiar">Limpiar filtros</button></p>';
      var limpiar = nodo("btnLimpiar");
      if (limpiar) limpiar.addEventListener("click", limpiarFiltros);
    } else {
      rejilla.innerHTML = visibles.map(tarjetaHTML).join("");
    }

    if (textoRango) {
      textoRango.textContent = total === 0 ? "0 proyectos" :
        "Mostrando " + (inicio + 1) + "–" + fin + " de " + total + (total === 1 ? " proyecto" : " proyectos");
    }
    if (infoPagina) infoPagina.textContent = "Página " + estado.pagina + " de " + paginas;
    if (paginacion) paginacion.hidden = total === 0;
    if (btnAnterior) btnAnterior.disabled = estado.pagina <= 1;
    if (btnSiguiente) btnSiguiente.disabled = estado.pagina >= paginas;

    if (numerosPagina) {
      numerosPagina.innerHTML = numerosDePagina(estado.pagina, paginas).map(function (n) {
        if (n === "…") return '<span class="puntos" aria-hidden="true">…</span>';
        var attrs = ' type="button" data-pagina="' + n + '"';
        if (n === estado.pagina) attrs += ' aria-current="page"';
        return "<button" + attrs + ">" + n + "</button>";
      }).join("");
    }
  }

  function limpiarFiltros() {
    estado.nivel = "";
    estado.salida = "";
    estado.q = "";
    estado.pagina = 1;
    var campo = nodo("busqueda");
    if (campo) campo.value = "";
    var nivelTodos = raiz ? raiz.querySelector('#filtroNivel input[value=""]') : null;
    if (nivelTodos) nivelTodos.checked = true;
    var salidaTodas = raiz ? raiz.querySelector('#filtroSalida input[value=""]') : null;
    if (salidaTodas) salidaTodas.checked = true;
    guardarConURL();
    render();
  }

  function irAPagina(pagina) {
    estado.pagina = pagina;
    guardarConURL();
    render();
    var titulo = nodo("tituloResultados");
    if (titulo) {
      try { titulo.focus({ preventScroll: true }); } catch (error) { titulo.focus(); }
      if (titulo.scrollIntoView) titulo.scrollIntoView({ block: "start" });
    }
  }

  function montar(pintado) {
    var principal = pintado.principal;
    vivo = true;
    montado = true;
    raiz = null;
    cargar();
    principal.innerHTML =
      '<div class="v2-proyectos">' +
        '<div class="migas"><a href="#/">Inicio</a> › Proyectos</div>' +
        '<div class="contenido" id="catalogo">' +
          '<header class="encabezado-pagina">' +
            '<h1>Proyectos</h1>' +
            '<p class="lead"><strong id="totalProyectos">' + listaProyectos().length + '</strong> proyectos guiados, cada uno con su paquete verificable. Filtra por nivel o por salida, o busca por título, pregunta o destinatario.</p>' +
          "</header>" +
          '<div class="herramientas" role="search" aria-label="Buscar y filtrar proyectos">' +
            '<label class="busqueda-label" for="busqueda">Buscar proyectos</label>' +
            '<div class="busqueda-caja">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>' +
              '<input type="search" id="busqueda" placeholder="Escribe un título, una pregunta o un destinatario" autocomplete="off">' +
            "</div>" +
            '<div class="filtros">' +
              '<fieldset class="filtro">' +
                "<legend>Nivel</legend>" +
                '<div class="chips-filtro" id="filtroNivel">' +
                  '<input type="radio" name="nivel" id="nivel-todos" value="" checked>' +
                  '<label for="nivel-todos">Todos</label>' +
                  '<input type="radio" name="nivel" id="nivel-basico" value="básico">' +
                  '<label for="nivel-basico">Básico</label>' +
                  '<input type="radio" name="nivel" id="nivel-intermedio" value="intermedio">' +
                  '<label for="nivel-intermedio">Intermedio</label>' +
                  '<input type="radio" name="nivel" id="nivel-avanzado" value="avanzado">' +
                  '<label for="nivel-avanzado">Avanzado</label>' +
                "</div>" +
              "</fieldset>" +
              '<fieldset class="filtro">' +
                "<legend>Salida</legend>" +
                '<div class="chips-filtro" id="filtroSalida">' +
                  '<input type="radio" name="salida" id="salida-todas" value="" checked>' +
                  '<label for="salida-todas">Todas</label>' +
                  '<input type="radio" name="salida" id="salida-analista" value="Analista de datos">' +
                  '<label for="salida-analista">Analista de datos</label>' +
                  '<input type="radio" name="salida" id="salida-ingdatos" value="Ingeniería de datos">' +
                  '<label for="salida-ingdatos">Ingeniería de datos</label>' +
                  '<input type="radio" name="salida" id="salida-ciencia" value="Ciencia de datos">' +
                  '<label for="salida-ciencia">Ciencia de datos</label>' +
                  '<input type="radio" name="salida" id="salida-ia" value="Ingeniería de IA">' +
                  '<label for="salida-ia">Ingeniería de IA</label>' +
                "</div>" +
              "</fieldset>" +
            "</div>" +
          "</div>" +
          '<div class="resumen-resultados" aria-live="polite">' +
            '<h2 id="tituloResultados" tabindex="-1">Proyectos</h2>' +
            '<p><span class="contador" id="textoRango"></span></p>' +
          "</div>" +
          '<div class="rejilla-tarjetas" id="rejilla"></div>' +
          '<nav class="paginacion" id="paginacion" aria-label="Paginación de proyectos">' +
            '<span class="info-pagina" id="infoPagina"></span>' +
            '<button type="button" id="btnAnterior" aria-label="Página anterior">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>' +
            "</button>" +
            '<span id="numerosPagina"></span>' +
            '<button type="button" id="btnSiguiente" aria-label="Página siguiente">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>' +
            "</button>" +
          "</nav>" +
        "</div>" +
      "</div>";

    raiz = principal.querySelector(".v2-proyectos");
    if (!raiz) { vivo = false; montado = false; return; }

    var campo = nodo("busqueda");
    if (campo) campo.value = estado.q;
    var nivel = raiz.querySelector('#filtroNivel input[value="' + estado.nivel + '"]');
    if (nivel) nivel.checked = true;
    var salida = raiz.querySelector('#filtroSalida input[value="' + estado.salida + '"]');
    if (salida) salida.checked = true;

    if (campo) {
      campo.addEventListener("input", function () {
        estado.q = campo.value;
        estado.pagina = 1;
        guardarConURL();
        render();
      });
    }
    var filtroNivel = nodo("filtroNivel");
    if (filtroNivel) {
      filtroNivel.addEventListener("change", function (ev) {
        if (!ev.target || ev.target.name !== "nivel") return;
        estado.nivel = ev.target.value;
        estado.pagina = 1;
        guardarConURL();
        render();
      });
    }
    var filtroSalida = nodo("filtroSalida");
    if (filtroSalida) {
      filtroSalida.addEventListener("change", function (ev) {
        if (!ev.target || ev.target.name !== "salida") return;
        estado.salida = ev.target.value;
        estado.pagina = 1;
        guardarConURL();
        render();
      });
    }
    var btnAnterior = nodo("btnAnterior");
    if (btnAnterior) {
      btnAnterior.addEventListener("click", function () {
        if (estado.pagina > 1) irAPagina(estado.pagina - 1);
      });
    }
    var btnSiguiente = nodo("btnSiguiente");
    if (btnSiguiente) {
      btnSiguiente.addEventListener("click", function () {
        var paginas = Math.max(1, Math.ceil(filtrados().length / POR_PAGINA));
        if (estado.pagina < paginas) irAPagina(estado.pagina + 1);
      });
    }
    var numerosPagina = nodo("numerosPagina");
    if (numerosPagina) {
      numerosPagina.addEventListener("click", function (ev) {
        var boton = ev.target && ev.target.closest ? ev.target.closest("button[data-pagina]") : null;
        if (boton) irAPagina(parseInt(boton.getAttribute("data-pagina"), 10) || 1);
      });
    }

    alScroll = function () {
      estado.scrollY = window.scrollY;
      if (temporizadorGuardar) clearTimeout(temporizadorGuardar);
      temporizadorGuardar = setTimeout(guardar, 200);
    };
    window.addEventListener("scroll", alScroll, { passive: true });

    render();
    var scrollY = estado.scrollY;
    scrollObjetivo = scrollY > 0 ? scrollY : 0;
    if (scrollY > 0) {
      var html = document.documentElement;
      comportamientoPrevio = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      temporizadorScroll = setTimeout(function () {
        temporizadorScroll = null;
        if (!vivo) {
          html.style.scrollBehavior = comportamientoPrevio;
          comportamientoPrevio = null;
          return;
        }
        try {
          window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
        } catch (error) {
          window.scrollTo(0, scrollY);
        }
        var raizScroll = document.scrollingElement || html;
        if (raizScroll) raizScroll.scrollTop = scrollY;
        scrollObjetivo = 0;
        html.style.scrollBehavior = comportamientoPrevio;
        comportamientoPrevio = null;
      }, 0);
    }
  }

  function desmontar() {
    if (!vivo && !montado) return;
    if (montado) {
      var hash = String(location.hash || "");
      var enCatalogo = /^#\/proyectos(?:\?|$)/.test(hash);
      if (enCatalogo && window.scrollY === 0 && scrollObjetivo > 0) {
        estado.scrollY = scrollObjetivo;
      } else if (!(enCatalogo && window.scrollY === 0 && estado.scrollY > 0)) {
        estado.scrollY = window.scrollY;
      }
      guardar();
    }
    vivo = false;
    montado = false;
    scrollObjetivo = 0;
    if (temporizadorScroll) {
      clearTimeout(temporizadorScroll);
      temporizadorScroll = null;
      if (comportamientoPrevio !== null) {
        document.documentElement.style.scrollBehavior = comportamientoPrevio;
        comportamientoPrevio = null;
      }
    }
    if (temporizadorGuardar) { clearTimeout(temporizadorGuardar); temporizadorGuardar = null; }
    if (alScroll) { window.removeEventListener("scroll", alScroll); alScroll = null; }
    raiz = null;
  }

  window.V2.registrar("proyectos", { montar: montar, desmontar: desmontar });
})();
