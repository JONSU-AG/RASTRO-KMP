/* Sistema nervioso autónomo dibujado por RASTRO (MIT): divisiones simpática y parasimpática con efectos opuestos. */
(() => {
const K = ProcessKit;
const P = { sna: [200, 40], simpatica: [96, 116], parasimpatica: [304, 116], corazon_mas: [96, 204], corazon_menos: [304, 204], organos: [200, 268] };
const heart = (x, y, c) => `<path d="M${x},${y + 10} c-14,-10 -18,-22 -8,-28 c6,-4 8,0 8,4 c0,-4 2,-8 8,-4 c10,6 6,18 -8,28 Z" fill="${c}" stroke="#7a1f2a" stroke-width="1.2"/>`;
const beat = (x, y, dur) => `<g transform="translate(${x} ${y})"><g>${heart(0, 0, '#e5484d')}<animateTransform attributeName="transform" type="scale" values="1;1.25;1" dur="${dur}s" repeatCount="indefinite"/></g></g>`;
K.start({
  title: 'Sistema nervioso autónomo', subtitle: 'Simpático y parasimpático · toca una parte',
  intro: 'El sistema nervioso autónomo controla funciones involuntarias. Sus dos divisiones suelen tener efectos opuestos: la simpática prepara para la acción («lucha o huida») y la parasimpática, para el reposo y la digestión.',
  svg: () => K.svg(`
    <rect x="12" y="76" width="176" height="160" rx="18" fill="#ffecec"/><rect x="212" y="76" width="176" height="160" rx="18" fill="#e8f2ff"/>
    ${K.label(56, 30, 'Lucha o huida', { size: 11, color: '#c0392b' })}${K.label(344, 30, 'Reposo y digestión', { size: 11, color: '#1d5fa0', max: 20 })}
    ${K.flow('M170,52 C130,70 108,86 100,98', '#c0392b', { dot: '#ff8a80' })}${K.flow('M230,52 C270,70 292,86 300,98', '#2f86d6', { dot: '#8fc8ff' })}
    ${K.flow('M96,134 L96,180', '#c0392b', { dot: '#ff8a80', dur: 1.2 })}${K.flow('M304,134 L304,180', '#2f86d6', { dot: '#8fc8ff', dur: 3.4 })}
    ${K.flow('M120,134 C150,190 170,232 180,252', '#c0392b', { dot: '#ff8a80', dots: 2 })}${K.flow('M280,134 C250,190 230,232 220,252', '#2f86d6', { dot: '#8fc8ff', dots: 2 })}
    ${beat(150, 196, .45)}${beat(352, 196, 1.3)}
    ${K.label(100, 230, 'pupilas dilatadas · bronquios abiertos', { size: 8.5, color: '#7a2f2a', weight: 600, max: 40 })}
    ${K.label(300, 230, 'saliva y digestión activas', { size: 8.5, color: '#1d4a7a', weight: 600, max: 40 })}
    ${K.node('sna', ...P.sna, 170, 32, 'Sistema nervioso autónomo', '#e6dcff', { step: 0 })}
    ${K.node('simpatica', ...P.simpatica, 130, 34, 'División simpática', '#ffd6d1', { step: 1 })}
    ${K.node('parasimpatica', ...P.parasimpatica, 130, 34, 'División parasimpática', '#d6e9ff', { step: 1 })}
    ${K.node('corazon_mas', ...P.corazon_mas, 104, 34, 'Corazón: aumenta frecuencia', '#ffd6d1', { step: 2, size: 9.5 })}
    ${K.node('corazon_menos', ...P.corazon_menos, 104, 34, 'Corazón: reduce frecuencia', '#d6e9ff', { step: 2, size: 9.5 })}
    ${K.node('organos', ...P.organos, 180, 32, 'Órganos con regulación específica', '#fff1c2', { step: 3 })}`),
  nodes: [
    ['sna', 'Sistema nervioso autónomo', 'Parte del sistema nervioso periférico que regula órganos internos sin que lo decidamos: corazón, vasos, glándulas, digestión, pupilas.', P.sna],
    ['simpatica', 'División simpática', 'Se activa ante el peligro o el esfuerzo. Sus neuronas salen de la médula torácica y lumbar; usa sobre todo noradrenalina y estimula la médula suprarrenal (adrenalina).', P.simpatica],
    ['parasimpatica', 'División parasimpática', 'Predomina en reposo. Sale del tronco encefálico (por ejemplo, el nervio vago) y de la médula sacra; usa acetilcolina.', P.parasimpatica],
    ['corazon_mas', 'Corazón: aumenta frecuencia', 'La estimulación simpática acelera el ritmo cardiaco y aumenta la fuerza de contracción.', P.corazon_mas],
    ['corazon_menos', 'Corazón: reduce frecuencia', 'El nervio vago (parasimpático) disminuye la frecuencia cardiaca.', P.corazon_menos],
    ['organos', 'Órganos con regulación específica', 'Cada órgano responde según sus receptores: el simpático dilata pupilas y bronquios y frena la digestión; el parasimpático contrae pupilas y activa la salivación y la digestión.', P.organos]]
});
})();
