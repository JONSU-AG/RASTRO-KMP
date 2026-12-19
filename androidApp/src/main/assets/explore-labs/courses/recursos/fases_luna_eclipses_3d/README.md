# Fases de la Luna y Eclipses 3D — Recurso Educativo Interactivo

Módulo didáctico interactivo en 3D para la comprensión profunda de la mecánica celeste del sistema Sol-Tierra-Luna: fases lunares, rotación síncrona (acoplamiento de marea), inclinación orbital de 5.14°, línea de nodos, conos de umbra y penumbra, y simulación de eclipses solares y lunares ("Luna de Sangre").

Desarrollado por **JOHJNA** como parte del proyecto de recursos científicos RASTRO.

## Características Principales

1. **Mecánica Celeste y 3D Real**:
   - **Iluminación Solar Real**: El Sol emite radiación paralela constante sobre el sistema; la mitad exacta de la Luna y la Tierra siempre permanece iluminada.
   - **Visor Geocéntrico Sincronizado en 2D**: Muestra en tiempo real cómo ve un observador en la Tierra el disco lunar iluminado (terminador elíptico, mares y cráteres).
   - **Inclinación Orbital de 5.14° y Línea de Nodos**: Demuestra visualmente por qué no se producen eclipses todos los meses en cada Luna Nueva o Luna Llena, permitiendo conmutar la inclinación entre 5.14° y 0°.
   - **Acoplamiento de Marea (Rotación Síncrona)**: La Luna gira sobre su eje al mismo ritmo que completa su órbita (27.3 días), mostrando siempre la misma cara visible a la Tierra.
2. **Ciclo Completo de Fases Lunares**:
   - Selector directo para las 8 fases del mes sinódico (Luna Nueva, Creciente Cóncava, Cuarto Creciente, Gibosa Creciente, Luna Llena, Gibosa Menguante, Cuarto Menguante, Menguante Cóncava).
   - Control deslizante continuo ($0\text{° a }360\text{°}$) con lectura en tiempo real de edad en días y porcentaje de iluminación.
3. **Simulación de Eclipses**:
   - **Eclipse Solar**: Alineación precisa Sol-Luna-Tierra en un nodo orbital durante la Luna Nueva. Cono de umbra lunar proyectado sobre la Tierra con un punto de totalidad.
   - **Eclipse Lunar**: Alineación Sol-Tierra-Luna en un nodo orbital durante la Luna Llena. La Luna se sumerge en el cono de umbra terrestre, adquiriendo tono rojizo cobrizo por dispersión de Rayleigh en la atmósfera terrestre.
4. **Interacción y Fichas Científicas**:
   - Selección táctil / clic de Sol, Tierra, Luna, Órbita, Nodos y Conos de Sombra.
   - Panel lateral con parámetros astrofísicos cuantitativos y sintetizador de voz (TTS).
5. **Etiquetas Dinámicas 3D y Líneas SVG**:
   - Conectores curvos Bézier proyectados desde coordenadas espaciales a pantalla.

## Arquitectura de Archivos

```
fases_luna_eclipses_3d/
├── css/
│   └── style.css
├── js/
│   ├── data/
│   │   └── moon-data.js
│   ├── models/
│   │   └── moon-builder.js
│   ├── ui/
│   │   ├── education-panel.js
│   │   ├── geocentric-view.js
│   │   ├── interaction.js
│   │   └── labels-manager.js
│   └── main.js
├── tests/
│   ├── screenshots/
│   │   ├── 01-luna-nueva-inicial.png
│   │   ├── 02-luna-cuarto-creciente.png
│   │   ├── 03-luna-llena.png
│   │   ├── 04-luna-cuarto-menguante.png
│   │   ├── 05-eclipse-solar.png
│   │   ├── 06-eclipse-lunar.png
│   │   └── 07-luna-vista-movil.png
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
# Iniciar servidor local en el puerto 8099
node serve.js
```
Acceder en el navegador a: `http://localhost:8099`

## Verificación Automatizada

```bash
# Ejecutar pruebas automáticas con Chrome DevTools Protocol
node tests/automated-test.js
```
Resultado: 21/21 pruebas aprobadas (100%).

## Licencia

Código: MIT License.
Three.js y OrbitControls: MIT License.
