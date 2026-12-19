# Campo Magnético 3D e Interacciones Electromagnéticas

Recurso educativo tridimensional e interactivo que modela rigurosamente el campo magnético $\vec{B}$, las líneas de fuerza vectoriales y su interacción con una brújula móvil para tres configuraciones clásicas: Imán de Barra (Dipolo), Conductor Rectilíneo y Solenoide.

Desarrollado por **JOHJNA**.

## Características Científicas y Técnicas

1. **Tres Configuraciones Electromagnéticas Fundamentales:**
   - **Imán de Barra (Dipolo Magnético):** Polos Norte y Sur diferenciados cromáticamente, líneas de campo cerradas (salen del Norte y entran al Sur en el exterior; continúan de Sur a Norte en el interior) y decaimiento dipolar $\propto 1/r^3$.
   - **Conductor Rectilíneo (Ley de Biot-Savart):** Corriente continua $I$, líneas de campo en circunferencias concéntricas según la regla de la mano derecha y decaimiento radial $\propto 1/r$.
   - **Solenoide (Bobina Helicoidal):** Superposición de espiras con campo interior prácticamente uniforme y axial, y lazos exteriores de retorno dipolar.

2. **Brújula Magnética Interactiva Móvil:**
   - Aguja pivotante de baja fricción que se orienta en tiempo real según el vector inducción magnética local $\vec{B}(x, y, z)$.
   - Controles de traslación en el plano $XZ$ (sliders y arrastre con ratón).
   - Lectura cuantitativa en HUD de la magnitud del campo en miliTeslas (mT) y ángulo de orientación cardinal.

3. **Rigor Pedagógico: Naturaleza de las Líneas de Campo:**
   - Modal explicativo que clarifica que las líneas de campo son modelos geométricos y herramientas teóricas de Faraday, no hilos u objetos físicos materiales.
   - Ilustración de la Ley de Gauss del magnetismo ($\nabla \cdot \vec{B} = 0$) y la inexistencia de monopolos magnéticos aislados.

## Ejecución Local

Para iniciar el servidor educativo en el puerto **8107**:

```bash
node serve.js
```

Abrir en el navegador: `http://127.0.0.1:8107`

## Pruebas Automatizadas (CDP)

El recurso cuenta con una batería completa de pruebas automatizadas sobre Chrome DevTools Protocol:

```bash
node tests/automated-test.js
```
