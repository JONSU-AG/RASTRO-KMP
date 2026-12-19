# Tabla Periódica Interactiva de los 118 Elementos

Recurso educativo interactivo, moderno y científicamente riguroso que reúne los **118 elementos químicos reconocidos por la IUPAC** (desde el Hidrógeno $Z=1$ hasta el Oganesón $Z=118$) desarrollado con **HTML5, CSS Grid y JavaScript Vanilla**, optimizado para ordenadores y dispositivos móviles.

Desarrollado por **JOHJNA** como parte de la colección de recursos educativos de ciencias físicas y químicas.

---

## Características y Funcionalidades

1. **Los 118 Elementos Químicos Completos:**
   - Visualización estructurada en 18 grupos y 7 periodos, con filas segregadas para las series de **Lantánidos** ($Z=57\text{-}71$) y **Actínidos** ($Z=89\text{-}103$).
   - Cada celda muestra: Número Atómico ($Z$), Símbolo químico, Nombre en español y Masa atómica (con corchetes para isótopos de elementos radiactivos sintéticos).
2. **Familias Químicas con Código Cromático:**
   - Metales Alcalinos (rojo).
   - Alcalinotérreos (naranja).
   - Metales de Transición (amarillo).
   - Metales Post-transición (verde esmeralda).
   - Metaloides / Semimetales (cian).
   - No Metales Reactivos (azul).
   - Halógenos (púrpura).
   - Gases Nobles (magenta).
   - Lantánidos (ocre).
   - Actínidos (dorado).
3. **Filtros Dinámicos e Instantáneos:**
   - **Por Familia Química:** Destaca únicamente la familia seleccionada atenuando las demás.
   - **Por Estado de Agregación a 20°C:** Sólidos, Líquidos (Bromo y Mercurio), Gases (H, N, O, F, Cl y Gases Nobles) y Sintéticos/Radiactivos.
   - **Por Bloque Orbital:** Bloques $s$, $p$, $d$ y $f$.
4. **Búsqueda en Tiempo Real:**
   - Localización instantánea mediante caja de búsqueda por símbolo (ej. `Au`), nombre (ej. `Oro`, `Oxígeno`) o número atómico (ej. `79`).
5. **Ficha Educativa Científica y Síntesis de Voz (TTS):**
   - Configuración electrónica completa.
   - Electronegatividad en la escala de Pauling.
   - Descripción del elemento, rol químico y contexto histórico.
   - Aplicaciones cotidianas e industriales de alto impacto.
   - Botón de narración por voz en español con Web Speech API.

---

## Ejecución Local

Para levantar el servidor local:
```bash
node tabla_periodica/serve.js
```
Acceso en el navegador: [http://localhost:8094/](http://localhost:8094/)

Para ejecutar las pruebas automatizadas (CDP):
```bash
node tabla_periodica/tests/automated-test.js
```
