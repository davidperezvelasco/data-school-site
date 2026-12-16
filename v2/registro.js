/* Data School v2 - registro de vistas modulares.
   Cada vista nueva vive en su propio fichero (v2/vistas/<nombre>.js) y declara un objeto
   con `montar({ principal, arg, ctx })` y `desmontar()`. Este registro la carga bajo demanda,
   junto con su hoja de estilo, la enchufa en el despachador actual y, si algo falla, lo deja
   anotado y devuelve el control al render antiguo. Con la lista de activas vacia no hace nada:
   el producto se comporta exactamente igual que antes de los cimientos. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.V2) return;

  var CARPETA_MODULOS = "v2/vistas/";
  var CARPETA_CSS = "v2/";

  var REGISTRO = Object.create(null);
  var PEDIDOS = Object.create(null);
  var ERRORES = [];
  var montada = null;
  var turno = 0;
  var ACTIVAS = (window.V2_ACTIVAS = window.V2_ACTIVAS || []);
  /* Nombres cortos de prueba que no coinciden con el fichero del modulo. */
  var ALIAS = { prueba: "_prueba" };

  /* Parametro ?v2=<nombre>: fuerza la delegacion y elige el modulo. Es el gancho de
     pruebas y de desarrollo; nunca se usa para encender una vista en produccion. */
  function forzada() {
    try {
      var valor = new URLSearchParams(window.location.search || "").get("v2");
      return valor && /^[a-z0-9_-]+$/i.test(valor) ? valor : null;
    } catch (error) {
      return null;
    }
  }

  function ruteo() {
    return window.V2_RUTEO && Array.isArray(window.V2_RUTEO.rutas) ? window.V2_RUTEO : null;
  }

  function destinoActual() {
    var mapa = ruteo();
    return mapa ? mapa.resolver(window.location.hash) : null;
  }

  function anotarError(nombre, error) {
    ERRORES.push({ vista: nombre, mensaje: error && error.message ? error.message : String(error) });
    try { console.error("V2 " + nombre + ": " + (error && error.message ? error.message : error)); } catch (e) { /* sin consola */ }
  }

  /* Una vista se delega si su nombre esta en la lista de activas o si ?v2=<nombre>
     fuerza la delegacion; en los dos casos, solo si el hash es una de las diez rutas. */
  function activa(vista) {
    var destino = destinoActual();
    if (!destino || destino.meta.vista !== vista) return false;
    if (forzada()) return true;
    return ACTIVAS.indexOf(destino.meta.v2) >= 0;
  }

  function nombreAMontar() {
    var forzado = forzada();
    if (forzado) return ALIAS[forzado] || forzado;
    var destino = destinoActual();
    return destino ? destino.meta.v2 : null;
  }

  function cargarHoja(ruta) {
    if (!ruta) return Promise.resolve();
    var href = CARPETA_CSS + ruta;
    if (document.querySelector('link[data-v2-hoja="' + href + '"]')) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var hoja = document.createElement("link");
      hoja.rel = "stylesheet";
      hoja.href = href;
      hoja.setAttribute("data-v2-hoja", href);
      hoja.addEventListener("load", function () { resolve(); });
      hoja.addEventListener("error", function () { reject(new Error("No se pudo cargar la hoja " + href)); });
      document.head.appendChild(hoja);
    });
  }

  function cargarModulo(nombre) {
    if (REGISTRO[nombre]) return Promise.resolve(REGISTRO[nombre]);
    if (PEDIDOS[nombre]) return PEDIDOS[nombre];
    PEDIDOS[nombre] = new Promise(function (resolve, reject) {
      var modulo = document.createElement("script");
      modulo.src = CARPETA_MODULOS + nombre + ".js";
      modulo.async = true;
      modulo.setAttribute("data-v2-modulo", nombre);
      modulo.addEventListener("load", function () {
        if (REGISTRO[nombre]) resolve(REGISTRO[nombre]);
        else reject(new Error("El modulo " + nombre + " no se registro al cargarse"));
      });
      modulo.addEventListener("error", function () { reject(new Error("No se pudo cargar " + modulo.src)); });
      document.head.appendChild(modulo);
    });
    /* Si falla, se permite reintentar en la siguiente navegacion. */
    PEDIDOS[nombre].catch(function () { delete PEDIDOS[nombre]; });
    return PEDIDOS[nombre];
  }

  /* Desmonta la vista v2 en curso, si la hay. Es idempotente y nunca relanza el error
     del modulo: uno que falla al desmontarse no puede tumbar el render siguiente. */
  function soltar() {
    turno++;
    if (!montada) return;
    var actual = montada;
    montada = null;
    try {
      if (actual.modulo && typeof actual.modulo.desmontar === "function") actual.modulo.desmontar();
    } catch (error) {
      anotarError(actual.nombre, error);
    }
  }

  function registrar(nombre, modulo) {
    if (typeof nombre !== "string" || !nombre) throw new Error("V2.registrar necesita un nombre");
    if (!modulo || typeof modulo.montar !== "function") throw new Error("El modulo " + nombre + " no tiene montar()");
    REGISTRO[nombre] = modulo;
  }

  /* Pinta la vista delegada. Devuelve una promesa con `true` si el modulo se monto y con
     `false` si no (modulo ausente, hoja que no carga o montar() que lanza): en ese caso
     quien llama sigue con el render antiguo. Nunca rechaza. */
  function pintar(vista, arg, principal, ctx) {
    var destino = destinoActual();
    var nombre = nombreAMontar();
    if (!destino || !nombre || destino.meta.vista !== vista || !principal) return Promise.resolve(false);
    var claveDestino = destino.meta.v2 + "|" + JSON.stringify(destino.params || {});
    soltar();
    var mio = turno;
    function vigente() {
      if (mio !== turno) return false;
      var actual = destinoActual();
      if (!actual || actual.meta.vista !== vista) return false;
      return (actual.meta.v2 + "|" + JSON.stringify(actual.params || {})) === claveDestino;
    }
    return cargarHoja(destino.meta.css)
      .then(function () { if (!vigente()) return null; return cargarModulo(nombre); })
      .then(function (modulo) {
        if (!vigente() || !modulo) return false;
        principal.innerHTML = "";
        try {
          modulo.montar({ principal: principal, arg: arg, ctx: ctx || {} });
        } catch (error) {
          principal.innerHTML = "";
          anotarError(nombre, error);
          return false;
        }
        montada = { nombre: nombre, modulo: modulo };
        return true;
      })
      .catch(function (error) {
        anotarError(nombre, error);
        return false;
      });
  }

  window.V2 = {
    registrar: registrar,
    activa: activa,
    pintar: pintar,
    soltar: soltar,
    desmontar: soltar,
    activas: ACTIVAS,
    /* Sondas de prueba: no cambian el comportamiento, solo dicen que hay montado. */
    enUso: function () { return montada ? montada.nombre : null; },
    cargados: function () { return Object.keys(REGISTRO); },
    errores: function () { return ERRORES.slice(); }
  };
})();
