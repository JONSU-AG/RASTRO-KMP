# Terremotos y Ondas Sísmicas 3D — Simulación Geofísica

Recurso interactivo tridimensional para la enseñanza de la física de terremotos: hipocentro, epicentro, fallas tectónicas (normal, inversa, desgarre), mecánica de ondas (P, S, Rayleigh, Love), sismograma en tiempo real y diferenciación científica entre Magnitud e Intensidad.

## Características Principales
1. **Bloque Litosférico 3D y Plano de Falla**:
   - Bloque de corteza estratificado con plano de fractura activo.
   - Modos cinemáticos: Falla Normal (extensional), Falla Inversa (compresiva), Falla de Desgarre (rumbo).
2. **Hipocentro y Epicentro**:
   - Hipocentro (foco subterráneo) pulsante con profundidad ajustable (10 a 70 km).
   - Epicentro en la superficie con marcadores concéntricos y columna ortogonal de enlace vertical.
3. **Mecánica Ondulatoria y Retícula de Partículas**:
   - Frentes de onda esféricos expansivos emanando del foco tras la ruptura.
   - Retícula de partículas animada que reproduce fielmente el movimiento físico de la roca:
     - **Ondas P**: Compresión y dilatación longitudinal en la dirección de propagación (paralela: ∥).
     - **Ondas S**: Cizallamiento transversal perpendicular a la propagación (⟂). Solo viajan en sólidos.
     - **Ondas Rayleigh**: Movimiento elíptico retrógrado vertical (olas superficiales).
     - **Ondas Love**: Cizalla horizontal pura en superficie.
4. **Sismograma Educativo en Tiempo Real**:
   - Traza sismográfica continua que muestra el ruido de fondo, arribo de la Onda P, intervalo $S-P$ ($\Delta t$), arribo de la Onda S, ondas superficiales de máxima amplitud y la coda.
5. **Diferenciación Fundamental: Magnitud vs. Intensidad**:
   - Explicación de la escala de Magnitud de Momento ($M_w$, cuantitativa, energía liberada única) frente a la escala de Mercalli Modificada (MMI, cualitativa, daño local variable).
6. **Cuestionario Formativo**:
   - 5 preguntas interactivas con explicaciones geofísicas detalladas.

## Ejecución Local
```bash
node serve.js
```
Acceder en el navegador: `http://localhost:8143`

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
