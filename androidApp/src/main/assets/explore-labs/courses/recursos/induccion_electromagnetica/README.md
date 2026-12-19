# Inducción Electromagnética 3D (Leyes de Faraday y Lenz)

Recurso educativo tridimensional e interactivo que modela rigurosamente el fenómeno de la inducción electromagnética: el movimiento relativo entre un imán de barra y una bobina conductora, la variación temporal del flujo magnético ($\Phi_B$), la generación de fuerza electromotriz ($\mathcal{E}$) y la oposición según la Ley de Lenz.

Desarrollado por **JOHJNA**.

## Características Científicas y Técnicas

1. **Simulación Dinámica de Ley de Faraday:**
   - Ecuación fundamental: $\mathcal{E} = -N \frac{d\Phi_B}{dt}$.
   - Modificación interactiva del número de espiras ($N \in [2, 16]$) con regeneración paramétrica de la hélice de cobre en tiempo real.
   - Cálculo analítico continuo del flujo magnético dipolar y su derivada temporal instantánea $d\Phi_B / dt$.
   - Galvanómetro / voltímetro 3D cuya aguja oscila en respuesta al signo y magnitud de la FEM inducida.

2. **Demostración Rigurosa de la Ley de Lenz:**
   - Inversión de polaridad del imán ($N\text{-}S \leftrightarrow S\text{-}N$).
   - Representación del principio de oposición: al acercar el polo Norte, la cara de la bobina genera un polo Norte repulsivo; al alejarlo, genera un polo Sur atractivo.

3. **Diferenciación Conceptual y Práctica: FEM ($\mathcal{E}$) vs. Corriente ($I$):**
   - Conmutador de circuito (Cerrado vs. Abierto).
   - En **circuito abierto** ($R \rightarrow \infty$), la FEM inducida $\mathcal{E}$ se genera y mide en el voltímetro con el movimiento del imán, pero la corriente $I = \mathcal{E} / R$ es estrictamente cero y la bombilla permanece apagada.
   - En **circuito cerrado**, la corriente fluye según la Ley de Ohm e ilumina la bombilla incandescente proporcionalmente a la potencia disipada $I^2 R$.

## Ejecución Local

Para iniciar el servidor educativo en el puerto **8108**:

```bash
node serve.js
```

Abrir en el navegador: `http://127.0.0.1:8108`

## Pruebas Automatizadas (CDP)

El recurso cuenta con una batería completa de pruebas automatizadas sobre Chrome DevTools Protocol:

```bash
node tests/automated-test.js
```
