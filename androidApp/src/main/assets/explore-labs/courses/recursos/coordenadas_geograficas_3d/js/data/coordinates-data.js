/**
 * coordinates-data.js
 * Base de datos geodésica y cartográfica: definiciones de latitud y longitud,
 * paralelos y meridianos notables, husos horarios, hemisferios y ciudades de referencia.
 */

const COORDINATES_DATA = {
  earthRadiusKm: 6371.0,
  equatorCircumferenceKm: 40075.0,
  meridionalCircumferenceKm: 40008.0,

  notableParallels: [
    { name: 'Polo Norte Geográfico', lat: 90.0, type: 'Punto Singular', desc: 'Punto donde converge el eje de rotación terrestre en el norte (+90° N).' },
    { name: 'Círculo Polar Ártico', lat: 66.56, type: 'Paralelo Notable', desc: 'Límite meridional del día y la noche polar en el Hemisferio Norte (+66° 33\' 39" N).' },
    { name: 'Trópico de Cáncer', lat: 23.44, type: 'Paralelo Notable', desc: 'Latitud más septentrional donde el Sol puede situarse en el cenit cenital a 90° (+23° 26\' 21" N).' },
    { name: 'Ecuador Terrestre', lat: 0.0, type: 'Paralelo Principal', desc: 'Círculo máximo que divide la Tierra en Hemisferio Norte y Hemisferio Sur (0° de latitud).' },
    { name: 'Trópico de Capricornio', lat: -23.44, type: 'Paralelo Notable', desc: 'Latitud más meridional donde el Sol alcanza el cenit a 90° (-23° 26\' 21" S).' },
    { name: 'Círculo Polar Antártico', lat: -66.56, type: 'Paralelo Notable', desc: 'Límite septentrional del sol de medianoche y noche polar en el Hemisferio Sur (-66° 33\' 39" S).' },
    { name: 'Polo Sur Geográfico', lat: -90.0, type: 'Punto Singular', desc: 'Punto de convergencia del eje de rotación en la Antártida (-90° S).' }
  ],

  notableMeridians: [
    { name: 'Meridiano de Greenwich (Primer Meridiano)', lon: 0.0, desc: 'Meridiano origen adoptado en la Conferencia Internacional del Meridiano de 1884. Longitud 0°.' },
    { name: 'Antimeridiano (180° E/O)', lon: 180.0, desc: 'Semicírculo opuesto a Greenwich que coincide aproximadamente con la Línea Internacional de Cambio de Fecha.' },
    { name: 'Husos Horarios (Red de 15°)', lon: 15.0, desc: 'Cada 15° de longitud representan exactamente 1 hora de diferencia solar (360° / 24 horas = 15°/hora).' }
  ],

  referenceCities: [
    { id: 'greenwich', name: 'Observatorio de Greenwich (Londres, RU)', lat: 51.4769, lon: 0.0000, country: 'Reino Unido', highlight: 'Primer Meridiano (0° Longitud)' },
    { id: 'quito', name: 'Quito (Ciudad Mitad del Mundo)', lat: -0.1807, lon: -78.4678, country: 'Ecuador', highlight: 'Prácticamente sobre la Línea Ecuatorial' },
    { id: 'madrid', name: 'Madrid (Km Cero Puerta del Sol)', lat: 40.4168, lon: -3.7038, country: 'España', highlight: 'Hemisferio Norte y Occidental' },
    { id: 'buenosaires', name: 'Buenos Aires (Río de la Plata)', lat: -34.6037, lon: -58.3816, country: 'Argentina', highlight: 'Hemisferio Sur y Occidental' },
    { id: 'tokyo', name: 'Tokio (Edo)', lat: 35.6762, lon: 139.6503, country: 'Japón', highlight: 'Hemisferio Norte y Oriental' },
    { id: 'sydney', name: 'Sídney (Bahía Jackson)', lat: -33.8688, lon: 151.2093, country: 'Australia', highlight: 'Hemisferio Sur y Oriental' },
    { id: 'cairo', name: 'El Cairo (Valle del Nilo)', lat: 30.0444, lon: 31.2357, country: 'Egipto', highlight: 'Hemisferio Norte y Oriental' },
    { id: 'newyork', name: 'Nueva York (Manhattan)', lat: 40.7128, lon: -74.0060, country: 'Estados Unidos', highlight: 'Hemisferio Norte y Occidental' },
    { id: 'northpole', name: 'Polo Norte Geográfico', lat: 90.0, lon: 0.0, country: 'Océano Ártico', highlight: 'Latitud máxima septentrional (+90°)' },
    { id: 'southpole', name: 'Polo Sur Geográfico', lat: -90.0, lon: 0.0, country: 'Antártida', highlight: 'Latitud máxima meridional (-90°)' }
  ],

  quiz: [
    {
      id: 'cq1',
      question: '¿Qué mide exactamente la Latitud geográfica de un punto sobre la Tierra?',
      options: [
        'La distancia en kilómetros medida hacia el este desde el meridiano de Greenwich.',
        'La distancia angular (en grados, minutos y segundos) medida desde el Ecuador hacia el norte o hacia el sur a lo largo de un meridiano.',
        'La altura en metros sobre el nivel medio del mar.',
        'El huso horario correspondiente a la hora solar media.'
      ],
      correctIndex: 1,
      explanation: 'La latitud es la distancia angular entre el plano del ecuador y un punto en la superficie terrestre, variando desde 0° en el ecuador hasta 90° N en el polo norte y 90° S en el polo sur.'
    },
    {
      id: 'cq2',
      question: '¿Por qué la longitud de un grado de longitud disminuye desde el ecuador hacia los polos?',
      options: [
        'Porque la Tierra rota más rápido en los polos que en el ecuador.',
        'Porque los meridianos son semicírculos que convergen gradualmente hasta encontrarse en los dos polos geográficos, haciendo que la distancia lineal entre ellos se reduzca según el coseno de la latitud.',
        'Porque el meridiano de Greenwich se desvía en las altas latitudes.',
        'Porque los mapas siempre se dibujan con distorsión cilíndrica.'
      ],
      correctIndex: 1,
      explanation: 'A diferencia de los paralelos (que son paralelos entre sí), los meridianos convergen en los polos. En el ecuador 1° de longitud equivale a ~111.3 km, a 60° de latitud equivale a ~55.8 km, y en los polos es exactamente 0 km.'
    },
    {
      id: 'cq3',
      question: 'Si un punto se encuentra en las coordenadas 40° N, 3° O, ¿a qué hemisferios pertenece?',
      options: [
        'Hemisferio Sur y Hemisferio Oriental.',
        'Hemisferio Norte y Hemisferio Occidental.',
        'Hemisferio Norte y Hemisferio Oriental.',
        'Hemisferio Sur y Hemisferio Occidental.'
      ],
      correctIndex: 1,
      explanation: 'La latitud positiva (40° N) sitúa el punto en el Hemisferio Norte (al norte del ecuador), y la longitud oeste (3° O) lo sitúa en el Hemisferio Occidental (al oeste del meridiano de Greenwich).'
    },
    {
      id: 'cq4',
      question: '¿Cuántos grados de longitud corresponden teóricamente a una diferencia horaria de una hora solar?',
      options: [
        '10 grados de longitud.',
        '15 grados de longitud (360° divididos entre las 24 horas del día).',
        '30 grados de longitud.',
        '45 grados de longitud.'
      ],
      correctIndex: 1,
      explanation: 'Dado que la Tierra completa un giro axial de 360° en aproximadamente 24 horas, cada hora de rotación terrestre equivale a 15° de longitud (360° / 24 = 15°/h), base matemática de los husos horarios universales (UTC).'
    },
    {
      id: 'cq5',
      question: '¿Qué es la antípoda de un punto geográfico y cómo se calculan sus coordenadas?',
      options: [
        'El punto más cercano al nivel del mar en el mismo meridiano.',
        'El punto diametralmente opuesto en la esfera terrestre; su latitud tiene el mismo valor numérico pero signo opuesto (-Lat) y su longitud es el meridiano opuesto (Lon ± 180°).',
        'El punto que tiene las mismas coordenadas pero invertidas (Lat por Lon).',
        'El centro exacto del núcleo de la Tierra.'
      ],
      correctIndex: 1,
      explanation: 'La antípoda es el punto de la superficie terrestre diametralmente opuesto. Si un punto está en 40° N, 3° O, su antípoda se encuentra en 40° S, 177° E (en el océano Pacífico cerca de Nueva Zelanda).'
    }
  ]
};

// Utilidades matemáticas y de conversión
function decimalToDMS(decimal, isLatitude) {
  const dir = isLatitude
    ? (decimal >= 0 ? 'N' : 'S')
    : (decimal >= 0 ? 'E' : 'O');

  const abs = Math.abs(decimal);
  const degrees = Math.floor(abs);
  const minutesDec = (abs - degrees) * 60;
  const minutes = Math.floor(minutesDec);
  const seconds = ((minutesDec - minutes) * 60).toFixed(1);

  return `${degrees}° ${minutes}' ${seconds}" ${dir}`;
}

function calculateAntipode(lat, lon) {
  const antiLat = -lat;
  let antiLon = lon > 0 ? lon - 180 : lon + 180;
  if (antiLon === -180) antiLon = 180;
  return { lat: antiLat, lon: antiLon };
}

function getHemispheres(lat, lon) {
  const ns = lat >= 0 ? 'Hemisferio Norte' : 'Hemisferio Sur';
  const ew = lon >= 0 ? 'Hemisferio Oriental (Este)' : 'Hemisferio Occidental (Oeste)';
  return { ns, ew, label: `${ns} | ${ew}` };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    COORDINATES_DATA,
    decimalToDMS,
    calculateAntipode,
    getHemispheres
  };
}
