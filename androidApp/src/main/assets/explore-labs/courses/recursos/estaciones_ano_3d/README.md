# Estaciones del Año 3D — Simulación Astronómica Interactiva

Recurso educativo interactivo tridimensional para la comprensión física y astronómica de las estaciones del año en la Tierra.

## Características Principales
1. **Modelo Tridimensional 3D con Three.js**:
   - Sol con emisión radiante central y halo.
   - Tierra con corteza diurna y nocturna, terminador físico e iluminación realista.
   - Eje de rotación inclinado a **23.44°** constante en el espacio inercial.
   - Línea orbital, plano de la eclíptica y marcadores astronómicos.
   - Paralelos clave: Ecuador, Trópicos de Cáncer y Capricornio, Círculos Polares Ártico y Antártico.
   - Rayos solares paralelos y marcador del Punto Subsolar cenital.
2. **Eventos Astronómicos Clave**:
   - Solsticio de Junio (~21 de junio): verano en HN, invierno en HS, sol cenital en Trópico de Cáncer.
   - Equinoccio de Septiembre (~23 de septiembre): otoño en HN, primavera en HS, 12h de luz global.
   - Solsticio de Diciembre (~21 de diciembre): invierno en HN, verano en HS, sol cenital en Trópico de Capricornio.
   - Equinoccio de Marzo (~21 de marzo): primavera en HN, otoño en HS.
3. **Desmitificación Científica**:
   - Demuestra con datos empíricos que la distancia de la Tierra al Sol **NO** causa las estaciones (Perihelio en enero en pleno invierno boreal; Afelio en julio en pleno verano boreal).
4. **Cuestionario Formativo**:
   - 5 preguntas interactivas con retroalimentación científica inmediata.

## Ejecución Local
```bash
node serve.js
```
Acceder en el navegador a: `http://localhost:8140`

## Suite de Pruebas Automatizadas
```bash
node tests/automated-test.js
```
