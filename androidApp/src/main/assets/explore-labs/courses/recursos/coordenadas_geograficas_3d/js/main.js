/**
 * main.js
 * Orquestador principal de Coordenadas Geográficas Interactivas 3D.
 * Expone window.GEO_APP para pruebas automatizadas e introspección.
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvasContainer = document.getElementById('canvas-container');
  const controlsContainer = document.getElementById('controls-container');
  const educationContainer = document.getElementById('education-container');

  const scene = new GlobeScene(canvasContainer);
  const controls = new CoordinatesControls(controlsContainer, scene);
  const education = new EducationPanel(educationContainer, scene);

  // Sincronizar cambios en tiempo real
  scene.onCoordinatesChange = (lat, lon) => {
    if (controls.updateUI) controls.updateUI(lat, lon);
    if (education.activeTab === 'antipodes') education.render();
  };

  window.GEO_APP = {
    scene,
    controls,
    education,
    data: COORDINATES_DATA,

    setCoordinates: (lat, lon, anim = false) => {
      scene.setCoordinates(lat, lon, anim);
    },
    getCoordinates: () => ({ lat: scene.currentLat, lon: scene.currentLon }),
    setHemisphereMode: (mode) => scene.setHemisphereMode(mode),
    toggleGrid: (vis) => scene.toggleGrid(vis),
    toggleAutoRotate: (rot) => scene.toggleAutoRotate(rot)
  };

  console.log(' Coordenadas Geográficas 3D inicializado con éxito. window.GEO_APP listo.');
});
