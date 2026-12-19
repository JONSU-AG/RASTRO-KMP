# Laboratorio Virtual de Titulación Ácido-Base 3D

Recurso educativo tridimensional interactivo para la enseñanza de volumetría química analítica, curvas de neutralización, detección de puntos de equivalencia y comportamiento de indicadores ácido-base.

## Características Principales

1. **Aparato Volumétrico 3D Completo**:
   - Soporte universal con varilla cromada, nuez y pinza de bureta.
   - Bureta graduada de 50 mL con robinete giratorio y descenso dinámico de la columna de solución valorante ($NaOH$).
   - Matraz Erlenmeyer de 250 mL con solución de analito ($HCl$), incremento de volumen y viraje cromático continuo.
   - Agitador magnético con pastilla giratoria de teflón.
   - Generación y física de gotas que caen desde el pico gotero al matraz.
2. **Cálculo Físico-Químico Exacto**:
   - Modelado matemático riguroso según la estequiometría de reacción.
   - En $V_b = 25.00\text{ mL}$, el punto de equivalencia para $HCl + NaOH$ se sitúa estrictamente en $pH = 7.00$.
   - Salto de titulación: incremento brusco de pH desde ~3.7 a ~10.3 con solo 0.1 mL de exceso.
   - Soporte para ácido débil ($CH_3COOH + NaOH$) demostrando el punto de equivalencia alcalino ($pH \approx 8.72$) debido a hidrólisis del ion acetato.
3. **Curva Sigmoide en Tiempo Real**: Gráfico 2D en Canvas con ejes $pH$ vs $V_b$, franjas de viraje de indicador sombreadas, punto de equivalencia teórico resaltado y marcador de avance dinámico.
4. **Indicadores Seleccionables**: Fenolftaleína, Azul de Bromotimol y Naranja de Metilo.
5. **Dosificación Flexible**: Adiciones gota a gota (+0.05 mL), incrementos rápidos (+0.5 mL, +1.0 mL, +5.0 mL), titulación continua automatizada y reinicio.
6. **Accesibilidad**: Síntesis de voz (TTS) para lectura de datos y alternancia de etiquetas 3D proyectadas.

## Ejecución Local

```bash
# Iniciar servidor
node serve.js
# Acceso en el navegador
http://localhost:8116
```

## Pruebas Automatizadas (CDP)

```bash
node tests/automated-test.js
```
- Cobertura de pruebas: 20/20 (100%).
- Capturas de pantalla generadas en `tests/screenshots/`.
