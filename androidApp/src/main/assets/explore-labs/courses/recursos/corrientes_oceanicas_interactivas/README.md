# Corrientes Oceánicas — Simulación Cartográfica y de Afloramiento

Recurso educativo interactivo para la enseñanza de las corrientes marinas superficiales, los grandes giros subtropicales, el Efecto de Coriolis, el Transporte de Ekman, el afloramiento de la Corriente de Humboldt y las oscilaciones de El Niño (ENSO).

## Características Principales
1. **Motor Cartográfico y de Partículas de Flujo**:
   - Mapa mundial equirrectangular con costa continental precisa.
   - Partículas dinámicas continuas que simulan el flujo y dirección de las corrientes.
   - Código cromático: Corrientes Cálidas (rojo/naranja) y Corrientes Frías (azul/cian).
2. **Dinámica de Fluidos Geofísica**:
   - Visualización de Vientos Alisios, Westerlies y la deflexión de Coriolis.
   - Los 5 grandes giros subtropicales (sentido horario en HN, antihorario en HS).
   - Concepto de la Cinta Transportadora Termohalina Global (AMOC).
3. **Módulo de Afloramiento Costero (Upwelling) de Humboldt**:
   - Sección vertical detallada que demuestra cómo el viento alisio y el transporte de Ekman generan el ascenso de aguas profundas ricas en nutrientes (nitratos y fosfatos).
4. **Patrones Generales vs. Variaciones Estacionales / ENSO**:
   - Comparación interactiva entre condiciones neutras normales y el fenómeno de El Niño.
5. **Cuestionario Formativo**:
   - 5 preguntas interactivas con retroalimentación científica inmediata.

## Ejecución Local
```bash
node serve.js
```
Acceder en el navegador: `http://localhost:8142`

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
