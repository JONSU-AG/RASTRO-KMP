# Escala de pH e Indicadores Químicos 3D

Recurso interactivo tridimensional para la enseñanza de la escala de pH, la concentración molar de iones hidronio $[H_3O^+]$ e hidróxido $[OH^-]$, y el comportamiento cromático de indicadores ácido-base.

## Características Principales

1. **Escala Logarítmica Real**: Representación estricta de $pH = -\log_{10}[H_3O^+]$ y $pOH = -\log_{10}[OH^-]$ con $pH + pOH = 14.00$ a 25 °C.
2. **Visualización Iónica Tridimensional**: Vaso de precipitados en Three.js con iones de hidronio (rojos) e hidróxido (cian) cuya densidad y movimiento browniano reflejan la relación de concentraciones molares.
3. **Indicadores Ácido-Base Configurables**:
   - Indicador Universal (gradiente continuo pH 0 - 14).
   - Tornasol (viraje 4.5 - 8.3: rojo a azul).
   - Fenolftaleína (viraje 8.2 - 10.0: incoloro a fucsia).
   - Azul de Bromotimol (viraje 6.0 - 7.6: amarillo a azul).
4. **14 Soluciones Cotidianas y de Laboratorio**: Acceso rápido con presets desde ácido clorhídrico 1M (pH 0.0), jugo gástrico (1.5), limón (2.2), café (5.0), leche (6.5), agua pura (7.0), sangre (7.4), bicarbonato (8.4), lejía (12.5), hasta hidróxido de sodio 1M (14.0).
5. **Rigor Fisicoquímico**: Aclaración sobre la dependencia de la constante del producto iónico del agua ($K_w$) con la temperatura (autoionización endotérmica; a 60 °C, $K_w = 9.6 \times 10^{-14}$ y el agua neutra tiene $pH \approx 6.51$).
6. **Accesibilidad y Audio**: Soporte de síntesis de voz (TTS) para lectura de datos y alternancia de etiquetas flotantes 3D proyectadas.

## Ejecución Local

```bash
# Iniciar servidor
node serve.js
# Acceso en el navegador
http://localhost:8115
```

## Pruebas Automatizadas (CDP)

```bash
node tests/automated-test.js
```
- Cobertura de pruebas: 18/18 (100%).
- Capturas de pantalla generadas en `tests/screenshots/`.
