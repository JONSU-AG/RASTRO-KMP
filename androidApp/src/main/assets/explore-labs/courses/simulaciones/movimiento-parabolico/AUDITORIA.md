# Revisión del laboratorio movimiento-parabolico

Estado formal: **PENDIENTE**. Copia corregida técnicamente, separada del original.

## Correcciones

- Gravedad predeterminada al omitir g; rechazo de gravedad no finita o no positiva.
- Trayectoria, altura y alcance completos con escala uniforme adaptable; retícula acotada.
- Vectores trazados completos y buffer de pantalla estable.

## Condiciones y límites

- Ejecuta HTML, CSS y JavaScript locales; no usa Three.js, modelos 3D ni servicios de RASTRO.
- Rotación 3D, raycasting y separación de estructuras no existen en este laboratorio; no se describen como funciones disponibles.
- Modelo educativo ideal o esquemático, no una reproducción material completa.
- La simulación pausa su ciclo al ocultarse; estática en reposo; densidad de píxeles limitada a 2.
- La licencia de publicación y procedencia del código propio no están declaradas. No se identificaron archivos externos de ejecución dentro de esta copia.
- Playwright 1.62.1 es dependencia de desarrollo, con licencia Apache-2.0; no se necesita para ejecutar el laboratorio.
- No probado en hardware Android ni en WebView.

## Ejecutar

Abre index.html. Para servirlo localmente: npm start. Para pruebas: npm install; configura CHROME_PATH con la ruta de Chrome y ejecuta npm test. El servidor escucha solo en 127.0.0.1. Las copias usan puertos 18091–18096 para no interferir con los agentes que trabajaban en los originales.

Referencia de contraste: [OpenStax](https://openstax.org/books/college-physics-2e/pages/3-4-projectile-motion). Se consultó para comprobar principios y fórmulas; no se incorporaron sus figuras ni párrafos.

Consulta ../../../INFORME_GENERAL.md para resultados y límites finales.
