/**
 * js/math.js
 * Módulo de cálculo multivariable (densidad, suma de Riemann, integral analítica)
 * y modelo financiero con acotación física (infectadas <= totalPlantas).
 */
(function (global) {
  "use strict";

  const app = global.app;

  app.math = {
    GRAD_X: -0.0001,
    GRAD_Y: -0.0001,
    RIEMANN_STEPS: 100,
    PLANTS_PER_M2: 4,

    /**
     * Calcula D(x,y) = max(0, 10 - 0.0001*x - 0.0001*y).
     */
    computeDensity(x, y) {
      const val = 10 - (0.0001 * x) - (0.0001 * y);
      return val < 0 ? 0 : val;
    },

    /**
     * Calcula la integral doble exacta sobre R = [0, L]^2 acotada a D(x,y) >= 0.
     */
    computeAnalyticIntegral(L) {
      const S = 100000; // Recta frontera donde 10 - 0.0001*(x+y) = 0
      if (L <= S / 2) {
        return (10 * L * L) - (0.0001 * L * L * L);
      }
      if (L <= S) {
        return 0.0001 * (Math.pow(S, 3) - 2 * Math.pow(S - L, 3)) / 6;
      }
      return 0.0001 * Math.pow(S, 3) / 6;
    },

    /**
     * Ejecuta la simulación matemática y financiera completa.
     */
    calculateSimulation(hectareas, costoSiembra, precioVenta) {
      const m2 = hectareas * 10000;
      const L = (typeof global.math !== "undefined" && typeof global.math.sqrt === "function")
        ? global.math.sqrt(m2)
        : Math.sqrt(m2);

      // Suma de Riemann 100x100 con paso L/100
      const steps = this.RIEMANN_STEPS;
      const step = L / steps;
      const cellArea = step * step;
      let infectadasTeoricas = 0;

      for (let ix = 0; ix < steps; ix++) {
        const x = ix * step;
        for (let iy = 0; iy < steps; iy++) {
          const y = iy * step;
          infectadasTeoricas += this.computeDensity(x, y) * cellArea;
        }
      }

      const dMax = this.computeDensity(0, 0);
      const dMin = this.computeDensity(L, L);
      const analyticIntegral = this.computeAnalyticIntegral(L);

      const totalPlantas = m2 * this.PLANTS_PER_M2;
      // Regla física: las plantas infectadas nunca pueden superar a las existentes
      const infectadas = Math.min(totalPlantas, infectadasTeoricas);
      const supervivientes = Math.max(0, totalPlantas - infectadas);
      const perdidas = infectadas * precioVenta;
      const ganancias = (supervivientes * precioVenta) - (totalPlantas * costoSiembra);

      return {
        m2,
        L,
        step,
        cellArea,
        dMin,
        dMax,
        analyticIntegral,
        infectadasTeoricas,
        totalPlantas,
        infectadas,
        supervivientes,
        perdidas,
        ganancias,
        gradiente: { x: this.GRAD_X, y: this.GRAD_Y }
      };
    }
  };
})(window);
