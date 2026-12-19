# Geometría Molecular 3D y Teoría RPECV (VSEPR)

Recurso educativo interactivo tridimensional para la enseñanza de la química estructural, geometría molecular y la teoría de repulsión de pares de electrones de la capa de valencia (RPECV / VSEPR).

Desarrollado por **JOHJNA**.

## Características Científicas y Técnicas

1. **7 Geometrías Moleculares Fundamentales:**
   - **Lineal ($AX_2$):** Ejemplo $BeCl_2$, ángulo de enlace $180^\circ$, hibridación $sp$.
   - **Angular ($AX_2E_2$):** Ejemplo $H_2O$, ángulo de enlace $104.5^\circ$ por repulsión de dos pares solitarios, hibridación $sp^3$.
   - **Trigonal Plana ($AX_3$):** Ejemplo $BF_3$, ángulo de enlace coplanar $120^\circ$, hibridación $sp^2$.
   - **Piramidal Trigonal ($AX_3E$):** Ejemplo $NH_3$, ángulo de enlace $107^\circ$ por compresión de un par solitario, hibridación $sp^3$.
   - **Tetraédrica ($AX_4$):** Ejemplo $CH_4$, ángulo de enlace $109.5^\circ$, hibridación $sp^3$.
   - **Bipiramidal Trigonal ($AX_5$):** Ejemplo $PCl_5$, ángulos $90^\circ$ (axial-ecuatorial) y $120^\circ$ (ecuatorial-ecuatorial), hibridación $sp^3d$.
   - **Octaédrica ($AX_6$):** Ejemplo $SF_6$, ángulo de enlace uniforme $90^\circ$, hibridación $sp^3d^2$.

2. **Visualización de Pares de Electrones Solitarios (Lone Pairs):**
   - Lóbulos translúcidos con micro-esferas electrónicas para hacer tangible el concepto abstracto de nube de densidad electrónica no enlazante.
   - Conmutador activo para comparar la geometría de los electrones vs. la geometría molecular observada experimentalmente.

3. **Interactividad y Pedagogía:**
   - Rotación libre 3D, paneo y zoom orbital con Three.js.
   - Selección por raycasting de átomos individuales, enlaces y pares solitarios.
   - Panel de información educativa con síntesis de voz (Web Speech API).
   - HUD con fórmulas moleculares, hibridaciones y número estérico (NE).
   - Modal explicativo con la jerarquía de repulsión de Gillespie-Nyholm ($LP-LP > LP-BP > BP-BP$).

## Ejecución Local

Para iniciar el servidor educativo local en el puerto **8103**:

```bash
node serve.js
```

Abrir en el navegador: `http://127.0.0.1:8103`

## Pruebas Automatizadas (CDP)

El recurso cuenta con una suite completa de pruebas automatizadas sobre Chrome DevTools Protocol:

```bash
node tests/automated-test.js
```
