# Capas de la Atmósfera 3D — Recurso Educativo de Ciencias Atmosféricas

Módulo didáctico interactivo en 3D para la visualización y análisis de la estructura térmica vertical de la envoltura gaseosa de la Tierra: Troposfera, Estratosfera, Mesosfera, Termosfera y Exosfera, con límites difusos volumétricos, gráfico interactivo del perfil térmico $T(z)$, y fenómenos aeroespaciales característicos de cada altitud.

Desarrollado por **JOHJNA** como parte del catálogo de Geografía y Ciencias de la Tierra de RASTRO.

## Características Principales

1. **Estructura Vertical de 5 Capas sin Fronteras Rígidas**:
   - **Troposfera (0 a 12 km)**: Capa en contacto con la superficie; 75-80% de la masa gaseosa y 99% del vapor de agua; modelado con cúmulos de nubes, lluvia y un avión comercial en crucero de 11 km.
   - **Estratosfera (12 a 50 km)**: Inversión térmica por absorción solar; banda luminosa de la **Capa de Ozono ($O_3$)** y globo sonda estratosférico a 35 km.
   - **Mesosfera (50 a 85 km)**: El punto térmico más frío de la Tierra ($-90\text{ a }-100\text{ °C}$); desintegración meteórica de bólidos y estrellas fugaces con estelas incandescentes.
   - **Termosfera (85 a 600 km)**: Incremento de temperatura cinética molecular por encima de $1,500\text{ °C}$; auroras boreales y australes ondulantes y la **Estación Espacial Internacional (ISS)** orbitando a 415 km.
   - **Exosfera (600 a 10,000 km)**: Dispersión imperceptible hacia el vacío interplanetario con satélites geoestacionarios de telecomunicaciones.
   - **Rigor en los Límites Atmosféricos**: Cumpliendo el principio científico de que las capas no son cajas cerradas, las pausas (tropopausa, estratopausa, etc.) están modeladas mediante gradientes continuos volumétricos y transparencias solapadas.
2. **Gráfico 2D del Perfil Térmico $T(z)$**:
   - Tarjeta flotante con un canvas bidimensional interactivo que traza la curva estándar de temperatura vs altitud (enfriamiento $\rightarrow$ calentamiento por ozono $\rightarrow$ enfriamiento mesosférico $\rightarrow$ calentamiento cinético termosférico), sincronizado con la capa inspeccionada.
3. **Navegación Vertical Fluida**:
   - El selector de capas desplaza suavemente la cámara para encuadrar la altitud y los fenómenos de la capa elegida.
   - Botón "Ver Todo" para contemplar la columna atmosférica completa desde la corteza hasta el espacio exterior.
4. **Interacción y Fichas Didácticas**:
   - Selección táctil / clic de capas u objetos celestes y tecnológicos (avión, ozono, globo, meteoros, auroras, ISS, satélite).
   - HUD superior con parámetros de altitud, temperatura, presión y composición.
   - Fichas científicas detalladas con sintetizador de voz (TTS).
5. **Compatibilidad Móvil**:
   - Optimización responsiva táctil con hoja modal inferior para pantallas pequeñas.

## Arquitectura de Archivos

```
capas_atmosfera_3d/
├── css/
│   └── style.css
├── js/
│   ├── data/
│   │   └── atmosphere-data.js
│   ├── models/
│   │   └── atmosphere-builder.js
│   ├── ui/
│   │   ├── education-panel.js
│   │   ├── interaction.js
│   │   ├── labels-manager.js
│   │   └── temperature-graph.js
│   └── main.js
├── tests/
│   ├── screenshots/
│   │   ├── 01-atmosfera-troposfera-inicial.png
│   │   ├── 02-atmosfera-estratosfera.png
│   │   ├── 03-atmosfera-mesosfera.png
│   │   ├── 04-atmosfera-termosfera.png
│   │   ├── 05-atmosfera-exosfera.png
│   │   ├── 06-atmosfera-seleccion-iss.png
│   │   └── 07-atmosfera-movil.png
│   └── automated-test.js
├── vendor/
│   ├── OrbitControls.js
│   └── three.min.js
├── index.html
├── LICENSE
├── LICENSES_AND_ATTRIBUTION.md
├── README.md
└── serve.js
```

## Ejecución

```bash
# Iniciar servidor local en el puerto 8102
node serve.js
```
Acceder en el navegador a: `http://localhost:8102`

## Verificación Automatizada

```bash
# Ejecutar pruebas automáticas con Chrome DevTools Protocol
node tests/automated-test.js
```
Resultado: 15/15 pruebas aprobadas (100%).

## Licencia

Código: MIT License.
Three.js y OrbitControls: MIT License.
