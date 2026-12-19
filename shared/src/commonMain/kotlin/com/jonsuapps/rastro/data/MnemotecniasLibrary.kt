package com.jonsuapps.rastro.data

import com.jonsuapps.rastro.model.MnemonicOrigin
import com.jonsuapps.rastro.model.MnemotecniaBreakdown
import com.jonsuapps.rastro.model.MnemotecniaItem

/**
 * Biblioteca ampliada de trucos para recordar. Los DATOS son los de cualquier texto escolar (orden de los planetas,
 * rangos de la taxonomía, reglas de tilde...); las frases son asociaciones propias de RASTRO y así se marcan:
 * no se presentan como trucos "clásicos". Si una materia no tiene trucos, [MnemotecniasLibrary.coverage] lo dice.
 */
private fun original(
    id: String, subject: String, topic: String, phrase: String, formula: String, summary: String,
    explicacion: String, fija: String, ejemplo: String, tags: List<String>,
    breakdown: List<MnemotecniaBreakdown> = emptyList()
) = MnemotecniaItem(
    id = id, subject = subject, topic = topic, phrase = phrase, shortFormula = formula, importance = "Ayuda de estudio",
    category = "Asociación", summary = summary, breakdown = breakdown, explicacion = explicacion, fijaExamen = fija,
    ejemplo = ejemplo, tags = tags, origin = MnemonicOrigin.ORIGINAL
)

private fun letters(vararg pairs: Pair<String, String>) = pairs.map { (l, w) -> MnemotecniaBreakdown(l, w, "", "") }

