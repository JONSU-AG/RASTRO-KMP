/**
 * main.js
 * Punto de entrada y orquestación de la aplicación Estaciones del Año 3D.
 * Expone window.SEASONS_APP para introspección y pruebas automatizadas.
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvasContainer = document.getElementById('canvas-container');
  const controlsContainer = document.getElementById('controls-container');
  const educationContainer = document.getElementById('education-container');

  // Inicializar componentes
  const scene = new SeasonsScene(canvasContainer);
  const controls = new SeasonsControls(controlsContainer, scene);
  const education = new EducationPanel(educationContainer, scene);

  // Escuchar cambios orbitales
  controls.onAngleChange = (angleDeg) => {
    education.updateEventInfo();
  };

  // Exponer API global
  window.SEASONS_APP = {
    scene,
    controls,
    education,
    data: SEASONS_DATA,

    // Métodos de conveniencia para pruebas y accesibilidad
    setOrbitAngle: (deg) => {
      scene.setOrbitAngle(deg);
      education.updateEventInfo();
      const slider = document.getElementById('orbit-range');
      if (slider) slider.value = deg;
    },
    getOrbitAngle: () => scene.getOrbitAngleDeg(),
    setViewMode: (mode) => scene.setViewMode(mode),
    togglePlay: (play) => scene.togglePlay(play),
    setSpeed: (speed) => scene.setSpeed(speed),
    getEvent: () => scene.getCurrentAstronomicalEvent()
  };

  console.log(' Estaciones del Año 3D inicializado con éxito. window.SEASONS_APP listo.');
});
