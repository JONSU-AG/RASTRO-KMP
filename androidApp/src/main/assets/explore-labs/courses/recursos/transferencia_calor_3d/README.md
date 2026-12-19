# Transferencia de Calor 3D - Recurso Educativo Interactivo

Visualización interactiva y simulación tridimensional de los tres mecanismos fundamentales de propagación térmica: Conducción, Convección y Radiación.

Desarrollado por **JOHJNA** para la plataforma **RASTRO**.

## Modelos y Características
1. **Conducción Térmica (Sólidos)**:
   - Focos térmicos izquierdo ($T_1$) y derecho ($T_2$).
   - Barra conductora segmentada con gradiente térmico de color continuo.
   - Red cristalina microscópica con átomos cuyas vibraciones armónicas (fonones) aumentan de amplitud con la temperatura local.
   - Flechas dinámicas del vector flujo de calor ($\vec{q} = -k \nabla T$).
   - Botón de inversión instantánea de focos ($T_1 \leftrightarrow T_2$) demostrando la Segunda Ley de la Termodinámica.
   - Selector de materiales: Cobre ($k = 385\text{ W}/(\text{m}\cdot\text{K})$), Hierro ($k = 80\text{ W}/(\text{m}\cdot\text{K})$) y Vidrio/Aislante ($k = 0.8\text{ W}/(\text{m}\cdot\text{K})$).
2. **Convección Térmica (Fluidos)**:
   - Recipiente transparente con placa calefactora inferior y superficie de enfriamiento superior.
   - Trazadores de flujo en circulación convectiva continua (células de Rayleigh-Bénard).
   - El fluido caliente en el centro disminuye su densidad ($\rho(T)$) y asciende por empuje de Arquímedes; en la cima se enfría, aumenta su densidad y desciende por los costados.
3. **Radiación Térmica (Vacío y Ondas Electromagnéticas)**:
   - Emisor térmico esférico central en vacío.
   - Espectro de color y brillo variable según la ley de Stefan-Boltzmann ($T^4$).
   - Fotones térmicos infrarrojos y frentes de onda esféricos propagándose a la velocidad de la luz hacia el absorbedor perimétrico.
   - Selector de emisividad: Cuerpo negro ($\epsilon = 1.0$), Cerámica ($\epsilon = 0.85$), Metal pulido ($\epsilon = 0.08$).
4. **Diferenciación Conceptual Rigurosa: Calor vs Temperatura**:
   - Modal interactivo que erradica la concepción errónea de que "un cuerpo tiene calor".
   - Calor ($Q$): Energía en tránsito debida a $\Delta T$ (variable de proceso, Joules o Vatios).
   - Temperatura ($T$): Variable intensiva de estado termodinámico proporcional a la energía cinética media de las partículas ($\langle E_k \rangle = \frac{3}{2} k_B T$).
5. **Telemetría y Accesibilidad**:
   - Lectura en tiempo real de tasa de calor ($\dot{Q}$), diferencial $\Delta T$, dirección del flujo y ley aplicada.
   - Etiquetas 3D dinámicas en pantalla.
   - Síntesis de voz (TTS) para explicaciones en español.

## Ejecución
```bash
node serve.js
```
Acceder en el navegador: [http://localhost:8110](http://localhost:8110)

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
Puerto de prueba: `8127` | Puerto CDP: `9257`. 21/21 pruebas superadas (100% de éxito).
