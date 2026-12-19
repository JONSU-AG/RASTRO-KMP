# Sistema Solar 3D - Recurso Educativo

Recurso educativo tridimensional independiente, científicamente riguroso e interactivo que modela la **mecánica celeste del Sistema Solar**, representando al **Sol y los 8 planetas** (Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno), sus órbitas, traslación, rotación sobre el eje y comparación de tamaños, desarrollado en **Three.js** y **WebGL**.

Desarrollado por **JOHJNA** como parte de la colección de recursos educativos de astronomía y ciencias espaciales.

---

## Características y Rigor Científico

1. **Cuerpos Celestes y Órbitas:**
   - **El Sol:** Estrella central con corona luminosa y fuente de luz del sistema planetario.
   - **Planetas Telúricos (Rocosos):** Mercurio, Venus (rotación retrógrada), La Tierra (con la Luna en órbita e inclinación axial de 23.44°) y Marte.
   - **Gigantes Gaseosos y de Hielo:** Júpiter (Gran Mancha Roja y rotación veloz de 10h), Saturno (espectacular sistema de anillos), Urano (inclinación axial extrema de 98° rodando de lado) y Neptuno (vientos supersónicos).
2. **Dinámica Orbital y Velocidades:**
   - Movimiento de traslación heliocéntrico proporcional a las leyes de Kepler y rotación propia sobre el eje.
   - Controles de velocidad: Pausa (0x), 1x, 5x y 15x.
3. **Modos de Visualización:**
   - **Órbitas Planetarias:** Vista heliocéntrica completa con elipses orbitales y seguimiento suave de cámara sobre el planeta seleccionado.
   - **Comparación de Tamaños:** Modo especial donde los planetas se alinean para comparar visualmente sus volúmenes y diámetros reales.
4. **Claridad sobre Escalas Didácticas:**
   - Banner de advertencia pedagógica explicando que las distancias reales superan en órdenes de magnitud los tamaños planetarios (un modelo a escala 1:1 requeriría kilómetros entre planetas diminutos de pocos milímetros), por lo que se utiliza una escala visual adaptada calibrada.
5. **Ficha Educativa Científica y Síntesis de Voz (TTS):**
   - Diámetro real, masa, distancia media en millones de km y Unidades Astronómicas (UA), periodos orbital y rotacional, temperatura superficial, composición y dato clave astronómico.

---

## Ejecución Local

Para levantar el servidor local:
```bash
node sistema_solar_3d/serve.js
```
Abre en tu navegador: [http://localhost:8096/](http://localhost:8096/)

Para ejecutar la suite de pruebas automatizadas:
```bash
node sistema_solar_3d/tests/automated-test.js
```
