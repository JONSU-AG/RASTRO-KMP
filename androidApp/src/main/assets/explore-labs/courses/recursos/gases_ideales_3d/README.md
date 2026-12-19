# Gases Ideales 3D - Recurso Educativo Interactivo

Recurso tridimensional e interactivo para la enseñanza de la termodinámica clásica y la teoría cinético-molecular de los gases ideales.

Desarrollado por **JOHJNA** para la plataforma **RASTRO**.

## Características
1. **Contenedor con Pistón Móvil 3D**:
   - Altura del pistón conectada físicamente al volumen $V$.
   - Manómetro analógico de aguja con lectura de presión $P$ en atm y kPa.
   - Termómetro con columna de fluido dinámico sensible a la temperatura $T$.
2. **Simulación de Partículas Cinéticas**:
   - Esferas 3D rebotando elásticamente contra paredes y pistón.
   - Velocidad cuadrática media $v_{\text{rms}}$ escalada con $\sqrt{T}$.
   - Código de colores cromático según temperatura (azul frío, ámbar templado, rojo caliente).
3. **Leyes Termodinámicas Experimentales**:
   - **General ($PV = nRT$)**: Variación libre de todas las variables.
   - **Ley de Boyle ($T = \text{cte}$)**: Relación inversa $P_1 V_1 = P_2 V_2$.
   - **Ley de Charles ($P = \text{cte}$)**: Relación directa $V_1 / T_1 = V_2 / T_2$ con expansión/contracción del pistón.
   - **Ley de Gay-Lussac ($V = \text{cte}$)**: Relación directa $P_1 / T_1 = P_2 / T_2$ a volumen fijo.
4. **Diagramas Termodinámicos en Tiempo Real**:
   - Gráfico 2D en Canvas con curvas isotermas ($P-V$), isobaras ($V-T$) o isócoras ($P-T$).
   - Marcador interactivo del punto de operación $(x, y)$.
5. **Los 5 Postulados de la Teoría Cinética**:
   - Modal interactivo con explicaciones detalladas y rigurosas.
6. **Accesibilidad y Audio**:
   - Síntesis de voz (TTS) para explicaciones en español.

## Ejecución
```bash
node serve.js
```
Acceder en el navegador: [http://localhost:8109](http://localhost:8109)

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
Puerto de prueba: `8126` | Puerto CDP: `9256`. 18/18 pruebas (100% éxito).
