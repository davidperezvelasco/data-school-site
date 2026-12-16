/* Vista de prueba del registro v2. NO esta activa por defecto: solo se monta con
   ?v2=prueba (o si alguien anade "_prueba" a V2_ACTIVAS). Sirve para comprobar el
   mecanismo: montar, desmontar, carga bajo demanda y caida al render antiguo.
   Con ?v2falla=1 montar() lanza a proposito y el registro devuelve el control al monolito. */
(function () {
  "use strict";
  if (!window.V2) return;

  var marcas = (window.__v2Prueba = window.__v2Prueba || { montajes: 0, desmontajes: 0, args: [] });

  function falla() {
    try { return new URLSearchParams(window.location.search || "").get("v2falla") === "1"; } catch (error) { return false; }
  }

  window.V2.registrar("_prueba", {
    montar: function (pintado) {
      if (falla()) throw new Error("Fallo de prueba pedido con v2falla=1");
      marcas.montajes++;
      marcas.args.push(pintado.arg || null);
      var principal = pintado.principal;
      principal.innerHTML = '<section class="v2-prueba" data-v2-prueba="1">' +
        '<h1 data-v2-prueba-titulo>Vista de prueba v2</h1>' +
        '<p data-v2-prueba-texto>La pinta el registro v2 desde su propio modulo, no el monolito.</p>' +
        '<button type="button" class="boton" data-v2-prueba-accion>Accion de prueba</button>' +
        '</section>';
      var accion = principal.querySelector("[data-v2-prueba-accion]");
      if (accion) {
        accion.addEventListener("click", function () {
          var texto = principal.querySelector("[data-v2-prueba-texto]");
          if (texto) texto.textContent = "La accion de prueba ha respondido.";
        });
      }
    },
    desmontar: function () {
      marcas.desmontajes++;
    }
  });
})();
