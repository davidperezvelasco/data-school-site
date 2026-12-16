/* Data School v2 - mapa de las rutas nuevas a las vistas que ya usa rutaActual().
   Fuente: ESPECIFICACION-v2.md (ap. 4) y los contratos congelados de v2-cimientos/.
   Este fichero no implementa nada: solo dice, para cada ruta nueva, que nombre de
   vista tiene hoy el despachador del monolito y que hoja de estilo le corresponde.
   La lista `ACTIVAS` decide que vistas se delegan al registro v2; vacia, el producto
   se comporta exactamente igual que antes de los cimientos. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.V2_RUTEO) return;

  var RUTAS = [
    { ruta: "/", v2: "portada", vista: "inicio", css: "vistas/portada.css", titulo: "Data School" },
    { ruta: "/temario", v2: "temario", vista: "temario", css: "vistas/temario.css", titulo: "Temario" },
    { ruta: "/c/:id", v2: "leccion", vista: "concepto", css: "vistas/leccion.css", titulo: "Leccion" },
    { ruta: "/proyectos", v2: "proyectos", vista: "proyectos", css: "vistas/proyectos.css", titulo: "Proyectos" },
    { ruta: "/proyectos/:id", v2: "proyecto-detalle", vista: "proyectos", css: "vistas/proyecto-detalle.css", titulo: "Proyecto" },
    { ruta: "/rutas", v2: "rutas", vista: "rutas", css: "vistas/rutas.css", titulo: "Rutas" },
    { ruta: "/casos", v2: "casos", vista: "no-encontrada", css: "vistas/casos.css", titulo: "Casos" },
    { ruta: "/datasets", v2: "datasets", vista: "datasets", css: "vistas/datasets.css", titulo: "Datos para practicar" },
    { ruta: "/datasets/:id", v2: "datasets", vista: "datasets", css: "vistas/datasets.css", titulo: "Datos para practicar" },
    { ruta: "/progreso", v2: "progreso", vista: "progreso", css: "vistas/progreso.css", titulo: "Progreso" },
    { ruta: "/buscar", v2: "buscar", vista: "buscar", css: "vistas/buscar.css", titulo: "Buscar" }
  ];

  /* Lista de vistas v2 delegadas: las cinco de la Ola 1 y las cinco de la Ola 2. */
  var ACTIVAS = (window.V2_ACTIVAS = window.V2_ACTIVAS || ["portada", "temario", "leccion", "proyectos", "proyecto-detalle", "rutas", "casos", "datasets", "progreso", "buscar"]);

  /* Hash normalizado: sin '#', sin consulta y sin barra final. */
  function rutaDeHash(hash) {
    var ruta = String(hash || "").replace(/^#/, "") || "/";
    ruta = ruta.split("?")[0];
    if (ruta.length > 1 && ruta.charAt(ruta.length - 1) === "/") ruta = ruta.slice(0, -1);
    return ruta;
  }

  /* Ruta nueva que corresponde al hash actual, con sus parametros. Null si no es una
     de las diez: entonces el monolito sigue mandando y no se toca nada. */
  function resolver(hash) {
    var ruta = rutaDeHash(hash);
    var partes = ruta.split("/").filter(Boolean);
    for (var i = 0; i < RUTAS.length; i++) {
      var candidata = RUTAS[i];
      if (candidata.ruta === ruta) return { meta: candidata, params: {} };
      if (candidata.ruta.indexOf(":") < 0) continue;
      var trozos = candidata.ruta.split("/").filter(Boolean);
      if (trozos.length !== partes.length) continue;
      var params = {}, encaja = true;
      for (var j = 0; j < trozos.length; j++) {
        if (trozos[j].charAt(0) === ":") params[trozos[j].slice(1)] = decodeURIComponent(partes[j]);
        else if (trozos[j] !== partes[j]) { encaja = false; break; }
      }
      if (encaja) return { meta: candidata, params: params };
    }
    return null;
  }

  function porVista(vista) {
    var encontradas = [];
    for (var i = 0; i < RUTAS.length; i++) if (RUTAS[i].vista === vista) encontradas.push(RUTAS[i]);
    return encontradas;
  }

  window.V2_RUTEO = {
    rutas: RUTAS,
    activas: ACTIVAS,
    rutaDeHash: rutaDeHash,
    resolver: resolver,
    porVista: porVista
  };
})();

(function () {
  "use strict";
  if (typeof window === "undefined" || window.V2_RUTAS) return;
  window.V2_RUTAS = {
    TRONCO_IDS: [
      "como-estudiar", "entorno-python", "tipos-y-estructuras-python", "ficheros-y-encoding",
      "numpy-fundamentos", "pandas-fundamentos", "notacion-matematica", "probabilidad-axiomas",
      "medidas-de-centralidad", "medidas-de-dispersion", "sql-select-y-filtros", "sql-joins",
      "sql-agregaciones-y-group-by", "train-val-test"
    ],
    ORDEN: ["analista-de-datos", "ingenieria-de-datos", "ciencia-de-datos", "ingenieria-de-ia"],
    SALIDAS: {
      "analista-de-datos": { nombre: "Analista de datos", rol: "analista-de-datos", cierre: "P66", ids: ["sql-subconsultas-y-cte", "pandas-agrupaciones-y-joins", "calidad-de-datos", "storytelling-con-datos", "visualizacion-honesta", "escribir-un-informe"] },
      "ingenieria-de-datos": { nombre: "Ingenier\u00eda de datos", rol: "ingeniero-de-datos", cierre: "P47", ids: ["calidad-de-datos", "sql-modelado-y-normalizacion", "oltp-vs-olap", "modelado-dimensional", "etl-vs-elt", "contratos-de-datos", "orquestacion-y-dag", "apis-y-peticiones-http", "idempotencia-y-reintentos"] },
      "ciencia-de-datos": { nombre: "Ciencia de datos", rol: "cientifico-de-datos", cierre: "P37", ids: ["probabilidad-condicional", "missing-data", "imputacion-de-datos", "covarianza-y-correlacion", "regresion-lineal", "matriz-de-confusion", "metricas-de-clasificacion", "validacion-cruzada", "fuga-de-datos", "pipelines-de-ml"] },
      "ingenieria-de-ia": { nombre: "Ingenier\u00eda de IA", rol: "ingeniero-de-ia", cierre: "P45", ids: ["embeddings", "tokenizacion", "como-funciona-un-llm", "prompting", "ventanas-de-contexto", "structured-output", "rag-arquitectura", "alucinaciones-y-limites"] }
    }
  };
})();
