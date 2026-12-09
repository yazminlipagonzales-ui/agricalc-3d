/**
 * js/scene3d.js
 * Módulo de visualización 3D con Three.js (r128).
 * Crea PlaneGeometry una sola vez y solo actualiza el atributo de color y la flecha.
 */
(function (global) {
  "use strict";

  const app = global.app;

  app.scene3d = {
    COLOR_LOW: null,
    COLOR_MID: null,
    COLOR_HIGH: null,
    tempColor: null,

    init(containerId) {
      const tState = app.state.three;
      if (tState.initialized || tState.initializing) return;
      if (typeof global.THREE === "undefined") return;

      const container = document.getElementById(containerId);
      if (!container) return;

      tState.initializing = true;

      // Garantiza dimensiones no nulas antes de inicializar WebGL (Bug de carga 3D)
      const attemptSetup = () => {
        if (app.state.activeDashboard !== "dashboard-1") {
          tState.initializing = false;
          return;
        }

        const width = container.clientWidth;
        const height = container.clientHeight;
        if (width === 0 || height === 0) {
          setTimeout(attemptSetup, 60);
          return;
        }

        this.COLOR_LOW = new THREE.Color(0x2ecc71);
        this.COLOR_MID = new THREE.Color(0xf1c40f);
        this.COLOR_HIGH = new THREE.Color(0xe74c3c);
        this.tempColor = new THREE.Color();

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x101914);

        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 10.5, 9.5);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
        scene.add(ambientLight);

        // Geometría creada UNA SOLA VEZ
        const size = tState.planeSize;
        const segs = tState.segments;
        const geometry = new THREE.PlaneGeometry(size, size, segs, segs);
        const vertexCount = geometry.attributes.position.count;
        const colorBuffer = new Float32Array(vertexCount * 3);
        geometry.setAttribute("color", new THREE.BufferAttribute(colorBuffer, 3));

        const material = new THREE.MeshBasicMaterial({
          vertexColors: true,
          side: THREE.DoubleSide
        });

        const terrainMesh = new THREE.Mesh(geometry, material);
        terrainMesh.rotation.x = -Math.PI / 2;
        scene.add(terrainMesh);

        const grid = new THREE.GridHelper(size, 10, 0x2a3d32, 0x1e2d24);
        grid.position.y = 0.01;
        scene.add(grid);

        const dir = new THREE.Vector3(-1, 0, -1).normalize();
        const origin = new THREE.Vector3(1.6, 0.42, 1.6);
        const arrowHelper = new THREE.ArrowHelper(dir, origin, 4.4, 0xd90429, 1.05, 0.62);
        scene.add(arrowHelper);

        tState.scene = scene;
        tState.camera = camera;
        tState.renderer = renderer;
        tState.terrainMesh = terrainMesh;
        tState.arrowHelper = arrowHelper;
        tState.initialized = true;
        tState.initializing = false;

        this.updateVisualization();
      };

      setTimeout(attemptSetup, 30);
    },

    updateVisualization() {
      const tState = app.state.three;
      if (!tState.initialized) return;

      const { L, dMin, dMax, gradiente } = app.state.results;
      const range = dMax - dMin;
      const size = tState.planeSize;
      const halfSize = size / 2;
      const geometry = tState.terrainMesh.geometry;
      const posAttr = geometry.attributes.position;
      const colorAttr = geometry.attributes.color;
      const count = posAttr.count;

      for (let i = 0; i < count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);

        const u = (vx + halfSize) / size;
        const v = (halfSize - vy) / size;

        const x = u * L;
        const y = v * L;

        const density = app.math.computeDensity(x, y);
        let t = range > 1e-9 ? (density - dMin) / range : density / 10;
        t = Math.min(1, Math.max(0, t));

        if (t < 0.5) {
          this.tempColor.copy(this.COLOR_LOW).lerp(this.COLOR_MID, t * 2);
        } else {
          this.tempColor.copy(this.COLOR_MID).lerp(this.COLOR_HIGH, (t - 0.5) * 2);
        }
        colorAttr.setXYZ(i, this.tempColor.r, this.tempColor.g, this.tempColor.b);
      }

      colorAttr.needsUpdate = true;

      const dir = new THREE.Vector3(gradiente.x, 0, gradiente.y);
      if (dir.lengthSq() > 0) {
        dir.normalize();
      } else {
        dir.set(-1, 0, -1).normalize();
      }

      tState.arrowHelper.setDirection(dir);
      tState.arrowHelper.position.set(1.6, 0.42, 1.6);

      this.render();
    },

    resize(containerId) {
      const tState = app.state.three;
      if (!tState.initialized || app.state.activeDashboard !== "dashboard-1") return;

      const container = document.getElementById(containerId);
      if (!container) return;

      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;

      tState.camera.aspect = width / height;
      tState.camera.updateProjectionMatrix();
      tState.renderer.setSize(width, height);
      this.render();
    },

    render() {
      const tState = app.state.three;
      if (!tState.initialized) return;
      tState.renderer.render(tState.scene, tState.camera);
    }
  };
})(window);
