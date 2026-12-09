/**
 * js/state.js
 * Estado global compartido (app.state) entre todos los módulos de AgriCalc 3D.
 */
(function (global) {
  "use strict";

  global.app = global.app || {};

  global.app.state = {
    activeDashboard: "dashboard-1",
    inputs: {
      hectareas: 1,
      costoSiembra: 0.50,
      precioVenta: 1.20
    },
    results: {
      m2: 10000,
      L: 100,
      step: 1,
      cellArea: 1,
      dMin: 9.98,
      dMax: 10,
      analyticIntegral: 99900,
      infectadasTeoricas: 99901,
      totalPlantas: 40000,
      infectadas: 40000,
      supervivientes: 0,
      perdidas: 48000,
      ganancias: -20000,
      gradiente: { x: -0.0001, y: -0.0001 }
    },
    exampleIndex: -1,
    three: {
      initialized: false,
      initializing: false,
      scene: null,
      camera: null,
      renderer: null,
      terrainMesh: null,
      arrowHelper: null,
      planeSize: 10,
      segments: 80
    }
  };
})(window);
