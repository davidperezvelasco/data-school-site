/* Vista v2: datasets (#/datasets y #/datasets/:id). Catalogo de conjuntos,
   vista previa de 5 filas, diccionario de columnas y consulta SQL en navegador. */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.V2) return;

  var vivo = false;
  var montaje = 0;
  var controlador = null;
  var conjuntosCache = null;
  var raiz = null;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function cargarConjuntos() {
    if (conjuntosCache) return Promise.resolve(conjuntosCache);
    return fetch("datos/datasets.json").then(function (r) {
      if (!r.ok) throw new Error("No se pudo cargar el catalogo");
      return r.json();
    }).then(function (datos) {
      var lista = Array.isArray(datos) ? datos : (datos.conjuntos || []);
      conjuntosCache = lista;
      return lista;
    });
  }

  function parseCsv(texto) {
    var lineas = String(texto || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    var salida = [];
    for (var i = 0; i < lineas.length; i++) {
      var linea = lineas[i];
      if (!linea) continue;
      var campos = [];
      var actual = "";
      var entreComillas = false;
      for (var j = 0; j < linea.length; j++) {
        var ch = linea[j];
        if (entreComillas) {
          if (ch === '"') {
            if (linea[j + 1] === '"') { actual += '"'; j++; }
            else entreComillas = false;
          } else actual += ch;
        } else if (ch === '"') entreComillas = true;
        else if (ch === ",") { campos.push(actual); actual = ""; }
        else actual += ch;
      }
      campos.push(actual);
      salida.push(campos);
    }
    return salida;
  }

  function tablaSqlDe(id) {
    return String(id).replace(/[^A-Za-z0-9_]/g, "_").replace(/^([^A-Za-z_])/, "_$1");
  }

  function etiquetaOrigen(origen) {
    var o = String(origen || "").replace("sintetico", "sintético");
    return o || "—";
  }

  function htmlCatalogo(lista) {
    return '<div class="v2-datasets" data-v2-datasets="1">' +
      '<div class="migas"><a href="#/">Inicio</a> › Datos</div>' +
      "<h1>Datos para practicar</h1>" +
      '<p class="portada-definicion">' + lista.length + ' conjuntos de datos reales o sintéticos declarados, con su diccionario, vista previa y consulta SQL en el navegador.</p>' +
      '<div class="datasets-catalogo">' +
      lista.map(function (c) {
        var nCols = (c.columnas || []).length;
        return '<article class="datasets-tarjeta">' +
          '<p class="datasets-tarjeta-meta">' + esc(c.id) + "</p>" +
          '<h2><a href="#/datasets/' + encodeURIComponent(c.id) + '">' + esc(c.titulo) + "</a></h2>" +
          '<p>' + esc(c.descripcion || "") + "</p>" +
          '<p class="datasets-tarjeta-pie">' + esc(c.filas) + " filas, " + nCols + " columnas, " + esc(etiquetaOrigen(c.origen)) + ", licencia " + esc(c.licencia || "—") + "</p>" +
          '<p class="acciones-fila"><a class="boton" href="#/datasets/' + encodeURIComponent(c.id) + '">Ver datos y consultar</a></p>' +
        "</article>";
      }).join("") +
      "</div></div>";
  }

  function proyectosCon(id) {
    try {
      var lista = window.Proyectos && Array.isArray(window.Proyectos.PROYECTOS) ? window.Proyectos.PROYECTOS : [];
      return lista.filter(function (p) {
        var s = JSON.stringify({ f: p.ficheros, d: p.datasets, datos: p.datos });
        return s.indexOf(id) >= 0;
      });
    } catch (e) { return []; }
  }

  function htmlPreview(c, csvTexto) {
    var filas = parseCsv(csvTexto);
    var cabecera = filas.length ? filas[0] : (c.columnas || []).map(function (col) { return col.nombre; });
    var datos = filas.slice(1, 6);
    return '<div class="tabla"><table class="datasets-vista-previa"><caption>Primeras 5 filas de ' + esc(c.titulo) + '</caption>' +
      "<thead><tr>" + cabecera.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead>" +
      "<tbody>" + datos.map(function (f) {
        return "<tr>" + cabecera.map(function (_, i) {
          var v = f[i] == null ? "" : String(f[i]);
          return "<td>" + esc(v.length > 48 ? v.slice(0, 48) + "…" : v) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="nota-pie">5 filas de ' + esc(c.filas) + "; el fichero completo se descarga arriba.</p>";
  }

  function htmlDetalle(c, csvTexto, errorCsv) {
    var cols = (c.columnas || []).map(function (col) {
      return "<tr><td><code>" + esc(col.nombre) + "</code></td><td>" + esc(col.tipo || "") + "</td><td>" + esc(col.unidad || "—") + "</td></tr>";
    }).join("");
    var vista = csvTexto == null
      ? '<p role="alert">No se pudo cargar la vista previa del CSV; el diccionario y la descarga siguen disponibles.</p><p><button type="button" class="boton" id="datasets-reintentar-csv">Reintentar vista previa</button></p>'
      : htmlPreview(c, csvTexto);
    var tablaSql = tablaSqlDe(c.id);
    var sqlDataset = "SELECT * FROM " + tablaSql + " LIMIT 10;";
    var usados = proyectosCon(c.id);
    return '<div class="v2-datasets" data-v2-datasets="1">' +
      '<div class="migas"><a href="#/">Inicio</a> › <a href="#/datasets">Datos</a> › ' + esc(c.id) + "</div>" +
      "<h1>" + esc(c.titulo) + "</h1>" +
      '<p class="portada-definicion">' + esc(c.descripcion || "") + "</p>" +
      '<p class="nota-pie">' + esc(c.filas) + " filas, " + (c.columnas || []).length + " columnas, origen " + esc(etiquetaOrigen(c.origen)) + ", licencia " + esc(c.licencia || "—") + "</p>" +
      '<p class="acciones-fila"><a class="boton primario" href="' + esc(c.fichero) + '" download>Descargar CSV</a> <a class="boton" href="#/datasets">Volver al catálogo</a></p>' +
      '<section><h2>Columnas</h2><div class="tabla"><table class="datasets-diccionario">' +
        "<thead><tr><th>columna</th><th>tipo</th><th>unidad</th></tr></thead><tbody>" + (cols || '<tr><td colspan="3">Sin columnas declaradas.</td></tr>') + "</tbody></table></div></section>" +
      '<section><h2>Vista previa</h2><div id="datasets-vista-previa">' + vista + "</div></section>" +
      '<section><h2>Consultar en SQL</h2>' +
        '<p class="nota-pie">La tabla se carga desde este CSV en tu navegador. El motor se descarga solo al pulsar «Ejecutar».</p>' +
        '<div data-bloque-sql data-id="sql-dataset-' + esc(c.id) + '" data-dataset="' + esc(c.id) + '" data-tabla="' + esc(tablaSql) + '" data-url="' + esc(c.fichero) + '" data-etiqueta="Consulta sobre ' + esc(tablaSql) + '" data-sql="' + esc(sqlDataset) + '"></div>' +
      "</section>" +
      '<section><h2>Con qué se practica</h2>' +
        (usados.length
          ? '<ul class="lista-enlaces">' + usados.map(function (p) {
              return '<li><a href="#/proyectos/' + encodeURIComponent(p.id) + '">' + esc(p.tituloCorto || p.titulo) + "</a> <span class=\"nota-pie\">" + esc(p.nivel || "") + "</span></li>";
            }).join("") + "</ul>"
          : '<p class="nota-pie">Todavía no hay proyectos enlazados a este conjunto.</p>') +
      "</section>" +
      '<section><h2>Procedencia</h2>' +
        '<p class="nota-pie">Generado por <code>datos/generar-datasets.mjs</code>, con semilla fija. Licencia ' + esc(c.licencia || "—") + ", origen " + esc(etiquetaOrigen(c.origen)) + ".</p>" +
        '<p class="nota-pie">Huella SHA-256: <code>' + esc(c.checksum || "—") + "</code></p>" +
      "</section></div>";
  }

  function montar(pintado) {
    var principal = pintado && pintado.principal;
    var arg = pintado && pintado.arg ? String(pintado.arg) : "";
    if (!principal) return;
    var mio = ++montaje;
    vivo = true;
    raiz = null;
    if (controlador) { try { controlador.abort(); } catch (e) { /* nada */ } controlador = null; }
    function vigente() { return vivo && mio === montaje && principal.isConnected; }
    principal.innerHTML = '<div class="v2-datasets"><p class="nota-pie">Cargando datos…</p></div>';
    cargarConjuntos().then(function (lista) {
      if (!vigente()) return;
      if (!arg) {
        principal.innerHTML = htmlCatalogo(lista);
        raiz = principal.querySelector(".v2-datasets");
        return;
      }
      var c = lista.filter(function (x) { return x.id === arg; })[0];
      if (!c) {
        principal.innerHTML = '<div class="v2-datasets"><div class="migas"><a href="#/">Inicio</a> › <a href="#/datasets">Datos</a></div><div class="estado-error" role="alert"><h1>No existe el conjunto «' + esc(arg) + '»</h1><p>No hay ningún dataset con ese identificador.</p><p><a class="boton" href="#/datasets">Volver al catálogo</a></p></div></div>';
        return;
      }
      var pintar = function (texto) {
        if (!vigente()) return;
        principal.innerHTML = htmlDetalle(c, texto);
        raiz = principal.querySelector(".v2-datasets");
        var reintentar = principal.querySelector("#datasets-reintentar-csv");
        if (reintentar) reintentar.addEventListener("click", function () { cargarCsv(c, principal, mio, true); });
        if (window.DataSchoolUI && typeof window.DataSchoolUI.cargarBloqueSql === "function") {
          window.DataSchoolUI.cargarBloqueSql(principal);
        }
      };
      cargarCsv(c, principal, mio, false, pintar);
    }).catch(function () {
      if (!vigente()) return;
      principal.innerHTML = '<div class="v2-datasets"><p role="alert">No se pudieron cargar los datos. Comprueba la conexión e inténtalo de nuevo.</p><p><a class="boton" href="#/datasets">Volver al catálogo</a></p></div>';
    });
  }

  function cargarCsv(c, principal, mio, soloVista, pintarDetalle) {
    if (controlador) { try { controlador.abort(); } catch (e) { /* nada */ } }
    var ctrl = new AbortController();
    controlador = ctrl;
    fetch(c.fichero, { signal: ctrl.signal }).then(function (r) {
      if (!r.ok) throw new Error("No se pudo leer el CSV");
      return r.text();
    }).then(function (texto) {
      if (!vivo || mio !== montaje || !principal.isConnected || ctrl.signal.aborted) return;
      if (soloVista) {
        var cont = principal.querySelector("#datasets-vista-previa");
        if (cont) cont.innerHTML = htmlPreview(c, texto);
        var boton = principal.querySelector("#datasets-reintentar-csv");
        if (boton) boton.remove();
        return;
      }
      if (pintarDetalle) pintarDetalle(texto);
    }).catch(function (error) {
      if (error && error.name === "AbortError") return;
      if (!vivo || mio !== montaje || !principal.isConnected) return;
      if (soloVista) {
        var cont = principal.querySelector("#datasets-vista-previa");
        if (cont) cont.innerHTML = '<p role="alert">No se pudo cargar la vista previa del CSV; el diccionario y la descarga siguen disponibles.</p><p><button type="button" class="boton" id="datasets-reintentar-csv">Reintentar vista previa</button></p>';
        var boton = principal.querySelector("#datasets-reintentar-csv");
        if (boton) boton.addEventListener("click", function () { cargarCsv(c, principal, mio, true); });
        return;
      }
      var fallo = function () {
        if (!vigenteDetalle(principal)) return;
        principal.innerHTML = htmlDetalle(c, null, true);
        raiz = principal.querySelector(".v2-datasets");
        var reintentar = principal.querySelector("#datasets-reintentar-csv");
        if (reintentar) reintentar.addEventListener("click", function () { cargarCsv(c, principal, mio, false, function (texto) { if (vivo && mio === montaje && principal.isConnected) { principal.innerHTML = htmlDetalle(c, texto); raiz = principal.querySelector(".v2-datasets"); if (window.DataSchoolUI && window.DataSchoolUI.cargarBloqueSql) window.DataSchoolUI.cargarBloqueSql(principal); } }); });
        if (window.DataSchoolUI && typeof window.DataSchoolUI.cargarBloqueSql === "function") window.DataSchoolUI.cargarBloqueSql(principal);
      };
      fallo();
    });
  }

  function vigenteDetalle(principal) { return vivo && principal && principal.isConnected; }

  function desmontar() {
    vivo = false;
    montaje++;
    if (controlador) { try { controlador.abort(); } catch (e) { /* nada */ } controlador = null; }
    raiz = null;
  }

  window.V2.registrar("datasets", { montar: montar, desmontar: desmontar });
})();
