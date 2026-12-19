/**
 * Datos y Modelos Matemáticos Rigurosos de Titulación Ácido-Base
 * Desarrollado por JOHJNA para RASTRO
 */

const TITRATION_DATA = {
  constants: {
    Kw: 1.0e-14,
    Ka_acetic: 1.75e-5 // Para ácido acético si se selecciona
  },

  systems: {
    strong_strong: {
      id: 'strong_strong',
      name: 'Ácido Fuerte (HCl) con Base Fuerte (NaOH)',
      analyte: { name: 'Ácido Clorhídrico (HCl)', formula: 'HCl', defaultConc: 0.100, defaultVol: 25.0 },
      titrant: { name: 'Hidróxido de Sodio (NaOH)', formula: 'NaOH', defaultConc: 0.100, maxBuretteVol: 50.0 },
      equivalencePh: 7.00,
      description: 'Reacción estequiométrica completa H₃O⁺ + OH⁻ → 2 H₂O. En el punto de equivalencia el pH es rigurosamente 7.00 a 25 °C.'
    },
    weak_strong: {
      id: 'weak_strong',
      name: 'Ácido Débil (CH₃COOH) con Base Fuerte (NaOH)',
      analyte: { name: 'Ácido Acético (CH₃COOH)', formula: 'CH₃COOH', defaultConc: 0.100, defaultVol: 25.0, Ka: 1.75e-5 },
      titrant: { name: 'Hidróxido de Sodio (NaOH)', formula: 'NaOH', defaultConc: 0.100, maxBuretteVol: 50.0 },
      equivalencePh: 8.72,
      description: 'CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O. En el punto de equivalencia el acetato sufre hidrólisis básica, generando un pH alcalino (~8.72).'
    }
  },

  indicators: {
    phenolphthalein: {
      id: 'phenolphthalein',
      name: 'Fenolftaleína',
      range: 'pH 8.2 - 10.0',
      transitionColor: (ph) => {
        if (ph < 8.2) return 'rgba(230, 240, 255, 0.25)'; // Casi transparente
        if (ph < 9.0) return 'rgba(244, 63, 94, 0.45)'; // Rosa tenue
        if (ph < 10.0) return 'rgba(225, 29, 72, 0.8)'; // Fucsia
        return 'rgba(190, 18, 60, 0.95)'; // Rosa/fucsia saturado
      }
    },
    bromothymol_blue: {
      id: 'bromothymol_blue',
      name: 'Azul de Bromotimol',
      range: 'pH 6.0 - 7.6',
      transitionColor: (ph) => {
        if (ph < 6.0) return 'rgba(234, 179, 8, 0.85)'; // Amarillo ácido
        if (ph < 7.2) return 'rgba(34, 197, 94, 0.85)'; // Verde neutro
        return 'rgba(29, 78, 216, 0.85)'; // Azul básico
      }
    },
    methyl_orange: {
      id: 'methyl_orange',
      name: 'Naranja de Metilo',
      range: 'pH 3.1 - 4.4',
      transitionColor: (ph) => {
        if (ph < 3.1) return 'rgba(239, 68, 68, 0.85)'; // Rojo ácido
        if (ph < 4.4) return 'rgba(249, 115, 22, 0.85)'; // Naranja
        return 'rgba(234, 179, 8, 0.85)'; // Amarillo
      }
    }
  },

  /**
   * Cálculo matemático exacto de pH en cada punto de adición
   */
  calculateState: function(systemId, Ca, Va, Cb, Vb) {
    const Kw = 1.0e-14;
    const Ve = (Ca * Va) / Cb; // Volumen en el punto de equivalencia en mL
    const totalVolume = Va + Vb; // mL

    let ph = 7.0;
    let excessSpecies = 'none';

    if (systemId === 'strong_strong') {
      const molAcidInitial = (Ca * Va) / 1000;
      const molBaseAdded = (Cb * Vb) / 1000;
      const totalVolL = totalVolume / 1000;

      if (Vb < Ve - 1e-5) {
        // Exceso de ácido fuerte
        const molAcidRemaining = molAcidInitial - molBaseAdded;
        const hConc = molAcidRemaining / totalVolL;
        ph = -Math.log10(hConc);
        excessSpecies = 'H⁺ (Ácido)';
      } else if (Math.abs(Vb - Ve) <= 1e-5) {
        // Punto de equivalencia exacto
        ph = 7.00;
        excessSpecies = 'Equivalencia estequiométrica';
      } else {
        // Exceso de base fuerte
        const molBaseExcess = molBaseAdded - molAcidInitial;
        const ohConc = molBaseExcess / totalVolL;
        const poh = -Math.log10(ohConc);
        ph = 14.00 - poh;
        excessSpecies = 'OH⁻ (Base)';
      }
    } else if (systemId === 'weak_strong') {
      const Ka = 1.75e-5;
      const molAcidInitial = (Ca * Va) / 1000;
      const molBaseAdded = (Cb * Vb) / 1000;
      const totalVolL = totalVolume / 1000;

      if (Vb <= 0.001) {
        // Ácido acético puro: [H+] = sqrt(Ka * Ca)
        const hConc = Math.sqrt(Ka * Ca);
        ph = -Math.log10(hConc);
        excessSpecies = 'CH₃COOH (Ácido débil)';
      } else if (Vb < Ve - 1e-5) {
        // Región amortiguadora / buffer: Henderson-Hasselbalch
        const molA_minus = molBaseAdded;
        const molHA = molAcidInitial - molBaseAdded;
        const pKa = -Math.log10(Ka);
        ph = pKa + Math.log10(molA_minus / molHA);
        excessSpecies = 'Buffer CH₃COOH / CH₃COO⁻';
      } else if (Math.abs(Vb - Ve) <= 1e-5) {
        // Hidrólisis del acetato
        const saltConc = molAcidInitial / totalVolL;
        const Kb = Kw / Ka;
        const ohConc = Math.sqrt(Kb * saltConc);
        const poh = -Math.log10(ohConc);
        ph = 14.00 - poh;
        excessSpecies = 'Punto de Equivalencia (CH₃COO⁻)';
      } else {
        // Exceso de base fuerte
        const molBaseExcess = molBaseAdded - molAcidInitial;
        const ohConc = molBaseExcess / totalVolL;
        const poh = -Math.log10(ohConc);
        ph = 14.00 - poh;
        excessSpecies = 'OH⁻ en exceso';
      }
    }

    // Acotar pH entre 0 y 14
    ph = Math.max(0.0, Math.min(14.0, ph));

    return {
      Vb: Vb,
      Ve: Ve,
      totalVolume: totalVolume,
      ph: ph,
      excessSpecies: excessSpecies,
      isEquivalent: Math.abs(Vb - Ve) < 0.05
    };
  },

  /**
   * Genera el conjunto completo de datos teóricos para la curva de titulación
   */
  generateTheoreticalCurve: function(systemId, Ca, Va, Cb, maxVb = 50.0) {
    const points = [];
    const step = 0.2;
    for (let v = 0; v <= maxVb; v += step) {
      const state = this.calculateState(systemId, Ca, Va, Cb, v);
      points.push({ vb: v, ph: state.ph });
    }
    // Asegurar punto de equivalencia exacto en los datos
    const Ve = (Ca * Va) / Cb;
    if (Ve <= maxVb) {
      const eqState = this.calculateState(systemId, Ca, Va, Cb, Ve);
      points.push({ vb: Ve, ph: eqState.ph });
      points.sort((a, b) => a.vb - b.vb);
    }
    return points;
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TITRATION_DATA;
}
