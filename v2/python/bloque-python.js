/* Bloque Python reutilizable de Data School v2.
   Pinta un editor y un botón «Ejecutar»; Pyodide NO se descarga hasta que se
   pulsa «Ejecutar». El intérprete se carga en un Worker para no congelar la
   página y se corta si tarda demasiado. API: window.BloquePython.mejorar(),
   window.BloquePython.limpiar(raiz). */
(function (global) {
  "use strict";
  if (!global || global.BloquePython) return;

  var scriptActual = "";
  try {
    if (typeof document !== "undefined" && document.currentScript && document.currentScript.src) scriptActual = document.currentScript.src;
  } catch (error) { /* sin document */ }
  var base = scriptActual ? new URL(".", scriptActual).href : new URL("v2/python/", document.baseURI).href;
  var WORKER_URL = new URL("python-worker.js", base).href;
  var contador = 0;
  var TIMEOUT_MS = 45000;

  function crearBoton(texto, clase) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = clase;
    b.textContent = texto;
    return b;
  }

  function montarEditor(codigo, botonAbrir) {
    var panel = document.createElement("div");
    panel.className = "bloque-python";
    panel.setAttribute("data-bloque-python-montado", "1");
    var aviso = document.createElement("p");
    aviso.className = "nota-pie bloque-python-aviso";
    aviso.textContent = "Python se ejecuta en tu navegador con Pyodide. El intérprete se descarga solo al pulsar «Ejecutar» y necesita conexión.";
    panel.appendChild(aviso);

    var etiqueta = document.createElement("label");
    etiqueta.className = "bloque-python-etiqueta";
    etiqueta.textContent = "Código Python";
    var idEditor = "bloque-python-" + (++contador);
    etiqueta.htmlFor = idEditor;
    var editor = document.createElement("textarea");
    editor.id = idEditor;
    editor.className = "bloque-python-editor";
    editor.rows = 10;
    editor.spellcheck = false;
    editor.value = codigo;
    panel.appendChild(etiqueta);
    panel.appendChild(editor);

    var acciones = document.createElement("p");
    acciones.className = "acciones-fila bloque-python-acciones";
    var ejecutar = crearBoton("Ejecutar", "boton primario bloque-python-ejecutar");
    var cerrar = crearBoton("Cerrar", "boton bloque-python-cerrar");
    acciones.appendChild(ejecutar);
    acciones.appendChild(cerrar);
    panel.appendChild(acciones);

    var estado = document.createElement("p");
    estado.className = "bloque-python-estado";
    estado.setAttribute("role", "status");
    estado.setAttribute("aria-live", "polite");
    panel.appendChild(estado);

    var salida = document.createElement("pre");
    salida.className = "bloque-python-salida";
    salida.hidden = true;
    panel.appendChild(salida);

    var worker = null;
    var pendiente = null;
    var temporizador = null;
    var siguienteId = 0;
    var limpiado = false;

    function cerrarWorker() {
      if (temporizador) { clearTimeout(temporizador); temporizador = null; }
      pendiente = null;
      if (worker) {
        try { worker.terminate(); } catch (error) { /* ya terminado */ }
      }
      worker = null;
    }

    function terminar(texto, ok) {
      if (temporizador) { clearTimeout(temporizador); temporizador = null; }
      pendiente = null;
      if (!limpiado) ejecutar.disabled = false;
      estado.textContent = ok ? "Listo" : texto;
      salida.hidden = false;
      salida.textContent = ok ? (texto || "(sin salida)") : texto;
    }

    function resetear(mensaje) {
      cerrarWorker();
      ejecutar.disabled = false;
      estado.textContent = mensaje || "";
      salida.hidden = true;
      salida.textContent = "";
    }

    function cerrarPanel() {
      resetear("");
      panel.hidden = true;
      if (botonAbrir) botonAbrir.setAttribute("aria-expanded", "false");
      if (botonAbrir && botonAbrir.isConnected) {
        try { botonAbrir.focus(); } catch (error) { /* sin foco */ }
      }
    }

    function limpiar() {
      limpiado = true;
      cerrarWorker();
    }

    function asegurarWorker() {
      if (worker) return worker;
      worker = new Worker(WORKER_URL);
      worker.onmessage = function (ev) {
        var data = ev.data || {};
        if (!pendiente || data.id !== pendiente) return;
        if (data.ok) terminar(data.salida, true);
        else terminar(data.salida || "Error al ejecutar el código.", false);
      };
      worker.onerror = function () {
        if (!pendiente) return;
        cerrarWorker();
        terminar("No se pudo cargar Pyodide. Comprueba la conexión e inténtalo de nuevo.", false);
      };
      return worker;
    }

    ejecutar.addEventListener("click", function () {
      if (pendiente) return;
      ejecutar.disabled = true;
      estado.textContent = "Descargando el intérprete y ejecutando…";
      salida.hidden = true;
      var id = ++siguienteId;
      pendiente = id;
      var w;
      try {
        w = asegurarWorker();
      } catch (error) {
        terminar("No se pudo iniciar el intérprete de Python en este navegador.", false);
        return;
      }
      temporizador = setTimeout(function () {
        if (!pendiente) return;
        cerrarWorker();
        terminar("La ejecución superó el tiempo máximo y se ha detenido.", false);
      }, TIMEOUT_MS);
      try {
        w.postMessage({ id: id, code: editor.value || "" });
      } catch (error) {
        cerrarWorker();
        terminar("No se pudo iniciar el intérprete de Python en este navegador.", false);
      }
    });

    cerrar.addEventListener("click", cerrarPanel);

    panel.__bloquePythonLimpiar = limpiar;
    panel.__bloquePythonCerrar = cerrarPanel;
    return panel;
  }

  function mejorar(raiz) {
    raiz = raiz || document;
    if (!raiz || !raiz.querySelectorAll) return;
    Array.prototype.forEach.call(raiz.querySelectorAll(".codigo"), function (caja) {
      if (caja.getAttribute("data-bloque-python-mejorado") === "1") return;
      var codigo = caja.querySelector("code.lenguaje-python");
      if (!codigo) return;
      caja.setAttribute("data-bloque-python-mejorado", "1");
      var acciones = document.createElement("div");
      acciones.className = "bloque-python-invocar";
      var abrir = crearBoton("Ejecutar en navegador", "boton bloque-python-abrir");
      abrir.setAttribute("aria-expanded", "false");
      acciones.appendChild(abrir);
      var panel = null;
      abrir.addEventListener("click", function () {
        if (!panel) {
          panel = montarEditor(codigo.textContent || codigo.innerText || "", abrir);
          panel.hidden = true;
          acciones.parentNode.insertBefore(panel, acciones.nextSibling);
        }
        if (panel.hidden) {
          panel.hidden = false;
          abrir.setAttribute("aria-expanded", "true");
          var editor = panel.querySelector("textarea");
          if (editor) editor.focus();
        } else {
          panel.__bloquePythonCerrar();
          abrir.setAttribute("aria-expanded", "false");
        }
      });
      if (caja.parentNode) caja.parentNode.insertBefore(acciones, caja.nextSibling);
    });
  }

  function limpiar(raiz) {
    raiz = raiz || document;
    if (!raiz || !raiz.querySelectorAll) return;
    Array.prototype.forEach.call(raiz.querySelectorAll("[data-bloque-python-montado]"), function (panel) {
      if (typeof panel.__bloquePythonLimpiar === "function") {
        try { panel.__bloquePythonLimpiar(); } catch (error) { /* sin worker */ }
      }
    });
  }

  global.BloquePython = { mejorar: mejorar, limpiar: limpiar };
})(typeof window !== "undefined" ? window : globalThis);
