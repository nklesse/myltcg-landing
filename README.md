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

Ninguna de las dos se escribe en este repositorio.

## Archivos

`index.html`, `estilos.css` y `pagina.js` son la página. `api/descarga.js` revisa el código. `node prueba.js` comprueba esa revisión.

## Créditos

Animación con GSAP, ScrollTrigger y SplitText (licencia estándar sin costo) y Lenis (MIT). Tipografías Texturina y Alegreya Sans (SIL Open Font License, en `fuentes/`). Ilustraciones originales del proyecto.
