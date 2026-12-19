# Secciones Cónicas 3D - Recurso Educativo Interactivo

Modelo tridimensional del doble cono de Apolonio con plano secante interactivo para el estudio analítico y geométrico de las secciones cónicas.

Desarrollado por **JOHJNA** para la plataforma **RASTRO**.

## Secciones Cónicas Visualizadas
1. **Circunferencia ($e = 0$):**
   - Inclinación del plano $\beta = 0^\circ$ (perpendicular al eje del cono).
   - Ecuación canónica: $x^2 + y^2 = r^2$.
2. **Elipse ($0 < e < 1$):**
   - Inclinación $0^\circ < \beta < 60^\circ$ (menor que el ángulo de las generatrices).
   - Ecuación canónica: $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$.
3. **Parábola ($e = 1$):**
   - Inclinación $\beta = 60^\circ$ (exactamente paralela a una generatriz).
   - Ecuación canónica: $y^2 = 4px$.
4. **Hipérbola ($e > 1$):**
   - Inclinación $\beta > 60^\circ$ (hasta $\beta = 90^\circ$, paralela al eje).
   - Corta ambas hojas del cono generando dos ramas abiertas simétricas.
   - Ecuación canónica: $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$.
5. **Cónicas Degeneradas ($d = 0$):**
   - Cuando el plano pasa por el vértice: punto singular, recta generatriz o dos rectas secantes.

## Características Interactivas
- Doble cono 3D con hojas superior e inferior transparentes y generatrices wireframe.
- Plano de corte interactivo con controles continuos de inclinación ($\beta$) y distancia vertical ($d$).
- Curva de intersección 3D resaltada en tiempo real.
- Panel 2D con proyección exacta de la sección en su propio sistema de coordenadas (focos, vértices, directriz y asíntotas).
- Fórmulas analíticas (canónica y cuadrática general) dinámicas.
- Síntesis de voz (TTS) para explicaciones en español.

## Ejecución
```bash
node serve.js
```
Acceso en el navegador: [http://localhost:8112](http://localhost:8112)

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
Puerto de prueba: `8129` | Puerto CDP: `9259`. 16/16 pruebas superadas (100% de éxito).
