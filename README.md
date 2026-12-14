<div align="center">

# Data School — sitio publicado

**El portal de datos e IA de Data School, publicado como sitio estático en GitHub Pages.**

<img src="docs/capturas/portada.png" alt="Portada del portal Data School con el temario por fases" width="820" />

</div>

## Qué es

Este repositorio es la **publicación generada** del portal de Data School: un temario abierto de
datos e IA en castellano con **459 fichas y su código ejecutado**, organizado en **13 fases**, más
proyectos y datasets descargables. Lo que ves aquí son **ficheros estáticos ya generados**; no es el
sitio donde se escribe ni se edita el contenido.

**No es una demo con backend.** No hay servidor, ni API, ni base de datos detrás: es una carpeta de
HTML, CSS, JS y datos que GitHub Pages sirve tal cual.

## De dónde sale

El contenido vive en el repositorio de trabajo **[`data-school`](https://github.com/davidperezvelasco/data-school)**,
que es la «casa del contenido»: el catálogo de conceptos, fuentes, datasets y proyectos. El producto
que lo publica se llama **Muestra**, y es el que genera estos ficheros estáticos a partir de ese
catálogo.

La fuente de verdad es `data-school`; **este repo es solo la salida**.

## Cómo se actualiza

El sitio se **regenera desde `data-school`** y se vuelca aquí. Por eso **no debes editar estos
ficheros a mano**: cualquier cambio directo se perdería en la siguiente generación. Si hay que
corregir contenido, se corrige en `data-school` y se vuelve a publicar.

## Estructura

| Pieza | Qué es |
|---|---|
| `index.html` | La portada del portal |
| `todo.html` | El temario completo en una sola página (pesado a propósito) |
| `assets/`, `figuras/`, `casos/`, `datos/`, `descargas/`, `paquetes/` | Estilos, figuras, casos, datos y material descargable |
| `arbol-servicio.js`, `manifest.webmanifest` | Service worker y manifiesto de la PWA |
| `og/` | Tarjetas para compartir en redes |

## Estado y límites

- **Sitio estático y sin rastro de terceros**: carga solo recursos propios y declara una CSP estricta
  (`script-src 'self'`, sin scripts en línea).
- **No hay autenticación ni datos de usuario** en este sitio: el progreso de estudio y los apuntes
  son locales o viven en el repo fuente.
- El contenido (cifras, enlaces, verificaciones) se audita en `data-school`, no aquí.

## Licencia

Este repositorio **no tiene licencia declarada** (no hay fichero `LICENSE`). Los datasets propios que
se enlazan desde el catálogo sí tienen licencia y procedencia documentadas en `data-school`.

## En el portfolio

[Ficha de presentación de Data School](https://davidperezvelasco.github.io/proyectos/data-school/)
