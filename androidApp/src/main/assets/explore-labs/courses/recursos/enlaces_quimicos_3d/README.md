# Enlaces Químicos y Geometría Molecular 3D - Recurso Educativo

Recurso educativo tridimensional independiente, científicamente riguroso e interactivo que modela los tipos fundamentales de enlace químico (**Iónico, Covalente Polar, Covalente Apolar, Covalente Doble y Metálico**) junto con las **geometrías moleculares VSEPR** y la **polaridad vectorial de dipolo**, utilizando **Three.js** y **WebGL**.

Desarrollado por **JOHJNA** como parte de la colección de recursos educativos de ciencias físicas y químicas.

---

## Modelos y Enlaces Representados

1. **Enlace Covalente Polar ($H_2O$ - Agua):**
   - Geometría molecular **Angular** ($104.5\text{°}$).
   - Dos pares de electrones solitarios que comprimen el ángulo de enlace.
   - Polaridad neta ($\mu = 1.85\text{ D}$) con vector dipolar resultante apuntando hacia el oxígeno ($\delta^-$).
2. **Enlace Iónico ($NaCl$ - Cloruro de Sodio):**
   - Transferencia neta de electrones por marcada diferencia de electronegatividad ($\Delta\chi = 2.23$).
   - Atracción electrostática omnidireccional entre catión sodio ($Na^+$, $102\text{ pm}$) y anión cloruro ($Cl^-$, $181\text{ pm}$).
   - Líneas de campo de fuerza electrostática.
3. **Enlace Covalente No Polar ($CH_4$ - Metano):**
   - Geometría molecular **Tetraédrica Regular** ($109.5\text{°}$).
   - Cuatro enlaces $C-H$ simétricos con hibridación $sp^3$.
   - Momento dipolar nulo ($\mu = 0\text{ D}$) debido a la simetría espacial de cancelación.
4. **Covalente Doble y Geometría Lineal ($CO_2$ - Dióxido de Carbono):**
   - Geometría **Lineal** ($180\text{°}$).
   - Dobles enlaces $C=O$ ($\sigma + \pi$).
   - Cancelación vectorial de los dos dipolos opuestos ($\mu_{\text{neto}} = 0\text{ D}$), demostrando que una molécula con enlaces polares puede ser globalmente apolar.
5. **Enlace Metálico (Red de Cobre y "Mar de Electrones"):**
   - Red tridimensional de cationes metálicos fijos ($Cu^{2+}$).
   - Gas o "mar" deslocalizado de electrones de Fermi en continuo movimiento estocástico y conductivo.
   - Explica conductividad eléctrica, conductividad térmica, ductilidad y maleabilidad.

---

## Características de Interacción

- **Selector Rápido de Moléculas y Enlaces:** Acceso directo a $H_2O$, $NaCl$, $CH_4$, $CO_2$ y Enlace Metálico.
- **HUD Científico:** Parámetros inmediatos de fórmula, tipo de enlace, geometría VSEPR, polaridad y $\Delta\chi$.
- **Raycasting 3D:** Selección interactiva de átomos y enlaces para consultar su ficha educativa.
- **Etiquetas 3D Externas y Directrices SVG:** Conexión gráfica fluida y adaptable.
- **Ficha Educativa con Síntesis de Voz (TTS):** Explicación teórica y aplicaciones prácticas narradas en español.
- **Diseño Adaptativo Móvil:** Controles compactos y panel inferior optimizado para teléfonos y tabletas.

---

## Ejecución Local

Para levantar el servidor local:
```bash
node enlaces_quimicos_3d/serve.js
```
Abre en tu navegador: [http://localhost:8095/](http://localhost:8095/)

Para ejecutar la suite de pruebas automatizadas:
```bash
node enlaces_quimicos_3d/tests/automated-test.js
```
