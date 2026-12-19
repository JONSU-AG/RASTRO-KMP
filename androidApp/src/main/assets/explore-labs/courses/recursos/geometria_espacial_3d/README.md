# Geometría Espacial 3D - Recurso Educativo Interactivo

Visualizador interactivo 3D para el estudio y cálculo métrico de poliedros regulares, prismas, pirámides y cuerpos de revolución, con desarrollo plano 2D en tiempo real.

Desarrollado por **JOHJNA** para la plataforma **RASTRO**.

## Sólidos Representados
1. **Cubo (Hexaedro Regular):** Arista $a$, $V = a^3$, $A_T = 6a^2$, diagonal $d = a\sqrt{3}$.
2. **Prisma Hexagonal Regular:** Lado $a$, altura $h$, $V = \frac{3\sqrt{3}}{2} a^2 h$, $A_L = 6ah$.
3. **Pirámide Cuadrangular Regular:** Lado $a$, altura $h$, apotema $ap$, $V = \frac{1}{3} a^2 h$.
4. **Cilindro Circular Recto:** Radio $r$, altura $h$, $V = \pi r^2 h$, $A_L = 2\pi rh$.
5. **Cono Circular Recto:** Radio $r$, altura $h$, generatriz $g = \sqrt{r^2 + h^2}$, $V = \frac{1}{3}\pi r^2 h$.
6. **Esfera:** Radio $r$, $V = \frac{4}{3}\pi r^3$, $A = 4\pi r^2$.
7. **Tronco de Cono:** Radio mayor $R$, menor $r$, altura $h$, generatriz $g$, $V = \frac{1}{3}\pi h (R^2 + r^2 + Rr)$.
8. **Tronco de Pirámide Cuadrangular:** Base mayor $A$, menor $a$, altura $h$, apotema $ap$, $V = \frac{1}{3} h (A^2 + a^2 + Aa)$.

## Características Interactivas
- Controles de órbita 3D (rotación libre, zoom, paneo).
- Deslizadores dinámicos para modificar dimensiones paramétricas en tiempo real.
- Visualizador en Canvas 2D del **Desarrollo Plano** desplegado de cada cuerpo.
- Cálculo automático de Volumen ($V$), Área Total ($A_T$), Área Lateral ($A_L$) y Área de la Base ($A_B$).
- Cotas y etiquetas 3D proyectadas en pantalla.
- Síntesis de voz (TTS) para explicaciones en español.

## Ejecución
```bash
node serve.js
```
Acceso en el navegador: [http://localhost:8111](http://localhost:8111)

## Pruebas Automatizadas
```bash
node tests/automated-test.js
```
Puerto de prueba: `8128` | Puerto CDP: `9258`. 20/20 pruebas superadas (100% de éxito).
