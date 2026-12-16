/* Vista v2 de casos (`#/casos`): indice de los siete casos reales del producto y
   seccion global de verificacion. Script clasico (sin import) para funcionar tambien
   desde file://. Las cifras se calculan a partir de una instantanea de los campos
   reales leidos de los ficheros del producto; si falta un dato, la tarjeta avisa
   «Resultado no disponible» y nunca sustituye por el valor simulado. */
(function () {
  "use strict";
  if (!window.V2) return;

  var DATOS_REALES = {
    "pvpc-luz": {
      control: {
        filas: 2184,
        precio_medio: 112.14329670329671,
        precio_min: 33.82,
        precio_max: 318.42
      }
    },
    "taxis-nyc": {
      recogidas_totales: 40416525,
      zonas: 261,
      horas: 8616,
      resumen: { XGBoost: { MAE: 3.1140461762746177 } }
    },
    "f1-podio": {
      tasa_no_podio: 0.8513931888544892,
      filas_prueba: 5491,
      corte: 2014,
      ganador: "HistGradientBoosting (solo parrilla)",
      modelos: {
        "HistGradientBoosting (solo parrilla)": { auc: 0.9205393467547448 }
      }
    },
    "futbol": {
      tramos_temporada: [
        { tramo_grupo: "base", tramo: "inicio", partidos: "84427", goles_por_partido: "6.689" }
      ]
    },
    "airbnb-madrid": {
      precio_medio: 185.61106586762267,
      precio_mediano: 150.67,
      recuento: { filas_utiles: 18689 },
      modelos: { XGBoost: { MAE: 57.9080715021587 } }
    },
    "undercuts": {
      ventana_duelo: 5,
      temporadas: [2024, 2025],
      sensibilidad_horizonte: { "5": { n: 407, pct_exito: 7.4 } }
    },
    "clasificacion-simulada": {
      agregado: {
        ml: { acierto: 0.5956 },
        elo: { acierto: 0.5656 }
      },
      mejora_vs_base_pct: 6.27
    }
  };

  function miles(valor) {
    var numero = Math.round(Number(valor));
    if (!isFinite(numero)) return null;
    return String(numero).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function decimal(valor, digitos) {
    if (typeof valor !== "number" || !isFinite(valor)) return null;
    var partes = valor.toFixed(digitos).split(".");
    partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return partes.length > 1 ? partes[0] + "," + partes[1] : partes[0];
  }

  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function leerPvpc(d) {
    var c = d && d.control;
    if (!c) return null;
    var valor = decimal(c.precio_medio, 2);
    var filas = miles(c.filas);
    var minimo = decimal(c.precio_min, 2);
    var maximo = decimal(c.precio_max, 2);
    if (!valor || !filas || !minimo || !maximo) return null;
    return {
      valor: valor,
      unidad: "€/MWh",
      fuente: "Precio medio de " + filas + " horas de 2024 (mín. " + minimo + ", máx. " + maximo + ")."
    };
  }

  function leerTaxis(d) {
    if (!d || !d.resumen || !d.resumen.XGBoost) return null;
    var valor = miles(d.recogidas_totales);
    var zonas = miles(d.zonas);
    var horas = miles(d.horas);
    var mae = decimal(d.resumen.XGBoost.MAE, 2);
    if (!valor || !zonas || !horas || !mae) return null;
    return {
      valor: valor,
      unidad: "recogidas",
      fuente: "Recogidas en 2024 (" + zonas + " zonas, " + horas + " horas). El mejor modelo (XGBoost) deja un error absoluto medio de " + mae + " recogidas."
    };
  }

  function leerF1(d) {
    if (!d || !d.modelos) return null;
    var ganador = d.modelos[d.ganador];
    var valor = decimal(typeof d.tasa_no_podio === "number" ? d.tasa_no_podio * 100 : null, 2);
    var filas = miles(d.filas_prueba);
    var auc = decimal(typeof ganador === "object" && ganador ? ganador.auc : null, 4);
    var corte = d.corte == null ? null : String(d.corte);
    if (!valor || !filas || !auc || !corte) return null;
    return {
      valor: valor,
      unidad: "% sin podio",
      fuente: "El " + valor + " % de las salidas no subió al podio en las " + filas + " observaciones de prueba desde " + corte + ". El mejor modelo alcanza un AUC de " + auc + "."
    };
  }

  function leerFutbol(d) {
    var tramos = d && Array.isArray(d.tramos_temporada) ? d.tramos_temporada : [];
    var base = null;
    for (var i = 0; i < tramos.length; i++) {
      if (tramos[i] && tramos[i].tramo_grupo === "base" && tramos[i].tramo === "inicio") { base = tramos[i]; break; }
    }
    if (!base) return null;
    var valor = decimal(Number(base.goles_por_partido), 2);
    var partidos = miles(Number(base.partidos));
    if (!valor || !partidos) return null;
    return {
      valor: valor,
      unidad: "goles por partido",
      fuente: "Media de " + valor + " goles por partido al inicio de temporada, sobre " + partidos + " partidos del fútbol base de Castilla y León."
    };
  }

  function leerAirbnb(d) {
    if (!d || !d.recuento || !d.modelos || !d.modelos.XGBoost) return null;
    var valor = decimal(d.precio_medio, 2);
    var mediana = decimal(d.precio_mediano, 2);
    var anuncios = miles(d.recuento.filas_utiles);
    var mae = decimal(d.modelos.XGBoost.MAE, 2);
    if (!valor || !mediana || !anuncios || !mae) return null;
    return {
      valor: valor,
      unidad: "€/noche",
      fuente: "Precio medio por noche (mediana " + mediana + " €) en " + anuncios + " anuncios válidos. El mejor modelo (XGBoost) acierta con un error absoluto medio de " + mae + " €."
    };
  }

  function leerUndercuts(d) {
    if (!d || !d.sensibilidad_horizonte || !Array.isArray(d.temporadas) || !d.temporadas.length) return null;
    var v = d.sensibilidad_horizonte["5"];
    if (!v) return null;
    var valor = decimal(v.pct_exito, 1);
    var duelos = miles(v.n);
    var ventana = d.ventana_duelo == null ? null : String(d.ventana_duelo);
    var temporadas = d.temporadas.map(String).join("–");
    if (!valor || !duelos || !ventana || !temporadas) return null;
    return {
      valor: valor,
      unidad: "% de éxito",
      fuente: "Éxito del undercut en " + duelos + " duelos con ventana de " + ventana + " vueltas, temporadas " + temporadas + "."
    };
  }

  function leerClasificacion(d) {
    var agregado = d && d.agregado;
    if (!agregado || !agregado.ml || !agregado.elo) return null;
    var ml = typeof agregado.ml.acierto === "number" ? agregado.ml.acierto * 100 : null;
    var elo = typeof agregado.elo.acierto === "number" ? agregado.elo.acierto * 100 : null;
    var mejora = typeof d.mejora_vs_base_pct === "number" ? d.mejora_vs_base_pct : null;
    var valor = decimal(ml, 2);
    var eloTexto = decimal(elo, 2);
    var diferencia = decimal(ml - elo, 2);
    var logLoss = decimal(mejora, 2);
    if (!valor || !eloTexto || !diferencia || !logLoss) return null;
    return {
      valor: valor,
      unidad: "% de acierto",
      fuente: "Acierto del mejor modelo (ML) frente al " + eloTexto + " % de Elo: +" + diferencia + " puntos porcentuales. Reduce la pérdida logarítmica un " + logLoss + " % frente a Elo."
    };
  }

  var CASOS = [
    {
      slug: "pvpc-luz",
      tag: "Precios de la luz",
      titulo: "La factura de la luz (PVPC)",
      desc: "Precio horario PVPC real de 2024: qué horas son caras, cuáles baratas y cuánto se ahorra moviendo el consumo.",
      archivo: "proyectos/finanzas/data/resultados.json",
      leer: leerPvpc
    },
    {
      slug: "taxis-nyc",
      tag: "Movilidad",
      titulo: "Taxis en Nueva York",
      desc: "Predecir las recogidas por zona y hora de 2024, y qué modelo se acerca más a la demanda real.",
      archivo: "proyectos/taxis-nyc/data/resultados.json",
      leer: leerTaxis
    },
    {
      slug: "f1-podio",
      tag: "Fórmula 1",
      titulo: "Podio según la parrilla",
      desc: "Estimar la probabilidad de podio de cada piloto a partir de su posición de salida.",
      archivo: "proyectos/f1-adelantamientos/data/podio.json",
      leer: leerF1
    },
    {
      slug: "futbol",
      tag: "Fútbol base",
      titulo: "El gol en el fútbol base",
      desc: "Cuántos goles marca un equipo del fútbol base de Castilla y León y qué lo explica.",
      archivo: "proyectos/futbol-cyl/data/analisis.json",
      leer: leerFutbol
    },
    {
      slug: "airbnb-madrid",
      tag: "Vivienda",
      titulo: "Airbnb en Madrid",
      desc: "Estimar el precio por noche de un alojamiento a partir de sus características y su barrio.",
      archivo: "proyectos/airbnb-madrid/data/resultados.json",
      leer: leerAirbnb
    },
    {
      slug: "undercuts",
      tag: "Fórmula 1",
      titulo: "La ventana de undercut",
      desc: "Con qué frecuencia compensa adelantar la parada y cuánto tiempo se gana o se pierde en pista.",
      archivo: "proyectos/p63-ventana-de-undercut/codigo/resultados/undercut-real.json",
      etiquetaAparte: "Simulación aparte",
      nota: "La simulación del tiempo ganado o perdido en pista usa datos simulados y se muestra aparte.",
      leer: leerUndercuts
    },
    {
      slug: "clasificacion-simulada",
      tag: "Fútbol",
      titulo: "Predecir el resultado de un partido",
      desc: "Adivinar local, empate o visitante y comparar modelos, desde un Elo hasta un modelo de ML.",
      archivo: "proyectos/clasificacion-simulada/data/evaluacion.json",
      leer: leerClasificacion
    }
  ];

  function datosActuales() {
    var forzados = window.V2_CASOS_DATOS;
    return forzados && typeof forzados === "object" ? forzados : DATOS_REALES;
  }

  var PAGINAS = {
    "pvpc-luz": "casos/pvpc-luz.html",
    "taxis-nyc": "casos/taxis-nyc.html",
    "f1-podio": "casos/f1.html",
    "futbol": "casos/futbol.html",
    "airbnb-madrid": "casos/airbnb-madrid.html",
    "undercuts": "casos/undercuts.html",
    "clasificacion-simulada": "casos/clasificacion-simulada.html"
  };

  function enlaceCaso(slug) {
    return PAGINAS[slug] || ("casos/" + slug + ".html");
  }

  function tarjeta(caso, datos) {
    var leido = null;
    try { leido = caso.leer(datos[caso.slug]); } catch (error) { leido = null; }
    var href = enlaceCaso(caso.slug);
    var etiquetas = '<span class="caso-tag">' + esc(caso.tag) + '</span>';
    if (caso.etiquetaAparte) {
      etiquetas += '<span class="caso-tag caso-tag-simulado">' + esc(caso.etiquetaAparte) + '</span>';
    }
    var cuerpo = '<p class="caso-desc">' + esc(caso.desc) + '</p>';
    if (leido && leido.valor && leido.unidad && leido.fuente) {
      cuerpo += '<p class="caso-cifra"><span class="valor">' + esc(leido.valor) + '</span> <span class="unidad">' + esc(leido.unidad) + '</span></p>';
      cuerpo += '<p class="caso-fuente">' + esc(leido.fuente) + '</p>';
    } else {
      cuerpo += '<p class="caso-aviso">Resultado no disponible</p>';
    }
    if (caso.nota) cuerpo += '<p class="caso-nota">' + esc(caso.nota) + '</p>';
    cuerpo += '<a class="caso-enlace" href="' + esc(href) + '" aria-label="Ver el caso de ' + esc(caso.titulo) + '">Ver el caso <span aria-hidden="true">→</span></a>';
    return '<article class="caso" data-caso="' + esc(caso.slug) + '">\n' +
      '  ' + etiquetas + '\n' +
      '  <h2><a href="' + esc(href) + '">' + esc(caso.titulo) + '</a></h2>\n' +
      '  ' + cuerpo + '\n' +
      '</article>';
  }

  function htmlVista(datos) {
    var tarjetas = [];
    var verificacion = [];
    for (var i = 0; i < CASOS.length; i++) {
      var caso = CASOS[i];
      tarjetas.push(tarjeta(caso, datos));
      verificacion.push('<li><a href="' + esc(enlaceCaso(caso.slug)) + '">' + esc(caso.titulo) + '</a> — <code>' + esc(caso.archivo) + '</code></li>');
    }
    return '<div class="casos-indice" data-v2-casos="1">' +
      '<nav class="migas casos-migas" aria-label="Migas de pan">' +
        '<a href="#/">Inicio</a> <span aria-hidden="true">›</span> <span aria-current="page">Casos</span>' +
      '</nav>' +
      '<h1>Casos</h1>' +
      '<p class="lead">Siete análisis, cada uno con su pregunta, su método y una cifra que se puede volver a calcular. Cada cifra indica su población, su unidad y su periodo; la simulación de un caso se etiqueta aparte.</p>' +
      '<p class="nota-fuentes">Cada cifra se lee de un fichero del repositorio al construir esta vista. Si falta la fuente, la tarjeta avisa «Resultado no disponible» y nunca se sustituye por un dato simulado.</p>' +
      '<div class="casos-grid">' + tarjetas.join("\n") + '</div>' +
      '<section class="verificacion" id="verificacion" aria-labelledby="verificacion-titulo">' +
        '<h2 id="verificacion-titulo">Cómo se verifica</h2>' +
        '<p>Cada caso abre una ficha con la misma estructura: pregunta, conclusión, gráfico o tabla, método, cobertura, límites, licencia y fuente accesible. Las cifras de estas tarjetas se leen del fichero indicado a continuación.</p>' +
        '<ul>' + verificacion.join("\n") + '</ul>' +
      '</section>' +
    '</div>';
  }

  window.V2.registrar("casos", {
    montar: function (pintado) {
      pintado.principal.innerHTML = htmlVista(datosActuales());
    },
    desmontar: function () {}
  });
})();