internal val libraryMnemotecnias = listOf(
    original("mne_qui_halogenos", "Química", "Tabla periódica", "Fabi Clara Brilla Imparable Alto", "F · Cl · Br · I · At",
        "Halógenos (grupo 17) de arriba abajo.", "Las iniciales siguen el orden del grupo 17 de arriba abajo: flúor, cloro, bromo, yodo y astato.",
        "El flúor es el más electronegativo de todos.", "Fabi = F, Clara = Cl, Brilla = Br, Imparable = I, Alto = At.", listOf("Halógenos", "Grupo 17"),
        letters("F" to "Fabi", "Cl" to "Clara", "Br" to "Brilla", "I" to "Imparable", "At" to "Alto")),
    original("mne_qui_alcalinos", "Química", "Tabla periódica", "Lisa Nunca Kome Rábanos Con Fuego", "Li · Na · K · Rb · Cs · Fr",
        "Metales alcalinos (grupo 1) sin el hidrógeno.", "Cada palabra empieza con el símbolo del elemento, en el orden del grupo 1.",
        "El hidrógeno está en el grupo 1 pero no es un metal alcalino.", "Lisa = Li, Nunca = Na, Kome = K, Rábanos = Rb, Con = Cs, Fuego = Fr.", listOf("Alcalinos", "Grupo 1"),
        letters("Li" to "Lisa", "Na" to "Nunca", "K" to "Kome", "Rb" to "Rábanos", "Cs" to "Con", "Fr" to "Fuego")),
    original("mne_qui_alcalinoterreos", "Química", "Tabla periódica", "Bebe Magnolia Café, Sirve Barato Rico", "Be · Mg · Ca · Sr · Ba · Ra",
        "Metales alcalinotérreos (grupo 2).", "Las iniciales dan el orden del grupo 2: berilio, magnesio, calcio, estroncio, bario y radio.",
        "Todos tienen 2 electrones de valencia y forman iones 2+.", "Bebe = Be, Magnolia = Mg, Café = Ca, Sirve = Sr, Barato = Ba, Rico = Ra.", listOf("Alcalinotérreos", "Grupo 2")),
    original("mne_bio_taxonomia", "Biología", "Taxonomía", "Dame Rápido Fideos Con Oro Feliz Gordito Eduardo", "Dominio · Reino · Filo · Clase · Orden · Familia · Género · Especie",
        "Las 8 categorías taxonómicas, de la más amplia a la más específica.", "La inicial de cada palabra es la de una categoría, en orden de lo general a lo particular.",
        "La especie es la categoría más específica; el dominio, la más amplia.", "Ser humano: Eukarya, Animalia, Chordata, Mammalia, Primates, Hominidae, Homo, sapiens.", listOf("Taxonomía", "Clasificación"),
        letters("D" to "Dominio", "R" to "Reino", "F" to "Filo", "C" to "Clase", "O" to "Orden", "F" to "Familia", "G" to "Género", "E" to "Especie")),
    original("mne_bio_mitosis", "Biología", "División celular", "Pepe Mira Al Techo", "Profase · Metafase · Anafase · Telofase",
        "Fases de la mitosis en orden.", "Las iniciales P, M, A, T dan el orden. Algunos textos añaden la prometafase entre la profase y la metafase.",
        "En la metafase los cromosomas se alinean en el ecuador; en la anafase se separan las cromátidas.", "Si te piden la fase en que se separan las cromátidas hermanas: anafase.", listOf("Mitosis", "Fases"),
        letters("P" to "Pepe", "M" to "Mira", "A" to "Al", "T" to "Techo")),
    original("mne_bio_bases_puentes", "Biología", "ADN", "Amor Tranquilo, Gran Compromiso", "A–T: 2 puentes · G–C: 3 puentes",
        "Complementariedad de bases y puentes de hidrógeno.", "Amor-Tranquilo (A–T) usa 2 puentes; Gran-Compromiso (G–C) usa 3, por eso es más fuerte.",
        "Un ADN con más G–C es más estable al calor.", "Una hebra con A-T-G-C se completa con T-A-C-G.", listOf("ADN", "Bases nitrogenadas")),
    original("mne_bio_purinas", "Biología", "ADN", "Agua para las purinas, Ceuta para las pirimidinas", "Purinas: A, G · Pirimidinas: C, T, U",
        "Qué bases son purinas y cuáles pirimidinas.", "Agua = A y G (purinas, dos anillos). Ceuta = C, T, U (pirimidinas, un anillo).",
        "El uracilo (U) solo aparece en el ARN; la timina (T), en el ADN.", "¿Es la citosina una purina? No: es una pirimidina.", listOf("ADN", "ARN", "Bases nitrogenadas")),
    original("mne_fis_prefijos_si", "Física", "Unidades", "Mili, Micro, Nano, Pico: de 3 en 3 hacia abajo", "k=10³ · M=10⁶ · G=10⁹ · T=10¹² · m=10⁻³ · µ=10⁻⁶ · n=10⁻⁹ · p=10⁻¹²",
        "Prefijos del SI que cambian de mil en mil.", "Cada prefijo se separa del siguiente por un factor de 1000 (3 potencias de diez).",
        "Mega (M) es 10⁶ y mili (m) es 10⁻³: no los confundas por la mayúscula.", "2,5 km = 2,5 × 10³ m = 2500 m.", listOf("Prefijos", "SI", "Conversión")),
    original("mne_fis_espectro", "Física", "Ondas y óptica", "Rojo Naranja Amarillo Verde Azul Añil Violeta", "R · N · A · V · A · A · V",
        "Colores del espectro visible, de mayor a menor longitud de onda.", "Se enumera tradicionalmente en 7 colores: del rojo (más larga) al violeta (más corta).",
        "El rojo tiene la mayor longitud de onda y la menor frecuencia del visible.", "¿Qué color tiene mayor frecuencia en el visible? El violeta.", listOf("Espectro", "Luz")),
    original("mne_tri_notables", "Trigonometría", "Ángulos notables", "Seno sube 1, 2, 3 sobre 2; coseno baja", "sen 30°, 45°, 60° = √1/2, √2/2, √3/2",
        "Valores del seno para 30°, 45° y 60°, y del coseno al revés.", "Escribe √1, √2, √3 sobre 2 para el seno; para el coseno, los mismos valores en orden inverso.",
        "√1/2 es 1/2; √2/2 es √2 sobre 2; √3/2 es √3 sobre 2.", "cos 60° = √1/2 = 1/2 y sen 30° = 1/2: son iguales.", listOf("Ángulos notables", "Seno", "Coseno")),
    original("mne_ari_signos", "Aritmética", "Operaciones", "Iguales suman, distintos restan; en producto: iguales +, distintos −", "(+)(+)=+ · (−)(−)=+ · (+)(−)=−",
        "Regla de los signos en la multiplicación y la división.", "Si los dos signos son iguales el resultado es positivo; si son distintos, es negativo.",
        "Esto es para multiplicar y dividir; en la suma de números con distinto signo se resta y se conserva el signo del mayor valor absoluto.", "(−4)(−3) = 12 y (−4)(3) = −12.", listOf("Signos", "Operaciones")),
    original("mne_ari_orden_operaciones", "Aritmética", "Operaciones", "Paréntesis, Potencias, Multiplicación/División, Adición/Sustracción", "( ) → xⁿ → × ÷ → + −",
        "Orden de las operaciones combinadas.", "Primero lo que está entre paréntesis, luego potencias y raíces, después multiplicaciones y divisiones de izquierda a derecha, y al final sumas y restas.",
        "Multiplicación y división tienen la misma prioridad: se resuelven de izquierda a derecha.", "8 − 2 × 3 = 8 − 6 = 2 (no 18).", listOf("Operaciones combinadas")),
    original("mne_ari_divisibilidad", "Aritmética", "Divisibilidad", "Tres y nueve: suma de cifras; once: alterna", "3 y 9: Σ cifras · 4: últimas 2 cifras · 11: suma alternada",
        "Criterios de divisibilidad más usados.", "Un número es múltiplo de 3 (o de 9) si la suma de sus cifras lo es; de 4 si sus dos últimas cifras lo son; de 11 si la suma alternada de cifras lo es.",
        "Para el 11 se alternan los signos de las cifras y el resultado debe ser múltiplo de 11 (incluido el 0).", "729: 7+2+9 = 18, múltiplo de 9, entonces 729 es múltiplo de 9.", listOf("Divisibilidad")),
    original("mne_len_tilde", "Lenguaje", "Acentuación", "Aguda: tilde con N, S o vocal. Grave: tilde SIN N, S ni vocal", "Aguda → n, s, vocal · Grave → resto · Esdrújula → siempre",
        "Reglas generales de la tilde por la sílaba tónica.", "Las agudas llevan tilde si terminan en n, s o vocal; las graves la llevan si NO terminan en n, s ni vocal; las esdrújulas y sobresdrújulas siempre.",
        "Fíjate primero en dónde cae la sílaba tónica y luego en la terminación.", "canción (aguda, termina en n) lleva tilde; árbol (grave, termina en l) lleva tilde; mesa no.", listOf("Tilde", "Acentuación")),
    original("mne_len_copulativas", "Lenguaje", "Conjunciones", "Ye ni que: copulativas", "y · e · ni · que",
        "Conjunciones copulativas, que suman elementos.", "Y (e ante i-/hi-), ni y que unen palabras o frases sumándolas.",
        "No las confundas con las adversativas (pero, mas, sino), que expresan oposición.", "Estudio y practico; ni leo ni escribo.", listOf("Conjunciones", "Sintaxis")),
    original("mne_qui_oso_ico", "Química", "Nomenclatura", "Menos valencia, -OSO; más valencia, -ICO", "menor valencia → -oso · mayor valencia → -ico",
        "Terminación tradicional de los elementos con dos valencias.", "En la nomenclatura tradicional, cuando un elemento tiene dos valencias, la menor lleva -oso y la mayor -ico.",
        "Si el elemento tiene una sola valencia no se usa el sufijo.", "Hierro: Fe(II) es ferroso y Fe(III) es férrico; cobre: Cu(I) es cuproso y Cu(II) es cúprico.", listOf("Nomenclatura", "Valencia")),
    original("mne_qui_orbitales", "Química", "Configuración electrónica", "Siempre Pido Dulces Fríos: 2, 6, 10, 14", "s = 2 e⁻ · p = 6 e⁻ · d = 10 e⁻ · f = 14 e⁻",
        "Capacidad máxima de electrones de los subniveles s, p, d y f.", "Las iniciales S, P, D, F siguen el orden de los subniveles y los números son los electrones que caben en cada uno.",
        "Cada orbital aloja 2 electrones: s tiene 1 orbital, p 3, d 5 y f 7.", "El subnivel 3d puede tener hasta 10 electrones.", listOf("Orbitales", "Subniveles", "Configuración electrónica")),
    original("mne_qui_cambios_estado", "Química", "Estados de la materia", "Calor sube, frío baja", "Fusión · Vaporización · Sublimación ↑ | Solidificación · Condensación · Deposición ↓",
        "Los seis cambios de estado según ganen o pierdan calor.", "Al ganar calor: fusión (sólido a líquido), vaporización (líquido a gas) y sublimación (sólido a gas). Al perder calor: solidificación, condensación y deposición.",
        "La sublimación y la deposición saltan el estado líquido.", "El hielo seco pasa de sólido a gas directamente: sublimación.", listOf("Cambios de estado", "Materia")),
    original("mne_fis_unidades_base", "Física", "Unidades", "Mi Kilo Se Asa Kon Mucha Carne", "m · kg · s · A · K · mol · cd",
        "Las siete unidades base del Sistema Internacional.", "Cada inicial corresponde a una unidad base: metro, kilogramo, segundo, amperio, kelvin, mol y candela.",
        "El kilogramo es la única unidad base que lleva un prefijo en su nombre.", "La temperatura en el SI se mide en kelvin (K), no en grados Celsius.", listOf("Unidades", "SI", "Magnitudes")),
    original("mne_fis_newton", "Física", "Leyes de Newton", "Inercia, Fuerza, Reacción", "1.ª inercia · 2.ª F = m·a · 3.ª acción-reacción",
        "Las tres leyes de Newton en orden.", "La primera habla de la inercia, la segunda relaciona fuerza, masa y aceleración, y la tercera dice que toda acción tiene una reacción.",
        "Acción y reacción actúan sobre cuerpos distintos, por eso no se anulan.", "Si empujas una pared, la pared te empuja con la misma fuerza en sentido contrario.", listOf("Newton", "Dinámica", "Fuerza")),
    original("mne_fis_mruv", "Física", "Cinemática MRUV", "Velocidad final: la inicial más lo que acelera con el tiempo", "v_f = v₀ + a·t · d = v₀·t + ½·a·t² · v_f² = v₀² + 2·a·d",
        "Las tres ecuaciones básicas del movimiento con aceleración constante.", "Elige la ecuación según el dato que no te dan: sin distancia usa la primera, sin velocidad final la segunda y sin tiempo la tercera.",
        "La aceleración debe ser constante y llevar su signo.", "Parte del reposo y acelera 2 m/s² durante 5 s: v_f = 0 + 2·5 = 10 m/s.", listOf("MRUV", "Cinemática", "Aceleración")),
    original("mne_tri_cuadrantes", "Trigonometría", "Razones en el plano", "Todos Sabemos Tomar Café", "I: todas + · II: seno + · III: tangente + · IV: coseno +",
        "Qué razón es positiva en cada cuadrante.", "Cada inicial indica lo que es positivo en su cuadrante: Todas (I), Seno (II), Tangente (III) y Coseno (IV); lo demás es negativo.",
        "Con el seno positivo en el II también lo es su inversa, la cosecante; igual con las otras parejas.", "Un ángulo de 120° está en el II cuadrante: su seno es positivo y su coseno, negativo.", listOf("Cuadrantes", "Signos", "Razones trigonométricas")),
    original("mne_ari_mcd_mcm", "Aritmética", "MCD y MCM", "El producto de los dos números es el producto de su MCD y su MCM", "A · B = MCD(A, B) · MCM(A, B)",
        "Relación entre el máximo común divisor y el mínimo común múltiplo de dos números.", "Si conoces tres de los cuatro valores (A, B, MCD, MCM) puedes hallar el que falta.",
        "Solo vale para DOS números, no para tres o más.", "A = 12 y B = 18: MCD = 6 y MCM = 36, y 12 · 18 = 6 · 36 = 216.", listOf("MCD", "MCM", "Divisibilidad")),
    original("mne_ari_diez_por_ciento", "Aritmética", "Porcentajes", "Diez por ciento: corre la coma un lugar", "10 % de N = N/10 · 1 % de N = N/100 · 5 % = mitad del 10 %",
        "Truco rápido para calcular porcentajes de memoria.", "Para el 10 % mueve la coma decimal un lugar a la izquierda; para el 1 %, dos lugares; el 5 % es la mitad del 10 %.",
        "Con estos tres puedes armar casi cualquier porcentaje: 15 % = 10 % + 5 %.", "15 % de 240: 10 % = 24 y 5 % = 12, así que 24 + 12 = 36.", listOf("Porcentajes", "Cálculo mental")),
    original("mne_alg_discriminante", "Álgebra", "Ecuación cuadrática", "Delta positivo, dos; cero, una; negativo, ninguna", "Δ = b² − 4ac: Δ > 0 → 2 raíces reales · Δ = 0 → 1 raíz doble · Δ < 0 → sin raíces reales",
        "Qué dice el discriminante sobre las soluciones de ax² + bx + c = 0.", "Calcula Δ antes de resolver: te dice cuántas raíces reales tiene la ecuación.",
        "Si Δ es negativo hay dos raíces complejas, pero ninguna real.", "x² − 4x + 4 = 0: Δ = 16 − 16 = 0, así que hay una raíz doble (x = 2).", listOf("Discriminante", "Ecuación cuadrática", "Raíces")),
    original("mne_geo_angulos", "Geometría", "Ángulos", "Complementarios: cuarto de vuelta. Suplementarios: semicírculo", "complementarios suman 90° · suplementarios suman 180°",
        "Cuánto suman los ángulos complementarios y los suplementarios.", "La C de complementarios recuerda el cuarto de vuelta (90°) y la S de suplementarios, el semicírculo (180°).",
        "El complemento de x es 90° − x y el suplemento es 180° − x.", "El complemento de 35° es 55° y su suplemento es 145°.", listOf("Ángulos", "Complementario", "Suplementario")),
    original("mne_bio_monomeros", "Biología", "Biomoléculas", "Glúcidos con mono, proteínas con amino, ácidos con nucleo", "glúcidos → monosacáridos · proteínas → aminoácidos · ácidos nucleicos → nucleótidos",
        "El monómero de cada biomolécula orgánica grande.", "Cada polímero se forma al unir muchas unidades pequeñas: azúcares sencillos, aminoácidos o nucleótidos.",
        "Los lípidos no son verdaderos polímeros: no se forman por repetición de un solo monómero.", "El almidón es un polímero de glucosa y las proteínas, de aminoácidos.", listOf("Biomoléculas", "Monómeros", "Proteínas", "Glúcidos")),
    original("mne_len_tilde_pronombres", "Lenguaje", "Tilde diacrítica", "Con tilde, la persona; sin tilde, acompaña al sustantivo", "tú · él · mí (pronombres) ↔ tu · el · mi (acompañan a un sustantivo)",
        "Diferencia entre tú/tu, él/el y mí/mi.", "Los pronombres personales tú, él y mí llevan tilde; el posesivo tu, el artículo el y el posesivo mi no la llevan.",
        "Si puedes cambiarlo por otro pronombre (yo, ella) lleva tilde; si va antes de un sustantivo, no.", "«Tú tienes tu libro» y «Él guardó el cuaderno».", listOf("Tilde diacrítica", "Acentuación")),
    original("mne_alg_cubo_binomio", "Álgebra", "Productos notables", "Cubo del primero, triple del primero al cuadrado por el segundo, triple del primero por el segundo al cuadrado, cubo del segundo", "(a + b)³ = a³ + 3a²b + 3ab² + b³",
        "Desarrollo del cubo de una suma.", "Los exponentes de a bajan de 3 a 0 y los de b suben de 0 a 3; los coeficientes son 1, 3, 3, 1.",
        "En (a − b)³ los signos se alternan: + − + −.", "(x + 2)³ = x³ + 6x² + 12x + 8.", listOf("Productos notables", "Cubo de un binomio", "Binomio")),
    original("mne_alg_exponentes", "Álgebra", "Leyes de exponentes", "Mismas bases: multiplicar suma, dividir resta, potencia de potencia multiplica", "aᵐ·aⁿ = aᵐ⁺ⁿ · aᵐ/aⁿ = aᵐ⁻ⁿ · (aᵐ)ⁿ = aᵐⁿ · a⁰ = 1",
        "Las leyes básicas de la potenciación con bases iguales.", "Al multiplicar potencias de la misma base se suman los exponentes; al dividir se restan; al elevar una potencia a otra se multiplican.",
        "Solo valen con la MISMA base: 2³ · 3³ no es 6⁶. Además, a⁰ = 1 solo si a ≠ 0.", "x⁴ · x⁵ = x⁹ y (x²)³ = x⁶.", listOf("Exponentes", "Potenciación", "Potencias")),
    original("mne_alg_formula_general", "Álgebra", "Ecuación cuadrática", "Menos b, más o menos raíz de b cuadrado menos cuatro a c, todo sobre dos a", "x = (−b ± √(b² − 4ac)) / (2a)",
        "Fórmula para resolver ax² + bx + c = 0.", "Se lee de corrido, en el mismo orden en que se escribe. El signo ± da las dos raíces.",
        "Todo el numerador se divide entre 2a, no solo la raíz.", "x² − 5x + 6 = 0: x = (5 ± √(25 − 24)) / 2, es decir, x = 3 o x = 2.", listOf("Fórmula general", "Ecuación cuadrática", "Raíces")),
    original("mne_alg_vieta", "Álgebra", "Ecuación cuadrática", "Suma: menos b entre a. Producto: c entre a", "x₁ + x₂ = −b/a · x₁ · x₂ = c/a",
        "Suma y producto de las raíces de ax² + bx + c = 0.", "Sin resolver la ecuación puedes saber cuánto suman y cuánto multiplican sus raíces.",
        "Cuidado con el signo de la suma: lleva un menos delante de b.", "x² − 5x + 6 = 0: suman 5 y multiplican 6 (las raíces son 2 y 3).", listOf("Raíces", "Ecuación cuadrática", "Vieta")),
    original("mne_alg_valor_absoluto", "Álgebra", "Inecuaciones", "Menor, entre; mayor, afuera", "|x| < a → −a < x < a · |x| > a → x < −a  o  x > a",
        "Cómo se resuelven las inecuaciones con valor absoluto (a > 0).", "Si el valor absoluto es MENOR que a, x queda entre −a y a; si es MAYOR, x queda fuera de ese intervalo.",
        "Con «menor» es una sola condición; con «mayor» son dos posibilidades unidas por «o».", "|x| < 3 → −3 < x < 3; |x| > 3 → x < −3 o x > 3.", listOf("Valor absoluto", "Inecuaciones", "Desigualdades")),
    original("mne_ari_regla_tres", "Aritmética", "Regla de tres", "Directa: sube uno, sube el otro. Inversa: sube uno, baja el otro", "directa: x = b·c/a · inversa: x = a·b/c",
        "Cómo plantear la regla de tres simple.", "Primero decide si las magnitudes son directamente o inversamente proporcionales; después usa la fórmula que corresponde.",
        "Con datos a ↔ b y c ↔ x. Más obreros para la misma obra son MENOS días (inversa); más cuadernos cuestan MÁS dinero (directa).", "3 cuadernos cuestan 12 soles: 5 cuestan 12·5/3 = 20. 4 obreros tardan 6 días: 8 obreros tardan 4·6/8 = 3.", listOf("Regla de tres", "Proporcionalidad", "Magnitudes")),
    original("mne_ari_primos", "Aritmética", "Números primos", "Primo: solo dos divisores", "primo ⇔ exactamente 2 divisores (1 y él mismo)",
        "Qué números son primos y cuáles no.", "Un número primo tiene exactamente dos divisores: el 1 y él mismo. Por eso el 1 NO es primo.",
        "El 2 es el único primo par: todos los demás pares tienen al menos tres divisores.", "Los primeros primos son 2, 3, 5, 7, 11, 13; el 9 no lo es porque se divide entre 3.", listOf("Primos", "Divisibilidad", "Números primos")),
    original("mne_ari_descuentos_sucesivos", "Aritmética", "Porcentajes", "Dos descuentos no se suman: se restan y se corrige", "D = a + b − (a·b)/100 (%)",
        "Descuento único equivalente a dos descuentos sucesivos de a % y b %.", "Se suman los dos descuentos y se resta su producto dividido entre 100; así no se descuenta dos veces lo mismo.",
        "El resultado es menor que la suma de los descuentos.", "20 % y luego 10 %: 20 + 10 − 2 = 28 %, no 30 %.", listOf("Descuentos sucesivos", "Porcentajes", "Descuento")),
    original("mne_ari_interes_simple", "Aritmética", "Interés simple", "Interés: capital por tasa por tiempo", "I = C · r · t",
        "Interés simple sobre un capital.", "Multiplica el capital por la tasa y por el tiempo; la tasa y el tiempo deben usar la misma unidad (por año con años, por mes con meses).",
        "El interés simple no se calcula sobre los intereses anteriores.", "S/ 1000 al 5 % anual durante 3 años: I = 1000 · 0,05 · 3 = S/ 150.", listOf("Interés simple", "Interés", "Capital")),
    original("mne_len_hiato_diptongo", "Lenguaje", "Acentuación", "Abiertas A-E-O, cerradas I-U: dos abiertas se separan", "dos abiertas = hiato · abierta + cerrada átona = diptongo · cerrada tónica + abierta = hiato (con tilde)",
        "Cuándo dos vocales juntas forman diptongo y cuándo hiato.", "Las vocales abiertas son a, e, o y las cerradas i, u. Dos abiertas seguidas se separan en sílabas distintas (hiato).",
        "Si la vocal cerrada es la tónica, hay hiato y se marca con tilde: pa-ís, rí-o.", "«aire» es diptongo; «caer» y «país» son hiatos.", listOf("Diptongo", "Hiato", "Acentuación", "Tilde")),
    original("mne_len_bir", "Lenguaje", "Ortografía", "Terminan en -bir con b, salvo hervir, servir y vivir", "-bir → b (excepto hervir, servir, vivir y sus compuestos)",
        "Regla de la b en los verbos terminados en -bir.", "Los verbos acabados en -bir se escriben con b, y las únicas excepciones comunes son hervir, servir y vivir (con sus compuestos).",
        "También lleva b el pretérito imperfecto en -aba (cantaba).", "Escribir, recibir y subir llevan b; servir y vivir, v.", listOf("Ortografía", "Uso de la b", "Grafías")),
    original("mne_len_porque", "Lenguaje", "Ortografía", "Con tilde si pregunta o es «el motivo»; sin tilde si responde", "¿por qué? (pregunta) · porque (causa) · porqué (el motivo) · por que (preposición + que)",
        "Las cuatro formas: por qué, porque, porqué y por que.", "«Por qué» interroga; «porque» da la causa; «porqué» es un sustantivo (el motivo) y lleva artículo; «por que» es la preposición «por» más el pronombre «que».",
        "Si puedes poner «el motivo» detrás de «el», es porqué.", "¿Por qué llegaste tarde? Porque llovió. No entiendo el porqué. El motivo por que luchamos.", listOf("Ortografía", "Homófonos", "Porque")),
    original("mne_hper_etapas", "Historia del Perú", "Periodos del Perú antiguo", "Los Amigos Fueron Invitados; Hoy Imitan Hazañas", "Lítico · Arcaico · Formativo · Intermedio Temprano · Horizonte Medio · Intermedio Tardío · Horizonte Tardío",
        "Orden de los periodos del Perú prehispánico.", "Cada inicial sigue un periodo, del más antiguo al más reciente: Lítico, Arcaico, Formativo, Intermedio Temprano, Horizonte Medio, Intermedio Tardío y Horizonte Tardío (Tahuantinsuyo).",
        "Los «horizontes» son épocas de unificación cultural (Chavín, Wari-Tiahuanaco, Inca); los «intermedios» son épocas de culturas regionales.", "Moche y Nazca son del Intermedio Temprano; Chimú y Chincha, del Intermedio Tardío.", listOf("Periodos", "Lítico", "Arcaico", "Formativo", "Horizonte", "Intermedio", "Cronología")),
    original("mne_hper_incas", "Historia del Perú", "Dinastías incas", "Mi Sol Llegó Maduro, Cálido; Ilumina Y Vuelve Para Todos, Hoy Hay Alegría", "M. Cápac · Sinchi Roca · Lloque Yupanqui · Mayta Cápac · Cápac Yupanqui | Inca Roca · Yahuar Huácac · Wiracocha · Pachacútec · Túpac Yupanqui · Huayna Cápac · Huáscar · Atahualpa",
        "Los trece gobernantes incas de la lista tradicional, en orden.", "Cada inicial corresponde a un gobernante, del primero al último. Los cinco primeros son de la dinastía Hurin Cusco y los ocho siguientes, de la Hanan Cusco.",
        "La expansión imperial empieza con Pachacútec; Huáscar y Atahualpa se enfrentan en la guerra civil previa a la llegada de Pizarro.", "El noveno gobernante de la lista es Pachacútec (la P de «Para»).", listOf("Incas", "Dinastías", "Incaica", "Expansión", "Pachacútec", "Tahuantinsuyo", "Gobernantes")),
    original("mne_hper_independencia", "Historia del Perú", "Independencia del Perú", "Junín, seis de agosto; Ayacucho, nueve de diciembre; los dos de 1824", "28-jul-1821 proclamación · Junín 6-ago-1824 · Ayacucho 9-dic-1824",
        "Fechas clave de la independencia.", "San Martín proclama la independencia el 28 de julio de 1821. La campaña de Bolívar y Sucre termina con la batalla de Junín (6 de agosto de 1824) y la de Ayacucho (9 de diciembre de 1824), que sella la capitulación.",
        "Junín fue una batalla de caballería sin disparos de fuego; la definitiva es Ayacucho.", "¿Dónde se firmó la capitulación del ejército realista? Tras Ayacucho, en 1824.", listOf("Independencia", "Libertadora", "Junín", "Ayacucho", "Capitulación", "San Martín")),
    original("mne_hper_pacifico", "Historia del Perú", "Guerra del Pacífico", "Setenta y nueve empieza, Angamos el ocho de octubre, Ancón ochenta y tres", "1879 inicio · Angamos 8-oct-1879 · Tratado de Ancón 1883",
        "Fechas básicas de la Guerra del Pacífico.", "La guerra empieza en 1879; el combate naval de Angamos (8 de octubre de 1879) cuesta la vida a Grau; el Tratado de Ancón se firma en 1883.",
        "Entre Angamos y Ancón ocurren las campañas terrestres y la resistencia de la Breña.", "El almirante Miguel Grau muere en el combate de Angamos.", listOf("Pacífico", "Angamos", "Ancón", "Breña", "Grau", "Guerra del Pacífico")),
    original("mne_huniv_edades", "Historia Universal", "Edades de la historia", "Cuatro-setenta y seis cierra Roma; cuarenta y cinco-tres, Constantinopla; ochenta y nueve, Francia", "476 fin del Imperio romano de Occidente · 1453 caída de Constantinopla · 1789 Revolución Francesa",
        "Las fechas que separan la Edad Antigua, Media, Moderna y Contemporánea.", "Antigua termina en 476 (Roma de Occidente), la Media en 1453 (toma de Constantinopla) y la Moderna en 1789 (Revolución Francesa); desde ahí es la Contemporánea.",
        "Algunos textos cierran la Edad Media en 1492 (llegada de Colón); conviene fijarse en la fecha que usa tu curso.", "El Renacimiento y el Humanismo son de la Edad Moderna.", listOf("Edades", "Roma", "Imperio", "Decadencia", "Edad Media", "Germánicos", "Constantinopla")),
    original("mne_huniv_francesa", "Historia Universal", "Revolución Francesa", "Bastilla catorce de julio, Monarquía, Convención con Terror, Directorio", "1789 Bastilla · Monárquica → Republicana (Terror) → Directorio",
        "Orden de las etapas de la Revolución Francesa.", "Empieza en 1789 con la toma de la Bastilla (14 de julio); sigue la etapa monárquica, luego la republicana (Convención y Terror jacobino) y termina con el Directorio.",
        "El lema es libertad, igualdad y fraternidad.", "Robespierre dirige el Terror en la etapa republicana.", listOf("Revolución Francesa", "Bastilla", "Terror", "Convención", "Republicana", "Monárquica", "Jacobino")),
    original("mne_huniv_guerras_mundiales", "Historia Universal", "Guerras mundiales", "Catorce a dieciocho, treinta y nueve a cuarenta y cinco", "I Guerra Mundial 1914-1918 · II Guerra Mundial 1939-1945",
        "Años de las dos guerras mundiales.", "La primera va de 1914 a 1918 (y en 1917 estalla la Revolución Rusa); la segunda, de 1939 a 1945.",
        "El Crack del 29 y los totalitarismos ocurren ENTRE las dos guerras.", "La Revolución Rusa (1917) cae dentro de la Primera Guerra Mundial.", listOf("Guerra Mundial", "Primera", "Segunda", "Revolución Rusa", "Totalitarismos")),
    original("mne_huniv_industrial", "Historia Universal", "Revolución Industrial", "Primera: vapor y carbón. Segunda: electricidad y petróleo", "1.ª (s. XVIII-XIX): vapor, carbón, textil, Inglaterra · 2.ª (fines s. XIX): electricidad, petróleo, acero",
        "Qué distingue la primera de la segunda Revolución Industrial.", "La primera nace en Inglaterra con la máquina de vapor, el carbón y la industria textil; la segunda suma electricidad, petróleo y acero.",
        "Las dos se extienden a otros países, pero la primera es inglesa.", "La máquina de vapor de Watt es de la primera; la bombilla eléctrica, de la segunda.", listOf("Revolución Industrial", "Vapor", "Electricidad", "Industrial")),
    original("mne_geo_regiones_pulgar", "Geografía", "Regiones naturales del Perú", "Con Yoyos Quito Sueños, Planto Jazmines", "Chala (0-500 m) · Yunga (500-2300) · Quechua (2300-3500) · Suni (3500-4000) · Puna (4000-4800) · Janca (más de 4800) + Rupa-Rupa y Omagua (selva)",
        "Las ocho regiones naturales de Pulgar Vidal, de menor a mayor altitud.", "Las iniciales de la frase dan las seis regiones de la costa a la cumbre: Chala, Yunga, Quechua, Suni, Puna y Janca. Las dos restantes son la selva alta (Rupa-Rupa) y la selva baja (Omagua).",
        "Rupa-Rupa y Omagua no van en la escalera de altitud de la costa a la cumbre porque están al otro lado de los Andes.", "La Janca (cordillera nevada) está por encima de los 4800 m.", listOf("Regiones Naturales", "Pulgar Vidal", "Chala", "Quechua", "Puna", "Janca", "Altitud")),
    original("mne_geo_lineas", "Geografía", "Líneas imaginarias", "Paralelos: planos como el piso. Meridianos: de polo a polo", "paralelos → latitud (0°-90° N/S) · meridianos → longitud (0°-180° E/O)",
        "Diferencia entre paralelos y meridianos.", "Los paralelos son círculos horizontales paralelos al Ecuador y miden la latitud; los meridianos van de polo a polo y miden la longitud a partir del meridiano de Greenwich.",
        "El Ecuador (0° de latitud) es el paralelo más largo; Greenwich es el meridiano 0°.", "Un punto a 12° S y 77° O está en la zona de Lima.", listOf("Líneas imaginarias", "Latitud", "Longitud", "Paralelos", "Meridianos", "Cartografía", "Geodesia")),
    original("mne_geo_placas", "Geografía", "Tectónica de placas", "Convergen: chocan. Divergen: se alejan. Transforman: se rozan", "convergente (subducción) · divergente · transformante",
        "Los tres tipos de límite entre placas tectónicas.", "En el límite convergente las placas se aproximan (una puede hundirse bajo la otra: subducción); en el divergente se separan; en el transformante se deslizan lateralmente.",
        "La costa del Perú es un límite convergente: la placa de Nazca se hunde bajo la Sudamericana.", "La subducción de Nazca explica los sismos y la Cordillera de los Andes.", listOf("Tectónica", "Placas", "Subducción", "Sismología", "Vulcanismo", "Geodinámica", "Relieve")),
    original("mne_geo_nino", "Geografía", "Fenómeno El Niño", "El Niño calienta; La Niña enfría", "El Niño: calentamiento anómalo del Pacífico · La Niña: enfriamiento anómalo",
        "Qué pasa con la temperatura del mar en El Niño y en La Niña.", "En El Niño el agua del Pacífico ecuatorial y de la costa peruana se calienta más de lo normal; en La Niña se enfría.",
        "Ambos son fases opuestas del mismo ciclo climático.", "Las lluvias intensas en la costa norte del Perú se asocian a un El Niño fuerte.", listOf("Fenómeno El Niño", "Niña", "Clima", "Pacífico", "Corriente")),
    original("mne_geo_atmosfera", "Geografía", "Capas de la atmósfera", "Todo Estudiante Mira Tiza Enorme", "Troposfera · Estratosfera · Mesosfera · Termosfera · Exosfera",
        "Capas de la atmósfera de abajo hacia arriba.", "Las iniciales dan el orden desde el suelo: troposfera, estratosfera, mesosfera, termosfera y exosfera.",
        "El clima ocurre en la troposfera y la capa de ozono está en la estratosfera.", "Los aviones comerciales vuelan sobre todo en el límite entre troposfera y estratosfera.", listOf("Atmósfera", "Troposfera", "Estratosfera", "Mesosfera", "Termosfera", "Exosfera")),
    original("mne_fil_arje", "Filosofía", "Presocráticos", "Tales moja, Anaxímenes sopla, Heráclito quema", "Tales: agua · Anaxímenes: aire · Heráclito: fuego · Anaximandro: ápeiron · Pitágoras: número · Demócrito: átomos",
        "El principio (arjé) que defendió cada presocrático.", "Cada filósofo señala un origen de todas las cosas: Tales, el agua; Anaxímenes, el aire; Heráclito, el fuego; Anaximandro, lo indeterminado (ápeiron).",
        "Empédocles juntó cuatro elementos: agua, aire, fuego y tierra.", "¿Cuál es el arjé de Heráclito? El fuego, símbolo del cambio permanente.", listOf("Presocráticos", "Arjé", "Tales", "Heráclito", "Anaxímenes", "Sócrates")),
    original("mne_fil_platon_aristoteles", "Filosofía", "Platón y Aristóteles", "Platón sube a las Ideas; Aristóteles baja a la materia y la forma", "Platón: mundo de las Ideas · Aristóteles: hilemorfismo y 4 causas (material, formal, eficiente, final)",
        "La diferencia central entre Platón y Aristóteles.", "Platón separa el mundo sensible del mundo de las Ideas; Aristóteles explica cada cosa como unión de materia y forma (hilemorfismo) y la analiza con cuatro causas.",
        "Las cuatro causas son material (de qué), formal (qué es), eficiente (quién la hace) y final (para qué).", "Una estatua: bronce (material), figura (formal), escultor (eficiente), homenaje (final).", listOf("Platón", "Aristóteles", "Hilemorfismo", "Causas", "Ideas")),
    original("mne_fil_racionalismo_empirismo", "Filosofía", "Racionalismo y empirismo", "Razón: Descartes, Spinoza, Leibniz. Experiencia: Locke, Berkeley, Hume", "Racionalismo (D-S-L) · Empirismo (L-B-H)",
        "Quiénes defienden la razón y quiénes la experiencia como fuente del conocimiento.", "Los racionalistas continentales (Descartes, Spinoza, Leibniz) ponen la razón primero; los empiristas británicos (Locke, Berkeley, Hume), la experiencia.",
        "Descartes es el racionalista «cartesiano»; el empirismo es británico.", "Hume sostiene que todo conocimiento nace de impresiones sensibles.", listOf("Racionalismo", "Empirismo", "Descartes", "Cartesiano", "Británico", "Hume", "Locke")),
    original("mne_fil_falacias", "Filosofía", "Falacias de atingencia", "Hominem, persona; Baculum, bastón; Verecundiam, respeto; Populum, pueblo", "ad hominem · ad baculum · ad verecundiam · ad populum · causa falsa",
        "Qué ataca o invoca cada falacia de atingencia.", "Ad hominem ataca a la persona; ad baculum apela a la fuerza o amenaza (bastón); ad verecundiam, a la autoridad; ad populum, a la mayoría; causa falsa confunde sucesión con causa.",
        "En todas la conclusión no se sigue de los argumentos: no son pruebas del tema.", "«No le creas, es un ignorante»: ad hominem.", listOf("Falacias", "Atingencia", "Hominem", "Baculum", "Verecundiam", "Populum")),
    original("mne_fil_ramas", "Filosofía", "Ramas de la filosofía", "Ser, Conocer, Valorar, Obrar, Sentir, Razonar", "Ontología · Gnoseología/Epistemología · Axiología · Ética · Estética · Lógica",
        "Qué estudia cada rama de la filosofía.", "Cada verbo corresponde a una rama en orden: la ontología estudia el ser; la gnoseología, el conocimiento; la axiología, los valores; la ética, la conducta moral; la estética, la belleza y la lógica, el razonamiento.",
        "No confundas ética (conducta) con axiología (valores en general).", "Un problema sobre qué es lo bello es de estética.", listOf("Ontología", "Gnoseología", "Axiología", "Ética", "Estética", "Lógica", "Conocimiento")),
    original("mne_civ_garantias", "Ed. Cívica", "Garantías constitucionales", "Corpus, el cuerpo libre; Data, tus datos; Amparo, los demás derechos", "Hábeas corpus (libertad) · Hábeas data (información) · Amparo (otros derechos)",
        "A qué derecho protege cada garantía de tutela personal.", "El hábeas corpus protege la libertad personal; el hábeas data, el acceso y la protección de tus datos; el amparo, los demás derechos constitucionales.",
        "Inconstitucionalidad, acción popular y cumplimiento son garantías de control de normas, no de tutela personal.", "Una detención arbitraria se corrige con hábeas corpus.", listOf("Hábeas Corpus", "Amparo", "Hábeas Data", "Garantías", "Constitucionales", "Tutela"))
)

