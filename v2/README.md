# Cimientos v2 - registro de vistas

Mecanismo para que cada vista nueva viva en su propio modulo y se enchufe al despachador del
monolito sin reescribirlo (decision D3 de `ESPECIFICACION-v2.md`). No cambia nada visible: con
la lista de activas vacia, el producto se comporta exactamente igual que antes.

## Ficheros

| Fichero | Papel |
|---|---|
| `ruteo.js` | Mapa de las 10 rutas nuevas al nombre de vista que ya usa `rutaActual()`. Define `window.V2_RUTEO` y `window.V2_ACTIVAS`. |
| `registro.js` | `window.V2` con `registrar`, `activa`, `pintar`, `soltar`; carga bajo demanda del modulo y su hoja; modo seguro. |
| `vistas/*.css` | Copia exacta de las 10 hojas congeladas de `v2-cimientos/vistas/`. Solo andamiaje. |
| `vistas/*.js` | Un modulo por vista; todavia no hay ninguno salvo `_prueba.js`. |
| `vistas/README.md` | Contrato de un modulo. |

`web/index.html` carga `v2/ruteo.js` y `v2/registro.js` antes del paquete de la aplicacion.

## Nombres reales de vista (leidos de `sitio/app.js`)

| Ruta nueva | Vista v2 | `vista` que devuelve `rutaActual()` |
|---|---|---|
| `#/` | portada | `inicio` |
| `#/temario` | temario | `temario` (con `arg` basico/intermedio/avanzado) |
| `#/c/:id` | leccion | `concepto` (`arg` = id) |
| `#/proyectos` | proyectos | `proyectos` |
| `#/proyectos/:id` | proyecto-detalle | `proyectos` (`arg` = id) |
| `#/rutas` | rutas | `rutas` (con `arg` datos/ingenieria -> `rutaGuiada`; `bi` -> `rutaBI`) |
| `#/casos` | casos | `no-encontrada` (el monolito aun no tiene vista de casos) |
| `#/datasets` | datasets | `datasets` (`arg` opcional) |
| `#/progreso` | progreso | `progreso` |
| `#/buscar` | buscar | `buscar` (`arg` opcional) |

Las variantes de `#/rutas` con argumento (`rutaGuiada`, `rutaBI`) no son una de las diez rutas
nuevas: el registro no las toca y siguen en el monolito.

## Como registrar una vista

1. Crea `sitio/v2/vistas/<vista-v2>.js` que llame a `window.V2.registrar("<vista-v2>", { montar, desmontar })`
   (contrato en `vistas/README.md`).
2. Completa `sitio/v2/vistas/<vista-v2>.css` si la vista lo necesita (solo `var(--*)`).
3. Anade el nombre v2 a `V2_ACTIVAS` (en `ruteo.js` o desde donde se configure). Hasta
   entonces, el modulo existe pero nadie lo carga.
4. Para probar sin encenderlo: `?v2=<vista-v2>`.

## Modo seguro

`V2.pintar()` devuelve `true` solo si el modulo se monto. Si la hoja o el modulo no cargan, o
si `montar()` lanza, el error se anota (`V2.errores()`) y `render()` continua con la vista
antigua. `V2.soltar()` desmonta la vista v2 en curso al volver a una ruta no delegada.

## Prueba

`sitio/v2/vistas/_prueba.js` no esta activa por defecto. `?v2=prueba` la monta y
`?v2=prueba&v2falla=1` la hace fallar para comprobar la caida al render antiguo.
`npm run test:v2` recorre los cuatro casos con Playwright.
