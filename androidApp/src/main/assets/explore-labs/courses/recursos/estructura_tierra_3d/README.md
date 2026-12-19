# Estructura Interna de la Tierra 3D - Recurso Educativo

Recurso educativo tridimensional interactivo y científicamente riguroso que modela la **estructura concéntrica de la geosfera** mediante un **globo terráqueo con corte transversal en cuadrante y despiece radial**, desarrollado en **Three.js** y **WebGL**.

Desarrollado por **JOHJNA** como parte de la colección de recursos educativos de geociencias y geodinámica interna.

---

## Capas y Discontinuidades Sismológicas Representadas

1. **Corteza Terrestre (0 a 70 km):**
   - Capa sólida rígida superficial. Corteza continental granítica (SIAL) y oceánica basáltica (SIMA).
2. **Discontinuidad de Mohorovičić (Moho):**
   - Frontera entre la corteza y el manto terrestre con aceleración de ondas sísmicas P a >8.0 km/s.
3. **Manto Terrestre (35 a 2,890 km):**
   - Astenosfera dúctil superior con corrientes de convección térmica y manto inferior profundo de silicatos densos (bridgmanita). 84% del volumen del planeta.
4. **Discontinuidad de Gutenberg (2,890 km):**
   - Límite manto-núcleo externo. Anulación total de las ondas transversales S (evidencia de fluidez líquida) y refracción de ondas P.
5. **Núcleo Externo (2,890 a 5,150 km):**
   - Capa metálica líquida de hierro y níquel en convección turbulenta, generadora del campo magnético protector de la Tierra (efecto geodinamo).
6. **Discontinuidad de Lehmann (5,150 km):**
   - Transición de fase líquido-sólido entre el núcleo externo y el núcleo interno.
7. **Núcleo Interno (5,150 a 6,371 km):**
   - Esfera metálica sólida a 6,000 °C compactada por una presión titánica de 3.6 millones de atmósferas.

---

## Características de Interacción

- **Apertura y Despiece Concéntrico (Slider):** Separa progresivamente las capas hacia el exterior para observar su geometría y espesor relativo.
- **Rotación 3D y Zoom Libre:** Control orbital fluido con amortiguación suave.
- **Raycasting Directo:** Selección táctil de cualquier capa o discontinuidad.
- **Ficha Educativa Científica y Voz (TTS):** Parámetros de temperatura, presión, composición, ondas sísmicas y dato clave con narración en español.

---

## Ejecución Local

Para iniciar el servidor local:
```bash
node estructura_tierra_3d/serve.js
```
Acceso en el navegador: [http://localhost:8097/](http://localhost:8097/)

Para ejecutar las pruebas automatizadas (CDP):
```bash
node estructura_tierra_3d/tests/automated-test.js
```
