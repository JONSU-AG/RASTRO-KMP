# Ciclo del Agua Interactivo 3D — Recurso Educativo de Hidrología

Módulo didáctico interactivo en 3D para la comprensión integral del ciclo hidrológico global: evaporación oceánica, evapotranspiración de la cubierta vegetal, condensación en nubes, precipitación en forma de lluvia y nieve, escorrentía fluvial, infiltración en el perfil del suelo y almacenamiento en acuíferos subterráneos y glaciares.

Desarrollado por **JOHJNA** como parte del catálogo de Geografía y Ciencias de la Tierra de RASTRO.

## Características Principales

1. **Paisaje Hidrográfico Completo en 3D**:
   - **Cuenca Oceánica**: Masa de agua azul con oleaje dinámico que almacena el 96.5% del agua del planeta.
   - **Llanura Costera y Bosques**: Vegetación que realiza evapotranspiración continua hacia la atmósfera.
   - **Cordillera Montañosa y Glaciares**: Cumbres alpinas con acumulación de nieve y hielo perenne.
   - **Río Fluvial Meándrico**: Canal de escorrentía que transporta agua y sedimentos desde la montaña de regreso al océano.
   - **Corte Geológico Subterráneo**: Perfil transversal frontal que muestra el suelo no saturado, el estrato poroso permeable, el nivel freático y el flujo subterráneo hacia el mar.
   - **Atmósfera y Sol**: El Sol como motor termodinámico emitiendo radiación y nubes cúmulo condensadas flotantes.
2. **Sistema de Partículas en Bucle Continuo**:
   - Más de 100 partículas animadas que muestran simultáneamente:
     - Ascenso de vapor desde el océano y los árboles.
     - Deriva horizontal de vapor condensado.
     - Lluvia y nieve cayendo por gravedad sobre las pendientes.
     - Flujo de escorrentía superficial en el cauce fluvial.
     - Infiltración vertical y descarga freática horizontal en el subsuelo.
3. **Selección y Aislamiento de Procesos**:
   - Chips interactivos para aislar y estudiar individualmente cualquiera de los 7 procesos clave.
   - HUD superior con tasas anuales volumétricas estimadas (km³/año), cambios de fase termodinámicos y fuentes de energía.
4. **Fichas Didácticas y Síntesis de Voz (TTS)**:
   - Panel informativo con datos del USGS, tiempos de residencia en reservorios y síntesis de voz en español.
5. **Etiquetas 3D Dinámicas y Adaptación Móvil**:
   - Conectores visuales en tiempo real proyectados mediante SVG y diseño responsivo para smartphones y tablets.

## Arquitectura de Archivos

```
ciclo_agua_3d/
├── css/
│   └── style.css
├── js/
│   ├── data/
│   │   └── water-cycle-data.js
│   ├── models/
│   │   └── water-cycle-builder.js
│   ├── ui/
│   │   ├── education-panel.js
│   │   ├── interaction.js
│   │   └── labels-manager.js
│   └── main.js
├── tests/
│   ├── screenshots/
│   │   ├── 01-ciclo-agua-general.png
│   │   ├── 02-ciclo-evaporacion.png
│   │   ├── 03-ciclo-transpiracion.png
│   │   ├── 04-ciclo-condensacion.png
│   │   ├── 05-ciclo-precipitacion.png
│   │   ├── 06-ciclo-infiltracion.png
│   │   └── 07-ciclo-agua-movil.png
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
# Iniciar servidor local en el puerto 8101
node serve.js
```
Acceder en el navegador a: `http://localhost:8101`

## Verificación Automatizada

```bash
# Ejecutar pruebas automáticas con Chrome DevTools Protocol
node tests/automated-test.js
```
Resultado: 14/14 pruebas aprobadas (100%).

## Licencia

Código: MIT License.
Three.js y OrbitControls: MIT License.
