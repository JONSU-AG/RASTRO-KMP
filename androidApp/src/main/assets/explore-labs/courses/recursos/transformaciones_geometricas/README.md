# Transformaciones Geométricas - Recurso Educativo Interactivo

Visualizador interactivo 2D en el plano cartesiano para el estudio de transformaciones afines, isometrías y homotecia con comparación simultánea de figuras y tabla matricial de coordenadas.

Desarrollado por **JOHJNA** para la plataforma **RASTRO**.

## Transformaciones Implementadas
1. **Traslación:**
   - Desplazamiento rígido mediante vector $\vec{v} = (t_x, t_y)$.
   - Fórmula: $\begin{pmatrix} x' \\ y' \end{pmatrix} = \begin{pmatrix} x \\ y \end{pmatrix} + \begin{pmatrix} t_x \\ t_y \end{pmatrix}$.
2. **Rotación:**
   - Giro en ángulo $\theta \in [0^\circ, 360^\circ]$ alrededor de un centro $C(x_0, y_0)$.
   - Matriz de rotación $2\times 2$.
3. **Reflexión (Simetría Axial):**
   - Ejes seleccionables: Eje X ($y=0$), Eje Y ($x=0$), Recta $y=x$, Recta $y=-x$ y Origen $(0,0)$ (simetría central).
   - Demuestra la inversión de la orientación (quiralidad).
4. **Homotecia (Dilatación / Escalamiento):**
   - Razón de homotecia $k \neq 0$ con centro $O(x_c, y_c)$. Rayos de proyección visuales.
   - Demuestra la conservación de ángulos y semejanza ($A' = k^2 A$).
5. **Composición de Transformaciones:**
   - Aplicación encadenada de transformaciones (ej. Traslación seguida de Rotación).

## Características Interactivas
- Plano cartesiano de alta resolución con rejilla, ejes y cotas enteras.
- Vértices interactivos de la figura original azul que pueden arrastrarse en tiempo real.
- Tabla comparativa dinámica de coordenadas de vértices ($A \rightarrow A'$, $B \rightarrow B'$, $C \rightarrow C'$).
- Síntesis de voz (TTS) para explicaciones en español.

## Ejecución
```bash
node serve.js
```
Acceso en el navegador: [http://localhost:8114](http://localhost:8114)

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
Puerto de prueba: `8131` | Puerto CDP: `9261`. 14/14 pruebas superadas (100% de éxito).
