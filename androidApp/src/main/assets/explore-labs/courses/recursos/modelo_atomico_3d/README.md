# Modelo Atómico Interactivo 3D - Recurso Educativo

Recurso educativo tridimensional interactivo y científicamente riguroso que modela la **estructura nuclear y cuántica del átomo**, distinguiendo con precisión la **nube de probabilidad electrónica (|ψ|²)** moderna de la mecánica cuántica frente a los **niveles de energía cuantizados del modelo histórico de Bohr**, utilizando **Three.js** y **WebGL**.

Desarrollado por **JOHJNA** como parte de la colección de recursos educativos de ciencias físicas y químicas.

---

## Estructuras y Conceptos Científicos Modelados

1. **Núcleo Atómico Denso:**
   - Empaquetamiento espacial compacto de nucleones (protones y neutrones) en un radio de escala femtométrica ($10^{-15}\text{ m}$).
   - **Protones ($p^+$):** Carga $+1e$, masa $1.007\text{ u}$, determinan el **Número Atómico ($Z$)** y la identidad química del elemento.
   - **Neutrones ($n^0$):** Carga neutra, masa $1.008\text{ u}$, estabilizan el núcleo mediante la fuerza nuclear fuerte.
2. **Número Másico ($A = Z + N$), Isótopos y Radiactividad:**
   - Ajuste interactivo de neutrones para formar isótopos estables y radioisótopos (e.g. Carbono-12, 13 y 14; Hidrógeno Protio, Deuterio y Tritio).
3. **Electrones de Valencia, Estados de Oxidación e Iones:**
   - Ganancia o pérdida de electrones corticales para formar **cationes** (e.g. $\text{Na}^+$) y **aniones** (e.g. $\text{Cl}^-$, $\text{O}^{2-}$), con cálculo en tiempo real de la carga neta y la configuración electrónica ($1s^2 2s^2 2p^6...$).
4. **Nube Cuántica de Probabilidad (Schrödinger - Born, por defecto):**
   - Distribución volumétrica de probabilidad $|\psi|^2$ mediante nubes estocásticas.
   - Orbital $1s$ con simetría esférica.
   - Orbitales $2p$ bilobulados ortogonales orientados a lo largo de los ejes $X, Y, Z$.
   - Énfasis didáctico: el electrón carece de órbita determinista fija debido al Principio de Incertidumbre de Heisenberg.
5. **Modelo Histórico de Niveles de Bohr (Modo Comparativo):**
   - Visualización esquemática de órbitas cuantizadas concéntricas con advertencia científica explícita de que son niveles energéticos de un modelo superado, no trayectorias físicas reales.
6. **Línea de Tiempo Comparativa de Modelos Atómicos:**
   - Dalton (1803) $\rightarrow$ Thomson (1897) $\rightarrow$ Rutherford (1911) $\rightarrow$ Bohr (1913) $\rightarrow$ Mecánica Cuántica (1926-presente).

---

## Ejecución Local

Para iniciar el servidor local:
```bash
node modelo_atomico_3d/serve.js
```
Acceso en el navegador: [http://localhost:8093/](http://localhost:8093/)

Para ejecutar las pruebas automatizadas (CDP):
```bash
node modelo_atomico_3d/tests/automated-test.js
```
