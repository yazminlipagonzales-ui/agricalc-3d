/**
 * js/ui.js
 * Módulo de interfaz de usuario, navegación SPA, datos de ejemplo
 * y análisis matemático dinámico con MathJax.
 */
(function (global) {
  "use strict";

  const app = global.app;

  app.ui = {
    EXAMPLES: [
      {
        label: "Finca Mediana (25 ha)",
        hectareas: 25,
        costoSiembra: 0.45,
        precioVenta: 1.35
      },
      {
        label: "Escala Regional (250,000 ha · D alcanza 0)",
        hectareas: 250000,
        costoSiembra: 0.35,
        precioVenta: 1.40
      },
      {
        label: "Cultivo Rentable Extenso (1,000,000 ha)",
        hectareas: 1000000,
        costoSiembra: 0.40,
        precioVenta: 1.50
      },
      {
        label: "Parcela Base (1 ha)",
        hectareas: 1,
        costoSiembra: 0.50,
        precioVenta: 1.20
      }
    ],

    formatInt(num) {
      return Math.round(num).toLocaleString("es-ES");
    },

    formatDecimal(num, decimals = 2) {
      return num.toLocaleString("es-ES", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    },

    formatTexNumber(num, decimals = 2) {
      return num.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    },

    formatCurrency(num) {
      const sign = num < 0 ? "-" : "";
      const absVal = Math.abs(num);
      return sign + "$" + absVal.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    },

    readInputs() {
      const haInput = parseFloat(document.getElementById("input-hectareas").value);
      const costoInput = parseFloat(document.getElementById("input-costo").value);
      const precioInput = parseFloat(document.getElementById("input-precio").value);

      app.state.inputs.hectareas = Number.isFinite(haInput) && haInput > 0 ? haInput : 1;
      app.state.inputs.costoSiembra = Number.isFinite(costoInput) && costoInput >= 0 ? costoInput : 0;
      app.state.inputs.precioVenta = Number.isFinite(precioInput) && precioInput >= 0 ? precioInput : 0;
    },

    loadExample() {
      app.state.exampleIndex = (app.state.exampleIndex + 1) % this.EXAMPLES.length;
      const ex = this.EXAMPLES[app.state.exampleIndex];

      document.getElementById("input-hectareas").value = ex.hectareas;
      document.getElementById("input-costo").value = ex.costoSiembra.toFixed(2);
      document.getElementById("input-precio").value = ex.precioVenta.toFixed(2);

      const statusEl = document.getElementById("example-status");
      if (statusEl) {
        statusEl.textContent = "Ejemplo cargado: " + ex.label;
        statusEl.classList.add("visible");
      }

      this.runCalculation();
    },

    renderResults(results) {
      document.getElementById("meta-m2").textContent = this.formatInt(results.m2);
      document.getElementById("meta-lado").textContent = this.formatDecimal(results.L);

      document.getElementById("legend-min").textContent = "Baja (" + this.formatDecimal(results.dMin, 4) + ")";
      document.getElementById("legend-max").textContent = "Alta (" + this.formatDecimal(results.dMax, 2) + ")";

      document.getElementById("res-plantas-totales").textContent = this.formatInt(results.totalPlantas);
      document.getElementById("res-plantas-infectadas").textContent = this.formatInt(results.infectadas);
      document.getElementById("res-supervivientes").textContent = this.formatInt(results.supervivientes);
      document.getElementById("res-perdidas").textContent = this.formatCurrency(results.perdidas);
      document.getElementById("res-ganancias").textContent = this.formatCurrency(results.ganancias);
    },

    typesetMathJax(targetEl) {
      if (!global.MathJax || typeof global.MathJax.typesetPromise !== "function") return;
      if (typeof global.MathJax.typesetClear === "function" && targetEl) {
        global.MathJax.typesetClear([targetEl]);
      }
      global.MathJax.typesetPromise(targetEl ? [targetEl] : undefined).catch(() => {});
    },

    renderMathAnalysis() {
      const container = document.getElementById("math-analysis-container");
      if (!container) return;

      const { hectareas, costoSiembra, precioVenta } = app.state.inputs;
      const r = app.state.results;
      const L = r.L;

      const d00 = app.math.computeDensity(0, 0);
      const dL0 = app.math.computeDensity(L, 0);
      const d0L = app.math.computeDensity(0, L);
      const dMid = app.math.computeDensity(L / 2, L / 2);
      const dLL = app.math.computeDensity(L, L);

      const relError = r.analyticIntegral > 0
        ? (Math.abs(r.infectadasTeoricas - r.analyticIntegral) / r.analyticIntegral) * 100
        : 0;

      const gradNorm = Math.sqrt(Math.pow(r.gradiente.x, 2) + Math.pow(r.gradiente.y, 2));
      const ux = r.gradiente.x / gradNorm;
      const uy = r.gradiente.y / gradNorm;

      const haTex = this.formatTexNumber(hectareas, hectareas % 1 === 0 ? 0 : 2);
      const m2Tex = this.formatTexNumber(r.m2, 0);
      const lTex = this.formatTexNumber(L, 2);
      const stepTex = this.formatTexNumber(r.step, 4);
      const cellAreaTex = this.formatTexNumber(r.cellArea, 4);
      const riemannRawTex = this.formatTexNumber(r.infectadasTeoricas, 2);
      const infFinalTex = this.formatTexNumber(r.infectadas, 0);
      const analyticTex = this.formatTexNumber(r.analyticIntegral, 2);
      const errTex = this.formatTexNumber(relError, 4);

      const totalTex = this.formatTexNumber(r.totalPlantas, 0);
      const survTex = this.formatTexNumber(r.supervivientes, 0);
      const costoTex = this.formatTexNumber(costoSiembra, 2);
      const precioTex = this.formatTexNumber(precioVenta, 2);
      const perdidasTex = this.formatTexNumber(r.perdidas, 2);
      const gananciasTex = this.formatTexNumber(r.ganancias, 2);

      const integralNote = L <= 50000
        ? `Como \\(L = ${lTex}\\text{ m} \\le 50{,}000\\text{ m}\\), se cumple \\(D(x,y) \\ge 0\\) en todo \\(R\\), por lo que la integral iterada exacta es \\[\\int_{0}^{${lTex}} \\int_{0}^{${lTex}} (10 - 0.0001x - 0.0001y)\\,dy\\,dx = 10L^2 - 0.0001L^3 = ${analyticTex}.\\]`
        : `Como \\(L = ${lTex}\\text{ m} > 50{,}000\\text{ m}\\), la densidad se anula a partir de la recta frontera \\(x + y = 100{,}000\\). Integrando sobre la subregión positiva \\(R^+ = \\{(x,y) \\in R : x + y \\le 100{,}000\\}\\), el valor analítico exacto es \\(${analyticTex}\\).`;

      const saturationNote = r.infectadasTeoricas > r.totalPlantas
        ? `Como la presión teórica de la integral (\\(${riemannRawTex}\\)) supera la capacidad real del cultivo (\\(P_{\\text{total}} = ${totalTex}\\)), se aplica la restricción física de saturación: \\[P_{\\text{inf}} = \\min(P_{\\text{total}},\\, I_R) = ${infFinalTex}\\text{ plantas (100\\% del cultivo).}\\]`
        : `La integral se encuentra dentro de la capacidad física del cultivo (\\(I_R \\le P_{\\text{total}}\\)), por lo que \\[P_{\\text{inf}} = \\min(P_{\\text{total}},\\, I_R) = ${infFinalTex}\\text{ plantas.}\\]`;

      const financialConclusion = r.ganancias >= 0
        ? `El balance neto es <strong>rentable</strong> (\\(+\\$${gananciasTex}\\)), dado que los ingresos por plantas supervivientes superan el costo total de siembra.`
        : `El balance neto presenta <strong>pérdida</strong> (\\(-\\$${this.formatTexNumber(Math.abs(r.ganancias), 2)}\\)), reflejando el impacto económico de la infección sobre la inversión inicial de siembra.`;

      container.innerHTML = `
        <div class="analysis-step">
          <h4>A. Geometría del Dominio \\(R\\)</h4>
          <div class="formula-box">
            \\[A = ${haTex}\\text{ ha} \\times 10{,}000\\,\\frac{\\text{m}^2}{\\text{ha}} = ${m2Tex}\\text{ m}^2 \\quad \\Longrightarrow \\quad L = \\sqrt{${m2Tex}} = ${lTex}\\text{ m}\\]
            \\[R = [0,\\,${lTex}] \\times [0,\\,${lTex}]\\]
          </div>
        </div>

        <div class="analysis-step">
          <h4>B. Evaluación Puntual de la Densidad \\(D(x,y)\\)</h4>
          <p class="analysis-note">Valores de la función \\(D(x,y) = \\max(0,\\,10 - 0.0001x - 0.0001y)\\) en puntos clave del terreno:</p>
          <div class="points-grid">
            <div class="point-item"><strong>Origen (Máx):</strong><br>\\(D(0, 0) = ${this.formatTexNumber(d00, 4)}\\)</div>
            <div class="point-item"><strong>Vértice Sup. Der.:</strong><br>\\(D(${lTex}, 0) = ${this.formatTexNumber(dL0, 4)}\\)</div>
            <div class="point-item"><strong>Vértice Inf. Izq.:</strong><br>\\(D(0, ${lTex}) = ${this.formatTexNumber(d0L, 4)}\\)</div>
            <div class="point-item"><strong>Centro:</strong><br>\\(D(${this.formatTexNumber(L / 2, 2)}, ${this.formatTexNumber(L / 2, 2)}) = ${this.formatTexNumber(dMid, 4)}\\)</div>
            <div class="point-item"><strong>Vértice Opuesto (Mín):</strong><br>\\(D(${lTex}, ${lTex}) = ${this.formatTexNumber(dLL, 4)}\\)</div>
          </div>
        </div>

        <div class="analysis-step">
          <h4>C. Suma de Riemann, Integral Exacta y Acotación Física</h4>
          <div class="formula-box">
            \\[\\Delta x = \\Delta y = \\frac{L}{100} = ${stepTex}\\text{ m}, \\qquad \\Delta A = (\\Delta x)^2 = ${cellAreaTex}\\text{ m}^2\\]
            \\[I_R \\approx \\sum_{i=0}^{99} \\sum_{j=0}^{99} D(x_i, y_j)\\,\\Delta A = ${riemannRawTex}\\]
          </div>
          <p class="analysis-note">${integralNote} Diferencia relativa entre la suma de Riemann y el valor analítico: \\(\\varepsilon_{\\text{rel}} = ${errTex}\\%\\).</p>
          <p class="analysis-note">${saturationNote}</p>
        </div>

        <div class="analysis-step">
          <h4>D. Gradiente y Dirección de Propagación</h4>
          <div class="formula-box">
            \\[\\nabla D(x,y) = \\langle -0.0001,\\,-0.0001 \\rangle, \\qquad \\|\\nabla D\\| = \\sqrt{(-0.0001)^2 + (-0.0001)^2} \\approx ${gradNorm.toExponential(4)}\\]
            \\[\\mathbf{u} = \\frac{\\nabla D}{\\|\\nabla D\\|} = \\left\\langle ${this.formatTexNumber(ux, 4)},\\,${this.formatTexNumber(uy, 4)} \\right\\rangle\\]
          </div>
          <p class="analysis-note">La densidad disminuye linealmente a razón de \\(0.0001\\text{ plantas/m}^2\\) por cada metro avanzado en \\(+x\\) o \\(+y\\), por lo que el gradiente apunta hacia \\((0,0)\\) (esquina superior izquierda).</p>
        </div>

        <div class="analysis-step">
          <h4>E. Balance Productivo y Financiero</h4>
          <div class="formula-box">
            \\[P_{\\text{total}} = 4 \\cdot ${m2Tex} = ${totalTex}\\text{ plantas}, \\qquad P_{\\text{sup}} = \\max(0,\\, P_{\\text{total}} - P_{\\text{inf}}) = ${survTex}\\text{ plantas}\\]
            \\[\\text{Pérdidas} = ${infFinalTex} \\times \\$${precioTex} = \\$${perdidasTex}\\]
            \\[\\text{Ganancias} = (${survTex} \\times \\$${precioTex}) - (${totalTex} \\times \\$${costoTex}) = ${r.ganancias < 0 ? "-" : ""}\\$${this.formatTexNumber(Math.abs(r.ganancias), 2)}\\]
          </div>
          <p class="analysis-note">${financialConclusion}</p>
        </div>
      `;

      if (app.state.activeDashboard === "dashboard-2") {
        this.typesetMathJax(container);
      }
    },

    runCalculation() {
      this.readInputs();
      const { hectareas, costoSiembra, precioVenta } = app.state.inputs;
      const results = app.math.calculateSimulation(hectareas, costoSiembra, precioVenta);
      app.state.results = results;

      this.renderResults(results);
      this.renderMathAnalysis();
      app.scene3d.updateVisualization();
    },

    switchDashboard(targetId) {
      app.state.activeDashboard = targetId;

      document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.target === targetId);
      });

      document.querySelectorAll(".dashboard-view").forEach((view) => {
        view.classList.toggle("active", view.id === targetId);
      });

      if (targetId === "dashboard-1") {
        if (!app.state.three.initialized) {
          app.scene3d.init("canvas-container");
        } else {
          setTimeout(() => app.scene3d.resize("canvas-container"), 30);
        }
      }

      if (targetId === "dashboard-2") {
        this.typesetMathJax(document.getElementById("dashboard-2"));
      }
    },

    bindEvents() {
      const form = document.getElementById("sim-form");
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const statusEl = document.getElementById("example-status");
        if (statusEl) statusEl.classList.remove("visible");
        this.runCalculation();
      });

      const exampleBtn = document.getElementById("btn-ejemplo");
      if (exampleBtn) {
        exampleBtn.addEventListener("click", () => {
          this.loadExample();
        });
      }

      document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.switchDashboard(btn.dataset.target);
        });
      });

      global.addEventListener("resize", () => {
        app.scene3d.resize("canvas-container");
      });
    },

    init() {
      this.bindEvents();
      this.runCalculation();

      if (app.state.activeDashboard === "dashboard-1") {
        app.scene3d.init("canvas-container");
      }
    }
  };
})(window);
