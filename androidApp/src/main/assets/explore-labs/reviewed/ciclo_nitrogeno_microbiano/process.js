/* Ciclo del nitrógeno dibujado por RASTRO (MIT): de la atmósfera al suelo, las plantas y de vuelta. */
(() => {
const K = ProcessKit;
const P = { n2: [200, 34], fijacion: [70, 128], amonio: [92, 236], nitrito: [200, 268], nitrato: [306, 236], asimilacion: [318, 128], desnit: [200, 160] };
const plant = `<path d="M330,96 v-34 M330,74 c-14,-6 -18,-18 -14,-24 c10,4 14,12 14,24 M330,70 c12,-8 20,-6 22,0 c-6,8 -14,8 -22,0" fill="#5aa43f" stroke="#2f6b2a" stroke-width="2"/>`;
const bact = (x, y) => `<rect x="${x - 9}" y="${y - 4}" width="18" height="8" rx="4" fill="#c27bd6" stroke="#6b2a7a" stroke-width="1"/>`;
K.start({
  title: 'Ciclo del nitrógeno', subtitle: 'El trabajo de los microorganismos · toca un paso',
  intro: 'El aire tiene 78 % de N₂, pero casi ningún ser vivo puede usarlo directamente. Las bacterias del suelo y de las raíces lo transforman en formas que las plantas absorben, y otras lo devuelven a la atmósfera.',
  svg: () => K.svg(`
    <rect x="0" y="0" width="400" height="190" fill="#e3f1ff"/><rect x="0" y="190" width="400" height="110" fill="#c9a77a"/>
    <path d="M0,190 Q100,180 200,190 T400,188" fill="#7a9a5b"/>${plant}
    ${bact(112, 168)}${bact(150, 250)}${bact(250, 284)}${bact(250, 220)}
    ${K.flow('M160,40 C100,52 76,80 72,108', '#2f86d6', { dot: '#8fc8ff' })}
    ${K.flow('M70,148 C70,184 76,206 86,218', '#7a5ab8', { dot: '#c7b2f0' })}
    ${K.flow('M120,248 C150,264 160,268 168,268', '#7a5ab8', { dot: '#c7b2f0' })}
    ${K.flow('M232,266 C262,262 280,252 292,246', '#7a5ab8', { dot: '#c7b2f0' })}
    ${K.flow('M310,218 C316,186 318,166 318,148', '#3d7a2c', { dot: '#9fd68a' })}
    ${K.flow('M286,224 C252,206 232,190 224,176', '#c0392b', { dot: '#ff8a80' })}
    ${K.flow('M200,142 C200,100 200,80 200,52', '#c0392b', { dot: '#ff8a80' })}
    ${K.label(200, 128, 'N₂ vuelve al aire', { size: 9, color: '#a33', max: 10 })}
    ${K.node('n2', ...P.n2, 120, 30, 'N₂ atmosférico', '#d6e9ff', { step: 0 })}
    ${K.node('fijacion', ...P.fijacion, 112, 40, 'Fijación biológica', '#e6dcff', { step: 1 })}
    ${K.node('amonio', ...P.amonio, 96, 30, 'Amonio (NH₄⁺)', '#fff1c2', { step: 2 })}
    ${K.node('nitrito', ...P.nitrito, 96, 30, 'Nitrito (NO₂⁻)', '#ffe0c2', { step: 3 })}
    ${K.node('nitrato', ...P.nitrato, 96, 30, 'Nitrato (NO₃⁻)', '#ffd6d1', { step: 4 })}
    ${K.node('asimilacion', ...P.asimilacion, 110, 36, 'Asimilación por plantas', '#c9f0d5', { step: 5 })}
    ${K.node('desnit', ...P.desnit, 106, 30, 'Desnitrificación', '#ffd6d1', { step: 6 })}`),
  nodes: [
    ['n2', 'N₂ atmosférico', 'El nitrógeno gaseoso forma el 78 % del aire. Su triple enlace es muy estable: plantas y animales no pueden usarlo así.', P.n2],
    ['fijacion', 'Fijación biológica', 'Bacterias como Rhizobium (en nódulos de las raíces de leguminosas) y algunas cianobacterias convierten el N₂ en amonio con la enzima nitrogenasa.', P.fijacion],
    ['amonio', 'Amonio', 'NH₄⁺ formado por la fijación y por la descomposición de restos orgánicos (amonificación).', P.amonio],
    ['nitrito', 'Nitrito', 'Bacterias nitrificantes (como Nitrosomonas) oxidan el amonio a nitrito.', P.nitrito],
    ['nitrato', 'Nitrato', 'Otras bacterias nitrificantes (como Nitrobacter) oxidan el nitrito a nitrato, la forma que más absorben las plantas.', P.nitrato],
    ['asimilacion', 'Asimilación por plantas', 'Las raíces absorben nitrato y amonio y los usan para fabricar aminoácidos, proteínas y ácidos nucleicos. Los animales lo obtienen al comer plantas.', P.asimilacion],
    ['desnit', 'Desnitrificación', 'En suelos sin oxígeno, bacterias desnitrificantes transforman el nitrato en N₂, que vuelve a la atmósfera y cierra el ciclo.', P.desnit]]
});
})();
