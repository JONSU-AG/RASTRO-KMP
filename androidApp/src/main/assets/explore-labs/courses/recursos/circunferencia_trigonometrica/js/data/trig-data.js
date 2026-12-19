/**
 * Datos Matemáticos, Ángulos Notables y Matriz de Signos Trigonométricos
 * Desarrollado por JOHJNA para RASTRO
 */

const TRIG_DATA = {
  notableAngles: [
    { deg: 0, radText: '0', sinExact: '0', cosExact: '1', tanExact: '0' },
    { deg: 30, radText: 'π/6', sinExact: '1/2', cosExact: '√3/2', tanExact: '√3/3' },
    { deg: 45, radText: 'π/4', sinExact: '√2/2', cosExact: '√2/2', tanExact: '1' },
    { deg: 60, radText: 'π/3', sinExact: '√3/2', cosExact: '1/2', tanExact: '√3' },
    { deg: 90, radText: 'π/2', sinExact: '1', cosExact: '0', tanExact: '±∞ (indef)' },
    { deg: 120, radText: '2π/3', sinExact: '√3/2', cosExact: '-1/2', tanExact: '-√3' },
    { deg: 135, radText: '3π/4', sinExact: '√2/2', cosExact: '-√2/2', tanExact: '-1' },
    { deg: 150, radText: '5π/6', sinExact: '1/2', cosExact: '-√3/2', tanExact: '-√3/3' },
    { deg: 180, radText: 'π', sinExact: '0', cosExact: '-1', tanExact: '0' },
    { deg: 210, radText: '7π/6', sinExact: '-1/2', cosExact: '-√3/2', tanExact: '√3/3' },
    { deg: 225, radText: '5π/4', sinExact: '-√2/2', cosExact: '-√2/2', tanExact: '1' },
    { deg: 240, radText: '4π/3', sinExact: '-√3/2', cosExact: '-1/2', tanExact: '√3' },
    { deg: 270, radText: '3π/2', sinExact: '-1', cosExact: '0', tanExact: '±∞ (indef)' },
    { deg: 300, radText: '5π/3', sinExact: '-√3/2', cosExact: '1/2', tanExact: '-√3' },
    { deg: 315, radText: '7π/4', sinExact: '-√2/2', cosExact: '√2/2', tanExact: '-1' },
    { deg: 330, radText: '11π/6', sinExact: '-1/2', cosExact: '√3/2', tanExact: '-√3/3' },
    { deg: 360, radText: '2π', sinExact: '0', cosExact: '1', tanExact: '0' }
  ],

  quadrants: {
    I: {
      name: 'Primer Cuadrante (I)',
      range: '0° < θ < 90° (0 < θ < π/2)',
      signs: { sin: '+', cos: '+', tan: '+', cot: '+', sec: '+', csc: '+' },
      description: 'Todas las razones trigonométricas son estrictamente positivas.'
    },
    II: {
      name: 'Segundo Cuadrante (II)',
      range: '90° < θ < 180° (π/2 < θ < π)',
      signs: { sin: '+', cos: '-', tan: '-', cot: '-', sec: '-', csc: '+' },
      description: 'Solo el seno y la cosecante son positivos; abscisa x es negativa.'
    },
    III: {
      name: 'Tercer Cuadrante (III)',
      range: '180° < θ < 270° (π < θ < 3π/2)',
      signs: { sin: '-', cos: '-', tan: '+', cot: '+', sec: '-', csc: '-' },
      description: 'Solo la tangente y la cotangente son positivas (abscisa y ordenada negativas).'
    },
    IV: {
      name: 'Cuarto Cuadrante (IV)',
      range: '270° < θ < 360° (3π/2 < θ < 2π)',
      signs: { sin: '-', cos: '+', tan: '-', cot: '-', sec: '+', csc: '-' },
      description: 'Solo el coseno y la secante son positivos; ordenada y es negativa.'
    }
  },

  identities: [
    { title: 'Identidad Fundamental Pitagórica', formula: '\\sin^2\\theta + \\cos^2\\theta = 1' },
    { title: 'Definición de Tangente', formula: '\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta} \\quad (\\cos\\theta \\neq 0)' },
    { title: 'Identidad Secante-Tangente', formula: '1 + \\tan^2\\theta = \\sec^2\\theta' }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TRIG_DATA;
}
