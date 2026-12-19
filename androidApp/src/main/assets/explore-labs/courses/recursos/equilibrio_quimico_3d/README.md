# Equilibrio Químico y Principio de Le Châtelier 3D

Simulación interactiva tridimensional del sistema reversible gaseoso $N_2O_4(g) \rightleftharpoons 2 NO_2(g)$ con visualización estricta de cinética dinámica ($v_d = v_i > 0$) y perturbaciones termodinámicas de Le Châtelier.

## Características Principales

1. **Cámara de Reacción 3D**:
   - Cilindro de vidrio sellado con pistón superior móvil para modificar el volumen $V$.
   - Manómetro analógico lateral con aguja indicadora de presión total $P = \frac{n_{\text{tot}} R T}{V}$.
   - Camisa térmica inferior con respuesta cromática luminosa según enfriamiento o calentamiento.
   - Gas volumétrico interior cuyo color y opacidad varían suavemente entre amarillo muy claro / casi transparente ($N_2O_4$) y marrón-rojizo denso ($NO_2$).
2. **Equilibrio Dinámico Estricto**:
   - Visualización y demostración pedagógica de que el equilibrio **no es un estado congelado ni detenido**.
   - Moléculas en 3D individuales en colisión continua: disociación $N_2O_4 \rightarrow 2 NO_2$ y dimerización $2 NO_2 \rightarrow N_2O_4$ a tasas exactamente balanceadas ($v_{\text{directa}} = v_{\text{inversa}} > 0$).
3. **Principio de Le Châtelier Interactivo**:
   - **Temperatura**: Reacción directa endotérmica ($\Delta H^\circ = +57.2\text{ kJ/mol}$). Calentar favorece la formación de $NO_2$ (marrón oscuro) elevando $K_c$. Enfriar favorece la formación de $N_2O_4$ (incoloro) reduciendo $K_c$.
   - **Volumen / Presión**: Comprimir mediante el pistón incrementa la presión, desplazando el equilibrio hacia donde hay menos moles gaseosos ($N_2O_4$, 1 mol vs 2 mol).
   - **Concentración**: Inyección de reactivo ($N_2O_4$) o producto ($NO_2$) con cálculo en tiempo real del cociente de reacción $Q_c$ frente a $K_c$.
4. **Gráficos Cinéticos 2D en Tiempo Real**:
   - Evolución temporal de concentraciones $[N_2O_4]$ y $[NO_2]$.
   - Evolución temporal de velocidades de reacción $v_d$ y $v_i$, demostrando su convergencia al valor común no nulo.
5. **Accesibilidad**: Síntesis de voz (TTS) y alternancia de etiquetas explicativas 3D proyectadas.

## Ejecución Local

```bash
# Iniciar servidor
node serve.js
# Acceso en el navegador
http://localhost:8117
```

## Pruebas Automatizadas (CDP)

```bash
node tests/automated-test.js
```
- Cobertura de pruebas: 17/17 (100%).
- Capturas de pantalla generadas en `tests/screenshots/`.