object MnemotecniasLibrary {
    /** Origen mostrado: los trucos antiguos del catálogo no indican de dónde vienen salvo los marcados aquí. */
    private val known = setOf("mne_fis_mru_diosito")

    fun originOf(item: MnemotecniaItem): MnemonicOrigin =
        if (item.origin != MnemonicOrigin.UNSPECIFIED) item.origin else if (item.id in known) MnemonicOrigin.KNOWN else MnemonicOrigin.UNSPECIFIED

    private fun words(text: String) = text.lowercase().split(Regex("[^\\p{L}\\p{N}]+")).filter { it.length >= 4 }.toSet()

    /** Los trucos del tema actual primero; el resto conserva su orden. Sin tema, no cambia nada. */
    fun currentTopicFirst(items: List<MnemotecniaItem>, topicText: String?): List<MnemotecniaItem> {
        val wanted = topicText?.let(::words).orEmpty()
        if (wanted.isEmpty()) return items
        fun score(i: MnemotecniaItem): Int =
            words(i.topic + " " + i.tags.joinToString(" ") + " " + i.subject).count { it in wanted }
        val (match, rest) = items.partition { score(it) > 0 }
        return match.sortedByDescending(::score) + rest
    }

    private fun plain(text: String) = text.lowercase()
        .replace('á', 'a').replace('é', 'e').replace('í', 'i').replace('ó', 'o').replace('ú', 'u').replace('ü', 'u').replace('ñ', 'n')

