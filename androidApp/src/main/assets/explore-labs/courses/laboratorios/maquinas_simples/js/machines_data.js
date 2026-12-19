/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Base de Datos y Fórmulas Físicas: Máquinas Simples
 * Palancas (1°, 2° y 3° género), Poleas (fijas, móviles, polipastos) y Plano Inclinado
 */

window.MACHINES_DATA = {
  // 1. PALANCAS
  levers: {
    'primer_genero': {
      id: 'primer_genero',
      name: 'Palanca de Primer Género (Interapoyo)',
      example: 'Balancín, alicates, tijeras, palanca de pata de cabra',
      description: 'El punto de apoyo (fulcro) se sitúa entre la fuerza aplicada (potencia P) y la carga (resistencia R). Permite invertir la dirección de la fuerza y obtener ventaja mecánica mayor, igual o menor a 1 dependiendo de la relación entre los brazos.',
      fulcrumPos: 0.0, // Centro
      defaultArmP: 2.0, // Brazo de potencia (m)
      defaultArmR: 1.0, // Brazo de resistencia (m)
      formula: 'P · d_P = R · d_R  ⇒  VMI = d_P / d_R'
    },
    'segundo_genero': {
      id: 'segundo_genero',
      name: 'Palanca de Segundo Género (Interresistencia)',
      example: 'Carretilla, cascanueces, abridor de botellas',
      description: 'La carga (resistencia R) se ubica entre el punto de apoyo (fulcro) y la fuerza aplicada (potencia P). Como el brazo de potencia siempre es mayor que el brazo de resistencia (d_P > d_R), la ventaja mecánica ideal SIEMPRE es mayor que 1 (VMI > 1), multiplicando la fuerza aplicada.',
      fulcrumPos: -2.5, // Extremo izquierdo
      defaultArmP: 4.5,
      defaultArmR: 2.0,
      formula: 'd_P > d_R  ⇒  VMI = d_P / d_R > 1 (Siempre multiplica la fuerza)'
    },
    'tercer_genero': {
      id: 'tercer_genero',
      name: 'Palanca de Tercer Género (Interpotencia)',
      example: 'Pinzas de depilar, antebrazo humano (bíceps), caña de pescar',
      description: 'La fuerza aplicada (potencia P) se aplica entre el punto de apoyo y la carga (resistencia R). Como d_P < d_R, la ventaja mecánica es menor que 1 (VMI < 1). Se requiere mayor fuerza que el peso de la carga, pero se gana velocidad, alcance y amplitud de desplazamiento en el extremo.',
      fulcrumPos: -2.5,
      defaultArmP: 1.5,
      defaultArmR: 4.5,
      formula: 'd_P < d_R  ⇒  VMI = d_P / d_R < 1 (Sacrifica fuerza para ganar velocidad y recorrido)'
    }
  },

  // 2. SISTEMAS DE POLEAS
  pulleys: {
    'fija': {
      id: 'fija',
      name: 'Polea Fija Simple',
      ropesCount: 1,
      vmi: 1.0,
      description: 'Está anclada a un soporte rígido. No reduce la fuerza requerida (VMI = 1), pero cambia la dirección del esfuerzo permitiendo jalar hacia abajo con la ayuda del peso corporal.',
      formula: 'P = R  ⇒  VMI = 1 (Solo redirige la fuerza)'
    },
    'movil': {
      id: 'movil',
      name: 'Polea Móvil (Aparejo Simple)',
      ropesCount: 2,
      vmi: 2.0,
      description: 'La carga está suspendida del eje de una polea que rueda sobre la cuerda. El peso se reparte equitativamente entre los dos tramos de cuerda que la sostienen, reduciendo el esfuerzo a la mitad (VMI = 2). A cambio, se debe jalar el doble de longitud de cuerda.',
      formula: 'P = R / 2  ⇒  VMI = 2 (Reduce la fuerza a la mitad, duplica el recorrido)'
    },
    'polipasto': {
      id: 'polipasto',
      name: 'Polipasto / Aparejo Factorial (4 Poleas)',
      ropesCount: 4,
      vmi: 4.0,
      description: 'Combina dos poleas fijas superiores y dos poleas móviles inferiores. La carga pende de 4 tramos de cuerda paralelos, reduciendo el esfuerzo necesario a la cuarta parte (VMI = 4).',
      formula: 'P = R / 4  ⇒  VMI = 4 (Fuerza = 25% de la carga)'
    }
  },

  // 3. PLANO INCLINADO
  inclinedPlane: {
    name: 'Plano Inclinado (Rampa)',
    description: 'Permite elevar cargas aplicando una fuerza paralela a la rampa menor que el peso vertical. La ventaja mecánica ideal depende exclusivamente del seno del ángulo de inclinación: VMI = 1 / sen(α) = Longitud / Altura.',
    formulaIdeal: 'P_ideal = R · sen(α)  ⇒  VMI = 1 / sen(α) = L / h',
    formulaReal: 'P_real = R · [sen(α) + μ · cos(α)]  (con fuerza de rozamiento F_r = μ · N)'
  }
};

