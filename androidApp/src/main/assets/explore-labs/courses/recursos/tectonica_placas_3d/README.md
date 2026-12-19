# Tectónica de Placas 3D — Recurso Educativo Interactivo

Módulo didáctico interactivo en 3D para la visualización y experimentación de los procesos geodinámicos fundamentales de la litosfera terrestre: límites convergentes (subducción y arco volcánico), límites divergentes (dorsal centro-oceánica y rift) y límites transformantes (fallas de cizalla y sismicidad por fricción).

Desarrollado por **JOHJNA** como parte del proyecto de recursos científicos RASTRO.

## Características Principales

1. **Tres Regímenes Geodinámicos en 3D Real**:
   - **Límite Convergente (Subducción)**: Representación de placa oceánica densa hundiéndose bajo placa continental, fosa oceánica abisal, ascenso diapírico magmático y arco volcánico andesítico con cámara magmática. Incluye el plano sísmico de Wadati-Benioff con hipocentros profundos e intermedios.
   - **Límite Divergente (Dorsal Centro-Oceánica)**: Dos placas litosféricas separándose a velocidad relativa esquemática, apertura del valle de rift central, ascenso convectivo de peridotitas del manto y solidificación basáltica continua.
   - **Límite Transformante (Falla de Cizalla)**: Desplazamiento lateral conservativo entre dos bloques corticales (análogo a la Falla de San Andrés), con desplazamiento horizontal de marcadores superficiales (carretera seccionada y desplazada) y acumulación de tensión tectónica con hipocentros someros de fricción.
2. **Animación Geodinámica Continua**:
   - Animación de cizalla y deriva de placas.
   - Hipocentros sísmicos con pulsación esférica de ondas de choque.
   - Fumarolas y emanaciones volcánicas animadas.
3. **Interacción y Fichas Didácticas**:
   - Selección táctil / clic de cualquier estructura geológica (placa oceánica, placa continental, fosa, arco volcánico, cámara magmática, dorsal, falla transformante, hipocentro sísmico).
   - HUD superior con cinemática, sismicidad y vulcanismo sincronizados.
   - Panel lateral con parámetros cuantitativos, espesores, composiciones y sintetizador de voz (TTS).
4. **Etiquetas y Líneas Conectoras SVG**:
   - Sistema dinámico con curvas Bézier proyectadas en tiempo real desde coordenadas 3D a la pantalla 2D.
5. **Compatibilidad Móvil**:
   - Viewport adaptable con controles optimizados para pantallas táctiles y hojas modales inferiores.

## Arquitectura de Archivos

```
tectonica_placas_3d/
├── css/
│   └── style.css
├── js/
│   ├── data/
│   │   └── tectonics-data.js
│   ├── models/
│   │   └── tectonics-builder.js
│   ├── ui/
│   │   ├── education-panel.js
│   │   ├── interaction.js
│   │   └── labels-manager.js
│   └── main.js
├── tests/
│   ├── screenshots/
│   │   ├── 01-tectonica-convergente-inicial.png
│   │   ├── 02-tectonica-seleccion-arco-volcanico.png
│   │   ├── 03-tectonica-limite-divergente.png
│   │   ├── 04-tectonica-seleccion-dorsal.png
│   │   ├── 05-tectonica-limite-transformante.png
│   │   ├── 06-tectonica-seleccion-falla.png
│   │   └── 07-tectonica-vista-movil.png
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
# Iniciar servidor local en el puerto 8098
node serve.js
```
Acceder en el navegador a: `http://localhost:8098`

## Verificación Automatizada

```bash
# Ejecutar pruebas automáticas con Chrome DevTools Protocol
node tests/automated-test.js
```
Resultado: 15/15 pruebas aprobadas (100%).

## Licencia

Código: MIT License.
Three.js y OrbitControls: MIT License.
