/* Corrientes oceánicas principales (trazos aproximados en lon, lat), compartidas por la guía plana y el globo 3D. RASTRO (MIT). */
window.RASTRO_CURRENTS = [
  // [parte, nombre visible, cálida?, puntos]
  ['humboldt', 'Humboldt', false, [[-76, -45], [-74, -33], [-73, -24], [-76, -15], [-80, -8], [-84, -3], [-90, -1]]],
  ['frias', 'California', false, [[-132, 48], [-126, 38], [-120, 30], [-114, 22]]],
  ['frias', 'Canarias', false, [[-14, 42], [-17, 30], [-19, 22], [-22, 14]]],
  ['frias', 'Benguela', false, [[16, -36], [12, -26], [10, -16], [7, -8]]],
  ['frias', 'Labrador', false, [[-62, 62], [-55, 52], [-50, 44]]],
  ['frias', 'Oyashio', false, [[160, 54], [152, 46], [146, 40]]],
  ['calidas', 'Golfo', true, [[-82, 25], [-77, 32], [-68, 38], [-50, 42], [-32, 47], [-15, 53], [-2, 60]]],
  ['calidas', 'Kuroshio', true, [[124, 21], [129, 28], [137, 33], [146, 37], [160, 39]]],
  ['calidas', 'Brasil', true, [[-35, -9], [-39, -18], [-45, -27], [-52, -37]]],
  ['calidas', 'Agujas', true, [[42, -12], [37, -24], [30, -32], [22, -37]]],
  ['calidas', 'Australiana del este', true, [[156, -14], [155, -24], [153, -33]]],
  ['ecuatoriales', 'Ecuatorial del sur', true, [[-92, -2], [-115, -3], [-140, -4], [-165, -5]]],
  ['ecuatoriales', 'Ecuatorial del norte', true, [[-108, 13], [-130, 13], [-155, 14], [-175, 14]]],
  ['contracorriente', 'Contracorriente ecuatorial', true, [[-175, 6], [-150, 6], [-120, 6], [-95, 5]]],
  ['circumpolar', 'Circumpolar antártica', false, [...Array(37)].map((_, i) => [-180 + i * 10, -58 + 3 * Math.sin(i * .7)])]
];
