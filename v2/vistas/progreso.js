/* Vista v2: progreso (#/progreso). Avance real por tronco y salida, con
   exportacion e importacion del perfil local. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var vivo = false;
  var raiz = null;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function perfil() {
    try { return localStorage.getItem("aprender.perfil") || ""; } catch (e) { return ""; }
  }

  function clave(base) {
    var p = perfil();
    return base + (p ? "." + p : "");
  }

  function leer(base, fallback) {
    try {
      var raw = localStorage.getItem(clave(base));
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function rutasDatos() {
    return window.V2_RUTAS || { TRONCO_IDS: [], ORDEN: [], SALIDAS: {} };
  }

  function conceptos() {
    return (window.PORTAL && window.PORTAL.conceptos) ? window.PORTAL.conceptos : {};
  }

  function resumen(ids, progreso) {
    var cs = conceptos();
    var validos = ids.filter(function (id) { return !!cs[id]; });
    var vistos = 0;
    var dominados = 0;
    validos.forEach(function (id) {
      var r = progreso[id];
      if (!r || typeof r !== "object") return;
      if (r.visto || r.dominado) vistos++;
      if (r.dominado) dominados++;
    });
    var total = validos.length;
    return {
      total: total,
      vistos: vistos,
      dominados: dominados,
      pct: total ? Math.round((vistos / total) * 100) : 0
    };
  }

  function htmlTarjeta(nombre, descripcion, ids, progreso) {
    var r = resumen(ids, progreso);
    return '<article class="progreso-avance">' +
      "<h2>" + esc(nombre) + "</h2>" +
      (descripcion ? '<p class="nota-pie">' + esc(descripcion) + "</p>" : "") +
      '<p class="progreso-cifra"><strong>' + r.vistos + "</strong> / " + r.total + " vistos, <strong>" + r.dominados + "</strong> dominados</p>" +
      '<div class="progreso-barra" role="progressbar" aria-label="' + esc(nombre) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + r.pct + '"><span style="width:' + r.pct + '%"></span></div>' +
      '<p class="nota-pie">' + r.pct + "% completado</p>" +
    "</article>";
  }

  function htmlVista() {
    var R = rutasDatos();
    var progreso = leer("aprender.v1.progreso", {});
    var intentos = leer("aprender.v1.intentos", {});
    var ultimo = null;
    try { ultimo = localStorage.getItem(clave("aprender.v1.ultimo")); } catch (e) { ultimo = null; }
    var cs = conceptos();
    var todos = Object.keys(cs);
    var global = resumen(todos, progreso);
    var nIntentos = 0;
    var aciertos = 0;
    Object.keys(intentos).forEach(function (k) {
      var lista = intentos[k];
      if (!Array.isArray(lista)) return;
      nIntentos += lista.length;
      aciertos += lista.filter(function (i) { return i && i.correcta; }).length;
    });
    var salidas = (R.ORDEN || []).map(function (slug) {
      var s = R.SALIDAS[slug] || {};
      return htmlTarjeta(s.nombre || slug, s.rol || "", s.ids || [], progreso);
    }).join("");
    var perfilNombre = perfil() || "local";
    return '<div class="v2-progreso" data-v2-progreso="1">' +
      '<div class="migas"><a href="#/">Inicio</a> › Progreso</div>' +
      "<h1>Tu progreso</h1>" +
      '<p class="portada-definicion">Perfil local <strong>' + esc(perfilNombre) + "</strong>. Todo se guarda en este navegador; nada se envía a ningún servidor.</p>" +
      '<section class="progreso-resumen">' +
        '<h2>En conjunto</h2>' +
        '<p class="progreso-cifra"><strong>' + global.vistos + "</strong> / " + global.total + " conceptos vistos, <strong>" + global.dominados + "</strong> dominados</p>" +
        '<div class="progreso-barra" role="progressbar" aria-label="Progreso total" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + global.pct + '"><span style="width:' + global.pct + '%"></span></div>' +
        '<p class="nota-pie">' + nIntentos + " respuestas de quiz registradas" + (nIntentos ? ", " + Math.round((aciertos / nIntentos) * 100) + "% correctas" : "") + "</p>" +
        (ultimo && cs[ultimo] ? '<p class="nota-pie">Última ficha abierta: <a href="#/c/' + encodeURIComponent(ultimo) + '">' + esc(cs[ultimo].t) + "</a></p>" : "") +
        '<p class="acciones-fila"><a class="boton" href="#/repaso">Repasar preguntas</a></p>' +
      "</section>" +
      '<section><h2>Tronco común</h2><div class="progreso-rejilla">' + htmlTarjeta("Tronco común", "La base compartida por las cuatro salidas.", R.TRONCO_IDS || [], progreso) + "</div></section>" +
      '<section><h2>Por salida</h2><div class="progreso-rejilla">' + salidas + "</div></section>" +
      '<section class="progreso-acciones">' +
        "<h2>Exportar e importar</h2>" +
        '<p class="nota-pie">Descarga tus datos locales en un JSON o recupera una copia anterior. Solo se importan claves de progreso de Data School.</p>' +
        '<p class="acciones-fila">' +
          '<button type="button" class="boton primario" id="progreso-exportar">Exportar mis datos</button>' +
          '<label class="boton" for="progreso-importar-archivo">Importar copia</label>' +
          '<input id="progreso-importar-archivo" type="file" accept="application/json,.json" class="visualmente-oculto">' +
        "</p>" +
        '<p id="progreso-estado" role="status" class="nota-pie"></p>' +
      "</section>" +
    "</div>";
  }

  function exportar() {
    var datos = { version: 1, exportado: new Date().toISOString(), perfil: perfil(), claves: {} };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k === "aprender.perfil" || k.indexOf("aprender.v1.") === 0)) datos.claves[k] = localStorage.getItem(k);
      }
      var blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "data-school-progreso.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      return { ok: true, mensaje: "Copia exportada: data-school-progreso.json" };
    } catch (e) {
      return { ok: false, mensaje: "No se pudo exportar la copia en este navegador." };
    }
  }

  function importarTexto(texto) {
    var datos;
    try { datos = JSON.parse(texto); }
    catch (e) { return { ok: false, mensaje: "El archivo no es un JSON válido." }; }
    if (!datos || typeof datos !== "object" || !datos.claves || typeof datos.claves !== "object") {
      return { ok: false, mensaje: "El archivo no tiene el formato de copia de Data School." };
    }
    var escritas = 0;
    try {
      Object.keys(datos.claves).forEach(function (k) {
        if (k !== "aprender.perfil" && k.indexOf("aprender.v1.") !== 0) return;
        if (typeof datos.claves[k] !== "string") return;
        localStorage.setItem(k, datos.claves[k]);
        escritas++;
      });
    } catch (e) {
      return { ok: false, mensaje: "No se pudo guardar la copia en este navegador." };
    }
    return { ok: true, mensaje: "Copia importada: " + escritas + " claves restauradas." };
  }

  function conectar(principal) {
    raiz = principal.querySelector(".v2-progreso");
    if (!raiz) return;
    var estado = raiz.querySelector("#progreso-estado");
    var boton = raiz.querySelector("#progreso-exportar");
    if (boton) boton.addEventListener("click", function () {
      var r = exportar();
      if (estado) estado.textContent = r.mensaje;
    });
    var archivo = raiz.querySelector("#progreso-importar-archivo");
    if (archivo) archivo.addEventListener("change", function () {
      var f = archivo.files && archivo.files[0];
      if (!f) return;
      var lector = new FileReader();
      lector.onload = function () {
        var r = importarTexto(String(lector.result || ""));
        if (estado) estado.textContent = r.mensaje;
        if (r.ok) {
          var principalNuevo = raiz.parentNode;
          if (principalNuevo) {
            principalNuevo.innerHTML = htmlVista();
            conectar(principalNuevo);
            var estadoNuevo = principalNuevo.querySelector("#progreso-estado");
            if (estadoNuevo) estadoNuevo.textContent = r.mensaje;
          }
        }
      };
      lector.onerror = function () { if (estado) estado.textContent = "No se pudo leer el archivo."; };
      lector.readAsText(f);
    });
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    if (!principal) return;
    vivo = true;
    principal.innerHTML = htmlVista();
    raiz = principal.querySelector(".v2-progreso");
    conectar(principal);
  }

  function desmontar() { vivo = false; raiz = null; }

  window.V2.registrar("progreso", { montar: montar, desmontar: desmontar });
})();
