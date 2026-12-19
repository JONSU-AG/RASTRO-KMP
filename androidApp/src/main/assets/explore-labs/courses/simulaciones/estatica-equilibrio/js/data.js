/**
 * Datos y contenidos del simulador de estática y equilibrio.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.ESTADICA_DATA = {
  limits: {
    v1x: { min: -20, max: 20, step: 0.1, default: 10, unit: 'N' },
    v1y: { min: -10, max: 10, step: 0.1, default: 0, unit: 'N' },
    xPos: { min: -5, max: 5, step: 0.1, default: -2, unit: 'm' },
    yPos: { min: -5, max: 5, step: 0.1, default: 0, unit: 'm' }
  },

  presets: [
    {
      id: 'equilibrio',
      label: 'Equilibrio estático',
      v1x: 10,
      v1y: 5,
      xPos: -2,
      yPos: 1,
      title: 'v₁=(10,5), v₂=(-10,-5): fuerzas opuestas en equilibrio'
    },
    {
      id: 'desbalance',
      label: 'Desbalance',
      v1x: 10,
      v1y: 0,
      v2x: -5,
      v2y: -3,
      scale: 1,
      title: 'Desbalance: fuerzas no compensadas'
    },
    {
      id: 'momento',
      label: 'Momento de fuerza',
      v1x: 0,
      v1y: 10,
      v2x: 0,
      v2y: -10,
      scale: 1,
      title: 'Par de fuerzas: fuerzas opuestas en líneas diferentes'
    }
  ],

  theory: [
    {
      title: 'Ley de Newton - Primera ley',
      body: `
        <p>Un cuerpo permanece en reposo o en movimiento rectilíneo uniforme si la suma de todas las fuerzas es cero.</p>
        <p class="formula-line">ΣF = 0</p>
      `
    },
    {
      title: 'Momento de una fuerza',
      body: `
        <p>El momento de una fuerza respecto a un punto O es:</p>
        <p class="formula-line">τ = r × F = r_x·F_y - r_y·F_x</p>
        <p>donde r es el vector posición desde el punto de referencia hasta el punto de aplicación de la fuerza.</p>
      `
    },
    {
      title: 'Equilibrio de un cuerpo rígido',
      body: `
        <p>Para que un cuerpo rígido esté en equilibrio estático deben cumplirse dos condiciones:</p>
        <p class="formula-line">ΣF = 0 (equilibrio traslacional)</p>
        <p class="formula-line">Στ = 0 (equilibrio rotacional)</p>
      `
    },
    {
      title: 'Centro de masa',
      body: `
        <p>El centro de masa de un sistema de partículas es:</p>
        <p class="formula-line">x_cm = Σ(mᵢ·xᵢ) / Σmᵢ</p>
        <p class="formula-line">y_cm = Σ(mᵢ·yᵢ) / Σmᵢ</p>
      `
    }
  ]
};