    /** Palabras demasiado generales para decir que un truco habla de ese tema (títulos de curso, «fases», «estudio»...). */
    private val generic = setOf("estudio", "fases", "fase", "ciencia", "metodo", "ramas", "quimica", "biologia", "fisica", "matematica", "aritmetica",
        "algebra", "geometria", "trigonometria", "lenguaje", "general", "generales", "conceptos", "concepto", "operaciones", "fundamentales",
        "propiedades", "clasificacion", "tipos", "formas", "desarrollo", "relaciones", "unidades", "sistema", "reglas", "analisis", "ejercicios")

    private fun plainWords(text: String) = plain(text).split(Regex("[^a-z0-9]+")).filter { it.length >= 4 && it !in generic }.toSet()

    /**
     * Trucos que hablan de lo que se estudia: coinciden palabras del tema o de las etiquetas del truco con el texto de la lección
     * ([topicText]) y, si se conoce, es de la misma materia. Los más parecidos primero; nunca más de [limit].
     */
    fun matching(items: List<MnemotecniaItem>, topicText: String, subject: String? = null, limit: Int = 3): List<MnemotecniaItem> {
        val wanted = plainWords(topicText)
        if (wanted.isEmpty()) return emptyList()
        val sameSubject = subject?.let(::plain)
        val plainTopic = plain(topicText)
        return items.filter { sameSubject == null || plain(it.subject) == sameSubject }
            .map { item ->
                // Los trucos de letras indican exactamente en qué lecciones salen; el resto se cruza por palabras del tema.
                val keys = lessonKeys[item.id]
                item to if (keys != null) keys.count { it in plainTopic } * 3
                else plainWords(item.topic + " " + item.tags.joinToString(" ")).count { word -> word in wanted }
            }
            .filter { it.second > 0 }.sortedByDescending { it.second }.take(limit).map { it.first }
    }

