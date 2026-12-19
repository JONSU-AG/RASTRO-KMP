# Volcán Interactivo 3D — Recurso Educativo de Vulcanología

Módulo didáctico interactivo en 3D para la visualización y estudio de la anatomía geológica de un estratovolcán, corte transversal de capas alternas (lava y piroclastos), dinámica de fluidos magmáticos, simulación de erupciones explosivas y la diferenciación científica estricta entre magma y lava.

Desarrollado por **JOHJNA** como parte del catálogo de Ciencias de la Tierra de RASTRO.

## Características Principales

1. **Anatomía Volcánica en 3D Real**:
   - **Cono Volcánico**: Edificio cónico estratificado construido por ciclos eruptivos sucesivos.
   - **Corte Transversal Interactivo**: Sección a 90° que permite observar la estratigrafía interna con alternancia de coladas de lava basáltica consolidada y depósitos de tefra/piroclastos.
   - **Cámara Magmática**: Reservorio magmático subterráneo activo con resplandor térmico pulsante y temperatura de $800\text{ a }1,200\text{ °C}$.
   - **Chimenea Principal y Cono Adventicio**: Tubo vertical de ascenso magmático y conducto parásito secundario ramificado hacia la ladera.
   - **Cráter Principal**: Embudo de venteo somital con lago de lava incandescente.
   - **Coladas de Lava**: Canales y mantos efusivos de roca fundida descendiendo por los flancos exteriores.
2. **Diferenciación Conceptual: Magma vs Lava**:
   - Panel comparativo especializado que explica las diferencias físicas, termodinámicas y químicas:
     - **Magma**: Roca fundida profunda bajo alta presión de confinamiento litostático que conserva disueltos todos sus gases volátiles ($H_2O, CO_2, SO_2$).
     - **Lava**: Magma desgasificado que alcanza la superficie terrestre a presión atmosférica y fluye como líquido incandescente enfriándose rápidamente.
3. **Simulación de Erupción Volcánica**:
   - Botón interactivo que desencadena una erupción explosiva.
   - Emisión de columna de ceniza pliniana en ascensión convectiva con expansión en forma de hongo/paraguas.
   - Eyección balística de bombas volcánicas incandescentes en trayectorias parabólicas.
4. **Interacción y Fichas Didácticas**:
   - Selección táctil / clic de cualquier estructura geológica.
   - Etiquetas dinámicas 3D proyectadas con líneas Bézier en SVG.
   - Ficha informativa con parámetros cuantitativos y sintetizador de voz (TTS).
5. **Compatibilidad Móvil**:
   - Interfaz adaptable con controles táctiles optimizados para teléfonos y tabletas.

## Arquitectura de Archivos

```
volcan_3d/
├── css/
│   └── style.css
├── js/
│   ├── data/
│   │   └── volcano-data.js
│   ├── models/
│   │   └── volcano-builder.js
│   ├── ui/
│   │   ├── education-panel.js
│   │   ├── interaction.js
│   │   └── labels-manager.js
│   └── main.js
├── tests/
│   ├── screenshots/
│   │   ├── 01-volcan-reposo-corte-inicial.png
│   │   ├── 02-volcan-magma-vs-lava.png
│   │   ├── 03-volcan-seleccion-camara.png
│   │   ├── 04-volcan-seleccion-lava.png
│   │   ├── 05-volcan-erupcion-activa.png
│   │   ├── 06-volcan-cono-completo.png
│   │   └── 07-volcan-vista-movil.png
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
# Iniciar servidor local en el puerto 8100
node serve.js
```
Acceder en el navegador a: `http://localhost:8100`

## Verificación Automatizada

```bash
# Ejecutar pruebas automáticas con Chrome DevTools Protocol
node tests/automated-test.js
```
Resultado: 15/15 pruebas aprobadas (100%).

## Licencia

Código: MIT License.
Three.js y OrbitControls: MIT License.
