# Circunferencia Trigonométrica Unitaria - Recurso Educativo Interactivo

Visualizador interactivo 2D de alta precisión para el aprendizaje de las razones trigonométricas, cuadrantes, signos, ángulos notables y funciones sinusoidales continuas.

Desarrollado por **JOHJNA** para la plataforma **RASTRO**.

## Características Principales
1. **Circunferencia Unitaria ($r = 1$):**
   - Interacción táctil y con cursor para arrastrar el punto $P(\cos\theta, \sin\theta)$.
   - Deslizador de precisión continua de $0^\circ$ a $360^\circ$ y de $0$ a $2\pi\text{ rad}$.
   - Segmentos trigonométricos vectoriales:
     - **Seno ($\sin\theta$):** Segmento vertical en rojo coral.
     - **Coseno ($\cos\theta$):** Segmento horizontal en azul cian.
     - **Tangente ($\tan\theta$):** Segmento vertical sobre $x = 1$ en ámbar con asíntotas.
2. **Cuadrantes y Matriz de Signos:**
   - Detección en tiempo real del cuadrante activo (I, II, III o IV).
   - Tabla interactiva que resalta los signos algebraicos de $\sin, \cos, \tan, \cot, \sec, \csc$.
3. **Ángulos Notables:**
   - 16 botones de selección rápida con valores radicales exactos ($\frac{1}{2}, \frac{\sqrt{2}}{2}, \frac{\sqrt{3}}{2}, 1$).
4. **Gráficas Dinámicas de Ondas:**
   - Trazador sincronizado de las ondas continuas $y = \sin(x)$ e $y = \cos(x)$ en el intervalo $[0, 2\pi]$ con marcadores móviles.
5. **Identidad Fundamental Pitagórica:**
   - Verificación continua de $\sin^2\theta + \cos^2\theta = 1.0000$.
6. **Accesibilidad y Audio:**
   - Síntesis de voz (TTS) para explicaciones en español.

## Ejecución
```bash
node serve.js
```
Acceso en el navegador: [http://localhost:8113](http://localhost:8113)

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
Puerto de prueba: `8130` | Puerto CDP: `9260`. 18/18 pruebas superadas (100% de éxito).
