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
    { ruta: "/datasets", v2: "datasets", vista: "datasets", css: "vistas/datasets.css", titulo: "Datasets" },
    { ruta: "/progreso", v2: "progreso", vista: "progreso", css: "vistas/progreso.css", titulo: "Progreso" },
    { ruta: "/buscar", v2: "buscar", vista: "buscar", css: "vistas/buscar.css", titulo: "Buscar" }
  ];

  /* Lista de vistas v2 delegadas. Las cinco de la Ola 1 ya estan en produccion local. */
  var ACTIVAS = (window.V2_ACTIVAS = window.V2_ACTIVAS || ["portada", "casos", "proyectos", "proyecto-detalle", "rutas"]);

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
