/* Worker de Python para Data School v2. Carga Pyodide desde CDN solo cuando
   recibe el primer mensaje (al pulsar «Ejecutar»). */
var pyodide = null;
var INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
var MENSAJE_CARGA = "No se pudo cargar Pyodide. Comprueba la conexión e inténtalo de nuevo.";

self.onmessage = async function (ev) {
  var data = ev.data || {};
  try {
    if (!pyodide) {
      try {
        importScripts(INDEX_URL + "pyodide.js");
        pyodide = await loadPyodide({ indexURL: INDEX_URL });
      } catch (error) {
        self.postMessage({ id: data.id, ok: false, salida: MENSAJE_CARGA });
        return;
      }
    }
    var salida = "";
    pyodide.setStdout({ batched: function (linea) { salida += linea + "\n"; } });
    pyodide.setStderr({ batched: function (linea) { salida += linea + "\n"; } });
    try { await pyodide.loadPackagesFromImports(data.code || ""); } catch (error) { /* los paquetes opcionales se avisan al ejecutar */ }
    var resultado = await pyodide.runPythonAsync(data.code || "");
    if (resultado !== undefined && resultado !== null) salida += String(resultado);
    self.postMessage({ id: data.id, ok: true, salida: salida });
  } catch (error) {
    self.postMessage({ id: data.id, ok: false, salida: String(error && error.message ? error.message : error) });
  }
};
