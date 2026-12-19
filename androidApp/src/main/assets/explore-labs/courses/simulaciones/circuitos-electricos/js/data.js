/*
 * Datos y contenidos del simulador de circuitos eléctricos.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.CIRCUIT_DATA = {
  limits: {
    voltage: { min: 1, max: 50, step: 0.5, default: 9, unit: 'V' },
    res1: { min: 1, max: 100, step: 1, default: 10, unit: 'Ω' },
    res2: { min: 1, max: 100, step: 1, default: 10, unit: 'Ω' }
  },

  circuitTypes: [
    { id: 'series', label: 'Serie' },
    { id: 'parallel', label: 'Paralelo' }
  ],

  presets: [
    {
      id: 'serie-simple',
      label: 'Serie simple',
      type: 'series',
      voltage: 9,
      res1: 10,
      res2: 10,
      title: 'Dos resistencias en serie con 9 V.'
    },
    {
      id: 'paralelo-simple',
      label: 'Paralelo simple',
      type: 'parallel',
      voltage: 12,
      res1: 6,
      res2: 12,
      title: 'Dos resistencias en paralelo con 12 V.'
    },
    {
      id: 'alta-resistencia',
      label: 'Alta resistencia',
      type: 'series',
      voltage: 5,
      res1: 100,
      res2: 50,
      title: 'Corriente pequeña con resistencias grandes.'
    },
    {
      id: 'baja-resistencia',
      label: 'Baja resistencia',
      type: 'parallel',
      voltage: 24,
      res1: 4,
      res2: 8,
      title: 'Corriente grande con resistencias pequeñas.'
    }
  ],

  theory: [
    {
      title: 'Ley de Ohm',
      body: `
        <p>La ley de Ohm relaciona voltaje, corriente y resistencia en un circuito:</p>
        <p class="formula-line">V = I · R</p>
        <p>donde V es el voltaje (voltios), I es la corriente (amperios) y R es la resistencia (ohmios).</p>
        <p>Si se conoce cualquiera de dos magnitudes, se puede calcular la tercera.</p>
      `
    },
    {
      title: 'Circuitos en serie',
      body: `
        <p>En un circuito en <strong>serie</strong>, todos los componentes están conectados uno tras otro en una sola rama:</p>
        <ul>
          <li>La corriente es la misma en todas las resistencias: <strong>I = I₁ = I₂ = ...</strong></li>
          <li>El voltaje total se divide entre las resistencias: <strong>V = V₁ + V₂ + ...</strong></li>
          <li>La resistencia equivalente es la suma: <strong>R<sub>eq</sub> = R₁ + R₂ + ...</strong></li>
        </ul>
        <p>Si una resistencia se quita, el circuito se interrumpe y no circula corriente.</p>
      `
    },
    {
      title: 'Circuitos en paralelo',
      body: `
        <p>En un circuito en <strong>paralelo</strong>, los componentes están conectados entre los mismos dos nodos:</p>
        <ul>
          <li>El voltaje es el mismo en todas las ramas: <strong>V = V₁ = V₂ = ...</strong></li>
          <li>La corriente total se divide: <strong>I = I₁ + I₂ + ...</strong></li>
          <li>La resistencia equivalente es menor que la más pequeña: <strong>1/R<sub>eq</sub> = 1/R₁ + 1/R₂ + ...</strong></li>
        </ul>
        <p>Si una resistencia se quita, las demás siguen funcionando normalmente.</p>
      `
    },
    {
      title: 'Potencia eléctrica',
      body: `
        <p>La potencia eléctrica es la velocidad a la que se consume o produce energía:</p>
        <p class="formula-line">P = V · I = I² · R = V² / R</p>
        <p>La unidad de potencia es el vatio (W). En una resistencia, la potencia se disipa como calor.</p>
        <p>La potencia total del circuito es la suma de las potencias de cada resistencia.</p>
      `
    },
    {
      title: 'Resistencia equivalente',
      body: `
        <p>La resistencia equivalente es la resistencia única que produciría el mismo efecto que todo el conjunto:</p>
        <p class="formula-line">Serie:   R<sub>eq</sub> = R₁ + R₂</p>
        <p class="formula-line">Paralelo: R<sub>eq</sub> = (R₁ · R₂) / (R₁ + R₂)</p>
        <p>En paralelo, R<sub>eq</sub> es siempre menor que la resistencia individual más pequeña.</p>
      `
    }
  ]
};
