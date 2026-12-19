/**
 * main.js
 * Orquestador principal de la simulación de Corrientes Oceánicas Interactivas.
 * Expone window.CURRENTS_APP para introspección y pruebas automatizadas.
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvasContainer = document.getElementById('canvas-container');
  const controlsContainer = document.getElementById('controls-container');
  const educationContainer = document.getElementById('education-container');

  const map = new OceanMap(canvasContainer);
  const controls = new CurrentsControls(controlsContainer, map);
  const education = new EducationPanel(educationContainer, map);

  // Sincronizar selección de corriente
  map.onCurrentSelect = (currentId) => {
    education.render();
  };

  // Sincronizar cambio de modo de filtro con pestañas educativas
  controls.onFilterChange = (mode) => {
    if (mode === 'upwelling') {
      education.setTab('upwelling');
    } else if (mode === 'enso') {
      education.setTab('enso');
    } else if (mode === 'winds') {
      education.setTab('gyres');
    } else {
      education.setTab('selected');
    }
  };

  window.CURRENTS_APP = {
    map,
    controls,
    education,
    data: CURRENTS_DATA,

    selectCurrent: (id) => {
      map.selectCurrent(id);
      education.render();
    },
    setFilter: (mode) => {
      map.setFilter(mode);
      controls.container.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
      });
      if (controls.onFilterChange) controls.onFilterChange(mode);
    },
    togglePlay: (play) => map.togglePlay(play)
  };

  console.log(' Corrientes Oceánicas Interactivas inicializado con éxito. window.CURRENTS_APP listo.');
});
