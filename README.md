# Landing de MYL TCG

Página estática con una función en Vercel que entrega el instalador a quien tenga el enlace de invitación.

**El juego no va en este repositorio.** Es público, y el instalador incluye ilustraciones con derechos.

## Cómo funciona la descarga

- Con `?invitacion=CODIGO` en la dirección, la página muestra el botón y baja el instalador de la última versión.
- Sin código, la página se ve completa, pero avisa que es una beta cerrada.

En Vercel, en Settings, Environment Variables:

| Variable | Qué es |
| --- | --- |
| `INVITACION` | El código que va en el enlace. Si se filtra, cámbialo y vuelve a publicar (Redeploy). |
| `GITHUB_TOKEN` | Clave de GitHub de solo lectura (Contents) para el repositorio del juego. |
| `GITHUB_REPORTES` | Clave de GitHub que solo puede escribir Issues en el repositorio del juego. |

Ninguna se escribe en este repositorio.

## Reportes de bug

El botón "Reportar bug" del juego manda el reporte a `api/reporte.js`, que comprueba que venga de una cuenta del juego y lo anota en los Issues del repositorio privado, con la etiqueta `reporte`.

## Archivos

`index.html`, `estilos.css` y `pagina.js` son la página. `privacidad/` y `terminos/` son los textos legales: si el juego cambia qué datos guarda, hay que actualizarlos. `api/descarga.js` revisa el código. `node prueba.js` comprueba esa revisión, y `node prueba-reporte.js` la de los reportes.

## Capturas y videos

`img/juego/` y `video/` salen del juego (versión 0.16.1). `img/cartas/` son cartas del juego y `video/bola`, `lince` y `rea` son cinemáticas de tres de ellas, sin sonido. `img/huevo/` e `img/premios/` son las mismas imágenes de Recompensas.

## Créditos

Animación con GSAP, ScrollTrigger y SplitText (licencia estándar sin costo) y Lenis (MIT). Tipografías Texturina y Alegreya Sans (SIL Open Font License, en `fuentes/`). Ilustraciones originales del proyecto.
