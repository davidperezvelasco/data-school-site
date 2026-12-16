/* Data School — marco común: tema claro/oscuro que respeta la preferencia del sistema.
   El tema efectivo es la clave «ds-tema» (con try/catch por si el almacenamiento está
   bloqueado) o, si no hay, prefers-color-scheme. El botón alterna y guarda; el icono y
   el nombre accesible reflejan el tema efectivo y color-scheme se aplica a los controles. */
(function () {
  "use strict";

  var CLAVE = "ds-tema";

  function leer() {
    try { return window.localStorage.getItem(CLAVE); }
    catch (e) { return null; }
  }
  function guardar(valor) {
    try { window.localStorage.setItem(CLAVE, valor); }
    catch (e) { /* almacenamiento bloqueado: el tema sigue funcionando en memoria */ }
  }
  function sistemaOscuro() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches); }
    catch (e) { return false; }
  }
  function efectivo() {
    var guardado = leer();
    if (guardado === "oscuro" || guardado === "claro") return guardado;
    return sistemaOscuro() ? "oscuro" : "claro";
  }
  function aplicar(tema) {
    var oscuro = tema === "oscuro";
    var raiz = document.documentElement;
    raiz.setAttribute("data-tema", oscuro ? "oscuro" : "claro");
    raiz.style.colorScheme = oscuro ? "dark" : "light";
    var btn = document.getElementById("boton-tema");
    var texto = document.getElementById("boton-tema-texto");
    if (btn) {
      btn.setAttribute("aria-pressed", oscuro ? "true" : "false");
      btn.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      btn.setAttribute("title", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    }
    if (texto) texto.textContent = oscuro ? "Modo claro" : "Modo oscuro";
  }
  function alternar() {
    var siguiente = efectivo() === "oscuro" ? "claro" : "oscuro";
    guardar(siguiente);
    aplicar(siguiente);
  }

  aplicar(efectivo());

  function conectar() {
    aplicar(efectivo());
    var btn = document.getElementById("boton-tema");
    if (btn && !btn.getAttribute("data-marco-tema")) {
      btn.setAttribute("data-marco-tema", "1");
      btn.addEventListener("click", alternar);
    }
    try {
      var mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
      if (mq) {
        var alCambiar = function () {
          var guardado = leer();
          if (guardado !== "oscuro" && guardado !== "claro") aplicar(efectivo());
        };
        if (mq.addEventListener) mq.addEventListener("change", alCambiar);
        else if (mq.addListener) mq.addListener(alCambiar);
      }
    } catch (e) { /* sin matchMedia */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", conectar);
  else conectar();

  window.MarcoTema = {
    aplicar: function () { aplicar(efectivo()); },
    efectivo: efectivo,
    alternar: alternar
  };
})();
