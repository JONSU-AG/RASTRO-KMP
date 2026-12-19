/**
 * Datos Científicos y Fórmulas de la Escala de pH e Indicadores
 * Desarrollado por JOHJNA para RASTRO
 */

const PH_DATA = {
  standardConditions: {
    temperature: '25 °C (298.15 K)',
    Kw: 1.0e-14,
    pKw: 14.00,
    tempClarification: 'La escala estándar 0-14 con neutralidad exacta en pH 7.00 se define estrictamente a 25 °C. Debido a que la autoionización del agua es un proceso endotérmico, a 60 °C Kw = 9.6 × 10⁻¹⁴ y el agua neutra tiene pH ≈ 6.51.'
  },

  solutions: [
    { id: 'hcl', name: 'Ácido Clorhídrico 1M', ph: 0.0, category: 'Ácido Fuerte', desc: 'Solución de disociación completa de HCl en agua.' },
    { id: 'gastric', name: 'Jugo Gástrico Humano', ph: 1.5, category: 'Ácido', desc: 'Contiene HCl secretado por células parietales para digestión proteica.' },
    { id: 'lemon', name: 'Zumo de Limón', ph: 2.2, category: 'Ácido', desc: 'Rico en ácido cítrico (C₆H₈O₇) y ácido ascórbico.' },
    { id: 'cola', name: 'Refresco Cola', ph: 2.5, category: 'Ácido', desc: 'Acidificado con ácido fosfórico (H₃PO₄).' },
    { id: 'vinegar', name: 'Vinagre Comercial (5%)', ph: 2.9, category: 'Ácido', desc: 'Solución acuosa de ácido acético (CH₃COOH).' },
    { id: 'coffee', name: 'Café Negro', ph: 5.0, category: 'Ligeramente Ácido', desc: 'Contiene ácidos clorogénicos y quinolínicos.' },
    { id: 'milk', name: 'Leche de Vaca', ph: 6.5, category: 'Casi Neutro', desc: 'Solución coloidal con ácido láctico y caseína.' },
    { id: 'water', name: 'Agua Pura Desionizada', ph: 7.0, category: 'Neutro', desc: '[H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ M a 25 °C.' },
    { id: 'blood', name: 'Sangre Humana', ph: 7.4, category: 'Ligeramente Básico', desc: 'Regulado estrictamente por el sistema amortiguador bicarbonato/ácido carbónico (7.35-7.45).' },
    { id: 'baking_soda', name: 'Bicarbonato de Sodio', ph: 8.4, category: 'Base Débil', desc: 'Solución de NaHCO₃ con hidrólisis básica del anión bicarbonato.' },
    { id: 'magnesia', name: 'Leche de Magnesia', ph: 10.5, category: 'Base', desc: 'Suspensión antiácida de hidróxido de magnesio Mg(OH)₂.' },
    { id: 'ammonia', name: 'Amoníaco Doméstico', ph: 11.5, category: 'Base', desc: 'Solución acuosa de NH₃ generando iones amonio e hidróxido.' },
    { id: 'bleach', name: 'Lejía (Cloro Doméstico)', ph: 12.5, category: 'Base Fuerte', desc: 'Hipoclorito de sodio (NaClO) con hidróxido residual.' },
    { id: 'naoh', name: 'Hidróxido de Sodio 1M', ph: 14.0, category: 'Base Fuerte', desc: 'Sosa cáustica disociada al 100% generando [OH⁻] = 1.0 M.' }
  ],

  indicators: {
    universal: {
      id: 'universal',
      name: 'Indicador Universal',
      range: 'pH 0 - 14 (Continuo)',
      getColor: (ph) => {
        if (ph < 3) return '#ef4444'; // Rojo ácido
        if (ph < 5) return '#f97316'; // Naranja
        if (ph < 6.5) return '#eab308'; // Amarillo
        if (ph < 7.5) return '#22c55e'; // Verde neutro
        if (ph < 9.5) return '#06b6d4'; // Azul cian
        if (ph < 11.5) return '#3b82f6'; // Azul índigo
        return '#8b5cf6'; // Violeta alcalino
      }
    },
    litmus: {
      id: 'litmus',
      name: 'Tornasol',
      range: 'Viraje pH 4.5 - 8.3',
      getColor: (ph) => {
        if (ph < 5.0) return '#dc2626'; // Rojo
        if (ph <= 8.0) return '#9333ea'; // Púrpura intermedio
        return '#2563eb'; // Azul básico
      }
    },
    phenolphthalein: {
      id: 'phenolphthalein',
      name: 'Fenolftaleína',
      range: 'Viraje pH 8.2 - 10.0',
      getColor: (ph) => {
        if (ph < 8.2) return 'rgba(255, 255, 255, 0.4)'; // Incoloro
        if (ph < 10.0) return '#f43f5e'; // Rosa
        return '#e11d48'; // Fucsia brillante
      }
    },
    bromothymol_blue: {
      id: 'bromothymol_blue',
      name: 'Azul de Bromotimol',
      range: 'Viraje pH 6.0 - 7.6',
      getColor: (ph) => {
        if (ph < 6.0) return '#eab308'; // Amarillo
        if (ph <= 7.6) return '#10b981'; // Verde neutro
        return '#1d4ed8'; // Azul intenso
      }
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PH_DATA;
}
