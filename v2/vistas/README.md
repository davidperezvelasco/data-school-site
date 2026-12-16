# v2 - modulo de una vista

Un modulo v2 es un script clasico (sin `import`, para que funcione tambien desde `file://`)
que, al cargarse, se declara en el registro:

```js
(function () {
  "use strict";
  window.V2.registrar("temario", {
    montar: function ({ principal, arg, ctx }) {
      principal.innerHTML = "<h1>Temario</h1>";
    },
    desmontar: function () {
      // quitar oyentes globales, temporizadores, etc.
    }
  });
})();
```

## Contrato

- Fichero: `sitio/v2/vistas/<nombre>.js`, donde `<nombre>` es el nombre de vista v2 de
  `sitio/v2/ruteo.js` (`portada`, `temario`, `leccion`, `proyectos`, `proyecto-detalle`,
  `rutas`, `casos`, `datasets`, `progreso`, `buscar`).
- `montar({ principal, arg, ctx })`: el registro vacia `principal` antes de llamar. El modulo
  escribe ahi todo su HTML y engancha sus oyentes. `arg` es el mismo argumento que hoy recibe
  la vista del monolito (`rutaActual()`); `ctx` lleva lo que el despachador tenga preparado.
- `desmontar()`: se llama antes de montar otra vista v2 y al volver al render antiguo. Debe
  dejar el documento como lo encontro (oyentes, temporizadores, observers).
- Solo `var(--*)` de `tokens.css` en la hoja de la vista. Nada de colores ni tamanos base
  propios: la hoja es `sitio/v2/vistas/<nombre>.css` y la carga el registro bajo demanda.
- Cadenas separables para traducir despues: texto en variables o funciones que devuelvan la
  cadena, no frases partidas dentro de plantillas con concatenaciones invisibles.
- Sin motor SQL, sin Pyodide y sin indice de busqueda en la carga inicial (ap. 5).

## Como se enciende

1. Escribe el modulo y, si hace falta, completa su hoja de `vistas/*.css`.
2. Anade su nombre v2 a `V2_ACTIVAS` (por ejemplo `window.V2_ACTIVAS = ["temario"]`).
   Con la lista vacia nada se delega y el producto se comporta como antes.
3. Para probar sin encenderlo: `?v2=<nombre>` en la URL.
