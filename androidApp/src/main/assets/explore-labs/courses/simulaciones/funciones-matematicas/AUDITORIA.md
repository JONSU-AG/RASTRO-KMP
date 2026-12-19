# Revisión del laboratorio funciones-matematicas

Estado formal: **PENDIENTE**. Copia corregida técnicamente, separada del original.

## Correcciones

- Eliminadas referencias a variables inexistentes de explicación y rango, y claves incorrectas de controles.
- Logaritmo base 10 coherente con su descripción y su inversa.
- Raíces trigonométricas analíticas, sin aproximación por bandas cercanas al eje.
- Punto extremo del seno desplazado correctamente; casos constantes, bases exponenciales y rangos corregidos.
- Ecuaciones con signos correctos pese a las comas decimales; lista de raíces acotada y explicada.
- Opciones y resultados se adaptan al ancho de 320 px sin botones inaccesibles.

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

Referencia de contraste: [OpenStax](https://openstax.org/books/college-algebra/pages/6-3-logarithmic-functions). Se consultó para comprobar principios y fórmulas; no se incorporaron sus figuras ni párrafos.

Consulta ../../../INFORME_GENERAL.md para resultados y límites finales.
