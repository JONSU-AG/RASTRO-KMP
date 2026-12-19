/**
 * Datos Pedagógicos y Científicos sobre Mecanismos de Transferencia de Calor
 * Desarrollado por JOHJNA para RASTRO
 */

const HEAT_DATA = {
  conceptualDistinction: {
    heat: {
      title: "Calor (Q)",
      definition: "Energía térmica en tránsito entre dos sistemas o regiones como consecuencia directa de una diferencia de temperatura.",
      nature: "Proceso dinámico de transferencia, NO es una propiedad de estado.",
      unitSI: "Joule (J) o vatio (W = J/s) para tasa de transferencia.",
      misconception: "Es incorrecto decir 'un cuerpo tiene mucho calor'. Los cuerpos poseen energía interna (U), no calor."
    },
    temperature: {
      title: "Temperatura (T)",
      definition: "Variable intensiva de estado termodinámico proporcional a la energía cinética media de traslación de las partículas constituyentes.",
      nature: "Propiedad intrínseca puntual de la materia en equilibrio local.",
      unitSI: "Kelvin (K) o Grados Celsius (°C).",
      formula: "⟨Ek⟩ = (3/2) kB T"
    },
    secondLaw: "Principio de Clausius: El calor fluye espontáneamente siempre desde la región de mayor temperatura hacia la de menor temperatura (dQ/dt > 0 en sentido -∇T)."
  },

  mechanisms: {
    conduction: {
      id: "conduction",
      name: "Conducción Térmica",
      badge: "Sólidos / Contacto",
      law: "Ley de Fourier de la Conducción",
      formula: "\\dot{Q} = -k \\cdot A \\cdot \\frac{dT}{dx}",
      formulaReadable: "Q̇ = k · A · (T_caliente - T_frío) / L",
      description: "Transferencia de energía térmica a nivel microscópico mediante choques interatómicos, vibraciones de la red cristalina (fonones) y transporte por electrones libres de valencia, sin desplazamiento macroscópico de materia.",
      medium: "Requiere medio material continuo (especialmente eficiente en sólidos metálicos).",
      materials: [
        { id: "copper", name: "Cobre", k: 385, color: "#b45309", desc: "Excelente conductor térmico y eléctrico (abundancia de electrones libres)." },
        { id: "iron", name: "Hierro", k: 80, color: "#64748b", desc: "Conductor metálico intermedio." },
        { id: "glass", name: "Vidrio / Aislante", k: 0.8, color: "#38bdf8", desc: "Aislante térmico (red molecular sin electrones de conducción libres)." }
      ],
      microscopicDetail: "Los átomos del extremo caliente vibran con mayor amplitud y transfieren energía cinética a sus vecinos adyacentes a lo largo de la red."
    },

    convection: {
      id: "convection",
      name: "Convección Térmica",
      badge: "Fluidos (Líquidos y Gases)",
      law: "Ley de Enfriamiento de Newton",
      formula: "\\dot{Q} = h \\cdot A \\cdot (T_s - T_\\infty)",
      formulaReadable: "Q̇ = h · A · (T_fuente - T_fluido)",
      description: "Transferencia de calor mediante el movimiento colectivo o transporte masivo de porciones de fluido (líquido o gas). Ocurre por convección natural (diferencias de densidad por dilatación térmica bajo la gravedad) o forzada.",
      medium: "Requiere un fluido con libertad de flujo macroscópico.",
      phenomenon: "El fluido cercano a la fuente se calienta, se dilata disminuyendo su densidad (ρ) y asciende por empuje de Arquímedes. El fluido frío superior desciende, cerrando células convectivas.",
      microscopicDetail: "Transporte conjunto de energía interna macroscópica mediante vórtices y corrientes convectivas (células de Rayleigh-Bénard)."
    },

    radiation: {
      id: "radiation",
      name: "Radiación Térmica",
      badge: "Ondas Electromagnéticas (Vacío)",
      law: "Ley de Stefan-Boltzmann",
      formula: "\\dot{Q} = \\epsilon \\cdot \\sigma \\cdot A \\cdot (T^4 - T_{entorno}^4)",
      formulaReadable: "Q̇ = ε · σ · A · (T⁴ - T₀⁴)",
      constants: "σ = 5.670 × 10⁻⁸ W/(m²·K⁴)",
      description: "Emisión continua de energía en forma de ondas electromagnéticas (fotones en el espectro infrarrojo y visible) provocada por las transiciones y oscilaciones térmicas de dipolos atómicos y cargas aceleradas.",
      medium: "NO requiere ningún medio material; se propaga óptimamente en el vacío absoluto a la velocidad de la luz (c).",
      emissivities: [
        { id: "blackbody", name: "Cuerpo Negro Ideal (ε = 1.0)", eps: 1.0, desc: "Emisor y absorbedor térmico perfecto." },
        { id: "ceramic", name: "Superficie Cerámica / Mate (ε = 0.85)", eps: 0.85, desc: "Alta emisividad térmica típica de materiales no metálicos." },
        { id: "polished", name: "Metal Pulido / Espejo (ε = 0.08)", eps: 0.08, desc: "Reflector térmico excelente, emisor muy pobre (principio del termo)." }
      ],
      microscopicDetail: "Fotones generados por colisiones microscópicas de partículas cargadas que radian energía electromagnética radialmente."
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = HEAT_DATA;
}