    /** Trozos del título de la lección (sin tildes, en minúscula) en los que sale cada truco de Historia, Geografía, Filosofía y Cívica. */
    private val lessonKeys: Map<String, List<String>> = mapOf(
        "mne_hper_etapas" to listOf("litico", "arcaico", "formativo", "intermedio", "horizonte"),
        "mne_hper_incas" to listOf("dinastias", "expansion imperial incaica"),
        "mne_hper_independencia" to listOf("independencia", "libertadora", "entrevista de guayaquil"),
        "mne_hper_pacifico" to listOf("guerra del pacifico", "resistencia de la brena", "tratado de ancon"),
        "mne_huniv_edades" to listOf("decadencia", "germanicos", "humanismo"),
        "mne_huniv_francesa" to listOf("revolucion francesa", "terror jacobino"),
        "mne_huniv_guerras_mundiales" to listOf("guerra mundial", "crack del 29"),
        "mne_huniv_industrial" to listOf("revolucion industrial"),
        "mne_geo_regiones_pulgar" to listOf("regiones naturales", "pulgar vidal"),
        "mne_geo_lineas" to listOf("lineas imaginarias"),
        "mne_geo_placas" to listOf("tectonica de placas", "sismologia"),
        "mne_geo_nino" to listOf("el nino"),
        "mne_geo_atmosfera" to listOf("atmosfera"),
        "mne_fil_arje" to listOf("presocraticos"),
        "mne_fil_platon_aristoteles" to listOf("hilemorfismo"),
        "mne_fil_racionalismo_empirismo" to listOf("racionalismo cartesiano"),
        "mne_fil_falacias" to listOf("falacias de atingencia"),
        "mne_fil_ramas" to listOf("ontologia del ente", "teoria del conocimiento general", "axiologia de los valores", "ciencia de la belleza"),
        "mne_civ_garantias" to listOf("garantias constitucionales de tutela")
    )

    /** Cuántos trucos hay por materia; las materias sin trucos salen con 0 para que se vea qué falta preparar. */
    fun coverage(items: List<MnemotecniaItem>, subjects: List<String>): Map<String, Int> =
        subjects.associateWith { s -> items.count { it.subject.equals(s, ignoreCase = true) } }
}
