/*
 * Datos y contenidos del simulador de movimiento circular.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.SIM_DATA = {
  limits: {
    radius: { min: 0.5, max: 10, step: 0.1, default: 2.0, unit: 'm' },
    omega: { min: 0.1, max: 8, step: 0.1, default: 1.5, unit: 'rad/s' },
    phase: { min: 0, max: 360, step: 15, default: 0, unit: '°' }
  },

  presets: [
    {
      id: 'estandar',
      label: 'Estándar',
      radius: 2.0,
      omega: 1.5,
      phase: 0,
      title: 'Radio 2 m y ω = 1,5 rad/s.'
    },
    {
      id: 'rapido',
      label: 'Giro rápido',
      radius: 1.5,
      omega: 6.0,
      phase: 0,
      title: 'Alta velocidad angular: periodo corto.'
    },
    {
      id: 'lento',
      label: 'Giro lento',
      radius: 3.0,
      omega: 0.5,
      phase: 0,
      title: 'Baja velocidad angular: periodo largo.'
    },
    {
      id: 'gran-radio',
      label: 'Gran radio',
      radius: 8.0,
      omega: 2.0,
      phase: 0,
      title: 'Radio grande: mayor velocidad tangencial.'
    }
  ],

  theory: [
    {
      title: 'Movimiento Circular Uniforme (MCUV)',
      body: `
        <p>En el <strong>MCUV</strong> una partícula describe una circunferencia con rapidez constante. La magnitud de la velocidad no cambia, pero su dirección sí: por eso hay aceleración.</p>
        <p class="formula-line">ω = 2π / T = 2π · f</p>
        <p>La velocidad angular ω relaciona el periodo T (tiempo de una vuelta completa) y la frecuencia f (vueltas por segundo).</p>
      `
    },
    {
      title: 'Velocidad tangencial',
      body: `
        <p>La velocidad es siempre tangente a la trayectoria. Su módulo es constante:</p>
        <p class="formula-line">v = ω · r = 2π · r / T</p>
        <p>Si el radio crece (mismo ω), la velocidad tangencial aumenta.</p>
      `
    },
    {
      title: 'Aceleración centrípeta',
      body: `
        <p>Aunque la rapidez es constante, la dirección de la velocidad cambia continuamente. Esto genera una aceleración que apunta hacia el centro de la circunferencia:</p>
        <p class="formula-line">a_c = v² / r = ω² · r</p>
        <p>Se llama <strong>centrípeta</strong> ("que busca el centro") y es responsable de cambiar la dirección de v sin cambiar su magnitud.</p>
      `
    },
    {
      title: 'MCUV vs. movimiento circular no uniforme',
      body: `
        <p><strong>MCUV:</strong> ω constante, aceleración tangencial cero, solo hay aceleración centrípeta.</p>
        <p><strong>Circular no uniforme:</strong> ω varía con el tiempo, aparece aceleración tangencial <em>a<sub>t</sub> = α·r</em> además de la centrípeta. La aceleración total es la suma vectorial de ambas.</p>
        <p>Este simulador modela exclusivamente el MCUV.</p>
      `
    },
    {
      title: 'Vectores dinámicos',
      body: `
        <p>La velocidad <strong>v</strong> es tangente a la trayectoria en cada punto.</p>
        <p>La aceleración <strong>a<sub>c</sub></strong> apunta siempre al centro, perpendicular a v.</p>
        <p>El producto punto v · a_c = 0: la aceleración no realiza trabajo, por eso no cambia la rapidez.</p>
      `
    }
  ]
};
