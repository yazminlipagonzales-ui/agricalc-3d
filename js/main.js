/**
 * js/main.js
 * Punto de entrada de la aplicación AgriCalc 3D.
 */
(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    if (global.app && global.app.ui) {
      global.app.ui.init();
    }
  });
})(window);
