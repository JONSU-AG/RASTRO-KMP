/**
 * main.js
 * Orquestador principal de la simulación Terremotos y Ondas Sísmicas 3D.
 * Expone window.SEISMIC_APP para pruebas automatizadas e introspección.
 */

document.addEventListener('DOMContentLoaded', () => {
  const canvasContainer = document.getElementById('canvas-container');
  const seismogramCanvas = document.getElementById('seismogram-canvas');
  const controlsContainer = document.getElementById('controls-container');
  const educationContainer = document.getElementById('education-container');

  const scene = new SeismicScene(canvasContainer);
  const seismogram = new SeismogramView(seismogramCanvas);
  const controls = new SeismicControls(controlsContainer, scene, seismogram);
  const education = new EducationPanel(educationContainer, scene);

  // Sincronizar selección de onda
  controls.onWaveSelect = (waveType) => {
    education.render();
  };

  controls.onFaultSelect = (faultType) => {
    if (education.activeTab === 'focal') education.render();
  };

  window.SEISMIC_APP = {
    scene,
    seismogram,
    controls,
    education,
    data: SEISMIC_DATA,

    setWaveType: (type) => {
      scene.setWaveType(type);
      controls.container.querySelectorAll('.wave-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-wave') === type);
      });
      education.render();
    },
    setFaultType: (fault) => {
      scene.setFaultType(fault);
      controls.container.querySelectorAll('.fault-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-fault') === fault);
      });
      if (education.activeTab === 'focal') education.render();
    },
    setHypocenterDepth: (depth) => {
      scene.setHypocenterDepth(depth);
    },
    triggerEarthquake: () => {
      scene.triggerEarthquake();
      seismogram.reset();
    }
  };

  console.log(' Terremotos y Ondas Sísmicas 3D inicializado con éxito. window.SEISMIC_APP listo.');
});
