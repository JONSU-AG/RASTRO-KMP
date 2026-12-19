# Coordenadas Geográficas 3D — Globo Terráqueo Interactivo

Recurso interactivo tridimensional para la enseñanza de geodesia, latitud, longitud, paralelos, meridianos, hemisferios y cálculo de antípodas.

## Características Principales
1. **Globo Terráqueo 3D con Three.js**:
   - Esfera terrestre interactiva con continentes, océanos y casquetes polares.
   - Rotación y zoom fluido con `OrbitControls`.
   - Eje polar con identificadores de Polo Norte (+90°) y Polo Sur (-90°).
2. **Red de Coordenadas Geodésicas**:
   - **Ecuador** (0° Latitud) en verde esmeralda.
   - **Meridiano de Greenwich** (0° Longitud) en cian brillante.
   - **Antimeridiano** (180° E/O) en violeta punteado.
   - Paralelos notables: Trópicos de Cáncer y Capricornio (±23.44°), Círculos Polares Ártico y Antártico (±66.56°).
   - Red de paralelos y meridianos cada 15° (husos horarios de 1 hora).
3. **Colocación Interactiva de Coordenadas**:
   - Clic directo sobre el globo (Raycasting) para colocar un pin marcador 3D.
   - Deslizadores numéricos para latitud (-90° a +90°) y longitud (-180° a +180°).
   - Conversión simultánea entre grados decimales y Grados, Minutos, Segundos (DMS).
   - Localizador y marcador de la **antípoda** diametralmente opuesta.
4. **Filtro de Hemisferios**:
   - Resaltado visual de Hemisferio Norte, Hemisferio Sur, Hemisferio Oriental y Hemisferio Occidental.
5. **Cuestionario Formativo**:
   - 5 preguntas interactivas con retroalimentación científica.

## Ejecución Local
```bash
node serve.js
```
Abrir: `http://localhost:8141`

## Suite de Pruebas Automatizadas
```bash
node tests/automated-test.js
```
