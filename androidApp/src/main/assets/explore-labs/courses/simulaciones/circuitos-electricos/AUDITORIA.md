# Revisión del laboratorio circuitos-electricos

Estado formal: **PENDIENTE**. Copia corregida técnicamente, separada del original.

## Correcciones

- Símbolos SVG realmente insertados dentro de sus grupos y etiquetas visibles.
- Topología de serie/paralelo reconstruida sin cable que puenteaba las resistencias.
- Interruptor abierto: corrientes y potencias nulas y caída de tensión atribuida al interruptor.
- Pruebas que estudian la corriente cierran primero el circuito y esperan la actualización de métricas.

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

Referencia de contraste: [OpenStax](https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel). Se consultó para comprobar principios y fórmulas; no se incorporaron sus figuras ni párrafos.

Consulta ../../../INFORME_GENERAL.md para resultados y límites finales.
