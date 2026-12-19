/**
 * Base de Datos Científica del Sistema Solar 3D
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

const SOLAR_DATA = {
  scaleNote: 'Nota sobre Escalas: Las distancias interplanetarias reales superan en varios órdenes de magnitud el diámetro de los cuerpos. Si el Sol midiera 1 metro, la Tierra sería una esfera de 9 mm a 107 metros de distancia. Este modelo emplea una escala visual adaptada con radios relativos calibrados para permitir la observación didáctica simultánea de planetas y órbitas.',

  bodies: [
    {
      id: 'sun',
      name: 'El Sol',
      type: 'Estrella enana amarilla (Espectro G2V)',
      color: 0xffaa00,
      emissive: 0xff8800,
      radiusVisual: 2.8,
      realDiameter: '1,392,700 km (109 veces la Tierra)',
      realDistance: '0 km (Centro gravitatorio)',
      orbitalPeriod: '230 millones de años (Órbita galáctica)',
      rotationalPeriod: '25 a 35 días terrestres (Rotación diferencial)',
      surfaceTemp: '5,500 °C en fotosfera (15,000,000 °C en el núcleo)',
      mass: '1.989 × 10³⁰ kg (99.86% de la masa del sistema solar)',
      composition: '73.4% Hidrógeno, 25.0% Helio, trazas de O, C, Fe, Ne',
      description: 'Estrella central del sistema planetario que proporciona la energía que sustenta la vida en la Tierra mediante fusión termonuclear (cadena protón-protón) en su núcleo.',
      keyFact: 'Cada segundo, el núcleo del Sol fusiona 600 millones de toneladas de hidrógeno en helio, liberando una energía equivalente a miles de millones de bombas atómicas.'
    },
    {
      id: 'mercury',
      name: 'Mercurio',
      type: 'Planeta rocoso / Telúrico',
      color: 0xa8a8a8,
      radiusVisual: 0.38,
      orbitRadiusVisual: 5.2,
      orbitSpeed: 4.15, // Velocidad angular relativa
      rotationSpeed: 0.05,
      realDiameter: '4,879 km',
      realDistance: '57.9 millones de km (0.39 UA)',
      orbitalPeriod: '88 días terrestres',
      rotationalPeriod: '58.6 días terrestres (Resonancia 3:2)',
      surfaceTemp: '-180 °C a +430 °C (Amplitud térmica extrema)',
      mass: '3.30 × 10²³ kg (0.055 masas terrestres)',
      composition: 'Núcleo de hierro masivo (70% de su radio), manto rocoso',
      description: 'El planeta más pequeño del sistema solar y el más cercano al Sol. Carece de atmósfera sustancial para retener calor, lo que genera las mayores oscilaciones térmicas día/noche.',
      keyFact: 'Su enorme núcleo metálico ocupa más del 70% de su radio total, sugiriendo que un impacto proto-planetario gigante despojó gran parte de su manto rocoso primitivo.'
    },
    {
      id: 'venus',
      name: 'Venus',
      type: 'Planeta rocoso / Telúrico',
      color: 0xe3bb76,
      radiusVisual: 0.75,
      orbitRadiusVisual: 7.4,
      orbitSpeed: 1.62,
      rotationSpeed: -0.015, // Rotación retrógrada
      realDiameter: '12,104 km (0.95 Tierras)',
      realDistance: '108.2 millones de km (0.72 UA)',
      orbitalPeriod: '224.7 días terrestres',
      rotationalPeriod: '243 días terrestres (Retrógrado)',
      surfaceTemp: '465 °C (El más caliente del sistema solar)',
      mass: '4.87 × 10²⁴ kg (0.815 masas terrestres)',
      composition: 'Atmósfera densa: 96.5% CO₂, 3.5% N₂, nubes de H₂SO₄',
      description: 'Gemelo de la Tierra en tamaño pero con un efecto invernadero desbocado que mantiene una presión superficial aplastante de 92 atmósferas y lluvias de ácido sulfúrico.',
      keyFact: 'Gira sobre su eje al revés (de este a oeste) y su día (243 días) es más largo que su año orbital (225 días).'
    },
    {
      id: 'earth',
      name: 'La Tierra',
      type: 'Planeta rocoso / Telúrico',
      color: 0x2277cc,
      radiusVisual: 0.8,
      orbitRadiusVisual: 10.2,
      orbitSpeed: 1.0,
      rotationSpeed: 1.0,
      axialTilt: 23.44, // Inclinación axial en grados
      realDiameter: '12,742 km',
      realDistance: '149.6 millones de km (1.00 UA)',
      orbitalPeriod: '365.25 días',
      rotationalPeriod: '23 horas, 56 minutos, 4 segundos',
      surfaceTemp: 'Media global de +15 °C (-89 °C a +58 °C)',
      mass: '5.972 × 10²⁴ kg',
      composition: 'Corteza de silicatos, manto rocoso, núcleo de Fe-Ni; 71% agua superficial',
      description: 'El único cuerpo astronómico conocido con vida confirmada y agua líquida superficial permanente, protegido por una atmósfera con 21% de oxígeno y una fuerte magnetosfera.',
      keyFact: 'Posee una Luna desproporcionadamente grande respecto a su tamaño, cuya atracción gravitatoria estabiliza la inclinación axial terrestre, permitiendo climas y estaciones estables.'
    },
    {
      id: 'mars',
      name: 'Marte',
      type: 'Planeta rocoso / Telúrico',
      color: 0xc1440e,
      radiusVisual: 0.52,
      orbitRadiusVisual: 13.5,
      orbitSpeed: 0.53,
      rotationSpeed: 0.97,
      axialTilt: 25.19,
      realDiameter: '6,779 km (0.53 Tierras)',
      realDistance: '227.9 millones de km (1.52 UA)',
      orbitalPeriod: '687 días terrestres (1.88 años)',
      rotationalPeriod: '24 horas, 37 minutos (1 sol)',
      surfaceTemp: '-63 °C de media (-140 °C a +20 °C)',
      mass: '6.42 × 10²³ kg (0.107 masas terrestres)',
      composition: 'Suelo rico en óxidos de hierro (regolito herrumbroso), atmósfera tenue de CO₂',
      description: 'El "Planeta Rojo", hogar del volcán más colosal del sistema solar (Monte Olimpo, 22 km de altura) y de valles fluviales secos que revelan un pasado con agua líquida abundante.',
      keyFact: 'Sus dos pequeñas lunas, Fobos y Deimos, son asteroides capturados. Fobos orbita tan cerca que en unos 50 millones de años colisionará o se desintegrará formando un anillo.'
    },
    {
      id: 'jupiter',
      name: 'Júpiter',
      type: 'Gigante gaseoso',
      color: 0xb07f35,
      radiusVisual: 1.85,
      orbitRadiusVisual: 18.5,
      orbitSpeed: 0.084,
      rotationSpeed: 2.4, // Rotación ultra-rápida (10h)
      realDiameter: '139,820 km (11 veces la Tierra)',
      realDistance: '778.5 millones de km (5.20 UA)',
      orbitalPeriod: '11.86 años terrestres',
      rotationalPeriod: '9 horas, 55 minutos',
      surfaceTemp: '-110 °C en la cima de nubes',
      mass: '1.898 × 10²⁷ kg (318 Tierras, 2.5 veces todos los demás planetas juntos)',
      composition: '90% Hidrógeno, 10% Helio, núcleo rocoso denso rodeado de hidrógeno metálico',
      description: 'El rey de los planetas, actúa como escudo gravitatorio del sistema solar interior atrapando o desviando cometas y asteroides.',
      keyFact: 'La Gran Mancha Roja es un anticiclón titánico mayor en tamaño que la Tierra que lleva activo y observándose de forma ininterrumpida durante más de 350 años.'
    },
    {
      id: 'saturn',
      name: 'Saturno',
      type: 'Gigante gaseoso con anillos',
      color: 0xe2bf7d,
      radiusVisual: 1.55,
      orbitRadiusVisual: 23.5,
      orbitSpeed: 0.034,
      rotationSpeed: 2.2,
      axialTilt: 26.73,
      hasRings: true,
      realDiameter: '116,460 km (9.1 Tierras)',
      realDistance: '1,434 millones de km (9.58 UA)',
      orbitalPeriod: '29.45 años terrestres',
      rotationalPeriod: '10 horas, 33 minutos',
      surfaceTemp: '-140 °C',
      mass: '5.68 × 10²⁶ kg (95 masas terrestres)',
      composition: 'Hidrógeno, helio y agua helada; densidad media menor al agua (0.687 g/cm³)',
      description: 'Famoso por su espectacular sistema de anillos formado por incontables fragmentos de hielo y roca con espesores de apenas 10 a 100 metros.',
      keyFact: 'Saturno es el único planeta del sistema solar cuya densidad media es menor que la del agua: si existiera un océano colosal con suficiente agua, Saturno flotaría.'
    },
    {
      id: 'uranus',
      name: 'Urano',
      type: 'Gigante de hielo',
      color: 0x4b70dd,
      radiusVisual: 1.15,
      orbitRadiusVisual: 28.5,
      orbitSpeed: 0.012,
      rotationSpeed: -1.4, // Rotación retrógrada e inclinada
      axialTilt: 97.77, // Rotación casi acostada
      hasRings: true,
      realDiameter: '50,724 km (4.0 Tierras)',
      realDistance: '2,871 millones de km (19.2 UA)',
      orbitalPeriod: '84.02 años terrestres',
      rotationalPeriod: '17 horas, 14 minutos (Retrógrado)',
      surfaceTemp: '-195 °C (Mínimo de -224 °C en su tropopausa)',
      mass: '8.68 × 10²⁵ kg (14.5 masas terrestres)',
      composition: 'Manto denso de "hielos" (agua, metano, amoníaco comprimidos), núcleo rocoso',
      description: 'El planeta con la atmósfera más fría del sistema solar. Su eje de rotación está inclinado casi 98°, rodando de lado a lo largo de su órbita alrededor del Sol.',
      keyFact: 'Debido a su inclinación extrema de 98°, cada uno de sus polos experimenta 42 años de luz solar continua seguidos de 42 años de noche absoluta en cada órbita.'
    },
    {
      id: 'neptune',
      name: 'Neptuno',
      type: 'Gigante de hielo',
      color: 0x274687,
      radiusVisual: 1.1,
      orbitRadiusVisual: 33.5,
      orbitSpeed: 0.006,
      rotationSpeed: 1.5,
      axialTilt: 28.32,
      realDiameter: '49,244 km (3.86 Tierras)',
      realDistance: '4,495 millones de km (30.05 UA)',
      orbitalPeriod: '164.8 años terrestres',
      rotationalPeriod: '16 horas, 6 minutos',
      surfaceTemp: '-200 °C',
      mass: '1.02 × 10²⁶ kg (17.1 masas terrestres)',
      composition: 'Hielos de agua, metano y amoníaco; metano atmosférico que otorga su color azul índigo',
      description: 'El planeta más distante del sistema solar. Posee los vientos atmosféricos más violentos medidos en cualquier planeta, superando los 2,100 km/h.',
      keyFact: 'Fue el primer planeta descubierto mediante predicciones matemáticas: las perturbaciones en la órbita de Urano permitieron a Urbain Le Verrier calcular su posición antes de ser observado por telescopio en 1846.'
    }
  ]
};

if (typeof window !== 'undefined') {
  window.SOLAR_DATA = SOLAR_DATA;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SOLAR_DATA;
}
