# Atribuciones y Licencias — Capas de la Atmósfera 3D

Este recurso interactivo en 3D ha sido desarrollado conforme a los estándares de la OACI (Organización de Aviación Civil Internacional) y los modelos de atmósfera estándar de la NOAA/NASA/USAF para la biblioteca científica RASTRO.

## 1. Código Fuente Propio
- **Autor**: JOHJNA (Especialista en recursos educativos interactivos 3D, Three.js y WebGL)
- **Licencia**: MIT License
- **Uso**: Libre modificación, integración en plataformas web y uso educativo/comercial sin royalties.

## 2. Bibliotecas de Terceros
- **Three.js (r128)**
  - Archivo: `vendor/three.min.js`
  - Licencia: MIT License (Copyright © 2010-2026 Three.js Authors)
  - Repositorio oficial: https://github.com/mrdoob/three.js/
- **OrbitControls.js**
  - Archivo: `vendor/OrbitControls.js`
  - Licencia: MIT License (Copyright © 2010-2026 Three.js Authors)

## 3. Fundamentos Físicos y Meteorológicos
- Datos atmosféricos basados en el modelo *U.S. Standard Atmosphere (1976)* y la *Atmósfera Estándar Internacional (ISA)*:
  - Perfil vertical térmico con inversión estratosférica y termosférica.
  - Representación de las fronteras atmosféricas (tropopausa, estratopausa, mesopausa, termopausa) como transiciones difusas con gradientes de densidad, sin fronteras físicas sólidas.
  - Fenómenos físicos reales: absorción UV por la capa de ozono, desintegración por fricción de meteoroides mesosféricos, colisiones del viento solar generadoras de auroras boreales y órbita de la Estación Espacial Internacional (ISS).
