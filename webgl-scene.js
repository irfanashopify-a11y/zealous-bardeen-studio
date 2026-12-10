/**
 * ============================================================================
 * GLITTER PARTICLE "SUBHAN AZIZ" + AMBIENT WAVE PARTICLES (THREE.JS)
 * ============================================================================
 * - 4.0s slow intro assembly into "SUBHAN AZIZ"
 * - Baby Blue particle palette
 * - Wide scatter on hover -> holds ~1s -> slowly returns over ~2s
 * - 2,200+ ambient wave particles in the background
 * ============================================================================
 */
(function () {
  const canvas = document.getElementById("webgl-canvas");
  if (!canvas || typeof window.THREE === "undefined") return;

  const THREE = window.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 10);

  function setSize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }
  setSize();

  // ==================== 0. ANIMATED WATER WAVES BACKGROUND ====================
  const TRAIL_LEN = 12;
  const trailPoints = Array.from({ length: TRAIL_LEN }, () => new THREE.Vector2(-10, -10));
  const trailTimes = new Float32Array(TRAIL_LEN).fill(-100);
  let trailIdx = 0;

  const waterUniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uTrail: { value: trailPoints },
    uTrailTime: { value: trailTimes }
  };

  const waterGeo = new THREE.PlaneGeometry(40, 24);
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform vec2 uResolution;
      uniform vec2 uTrail[12];
      uniform float uTrailTime[12];
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
        float t = uTime * 0.65;

        // Multi-layered flowing water waves
        float w1 = sin(uv.x * 10.0 + t + sin(uv.y * 6.0 + t * 0.7) * 0.8);
        float w2 = cos(uv.y * 12.0 - t * 0.85 + cos(uv.x * 7.0 - t * 0.5) * 0.7);
        float w3 = sin((uv.x + uv.y) * 9.0 + t * 1.1);

        // Subtle mouse water ripple
        float d = distance(uv, uMouse);
        float mouseWave = sin(d * 28.0 - uTime * 4.5) * exp(-d * 5.0) * 0.45;

        float wave = (w1 + w2 + w3) * 0.33 + mouseWave;
        float caustic = smoothstep(0.15, 0.95, wave * 0.5 + 0.5);

        // Soft Baby Blue / Light Blue water palette
        vec3 deepWater = vec3(0.81, 0.90, 0.99);
        vec3 midWater  = vec3(0.88, 0.94, 1.00);
        vec3 crest     = vec3(0.97, 0.99, 1.00);

        vec3 col = mix(deepWater, midWater, caustic);
        col = mix(col, crest, pow(caustic, 3.0) * 0.75);

        // Click-triggered pebble-in-water expanding white ripples
        float whiteRipple = 0.0;
        for (int i = 0; i < 12; i++) {
          float age = uTime - uTrailTime[i];
          if (age >= 0.0 && age < 1.2) {
            float td = distance(uv * aspect, uTrail[i] * aspect);
            float radius = age * 0.24; // compact expanding ring
            float ringDist = abs(td - radius);
            float ring = smoothstep(0.025, 0.0, ringDist);
            float innerRings = (0.5 + 0.5 * sin(td * 95.0 - age * 14.0)) * smoothstep(0.06, 0.0, ringDist);
            float fade = exp(-age * 2.2);
            whiteRipple += (ring * 0.75 + innerRings * 0.45) * fade;
          }
        }
        whiteRipple = clamp(whiteRipple, 0.0, 0.9);
        col = mix(col, vec3(1.0), whiteRipple);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false
  });

  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, 0, -9);
  scene.add(waterMesh);

  // ==================== 1. SAMPLE "SUBHAN AZIZ" INTO PARTICLE TARGETS ====================
  function sampleTextTargets() {
    const off = document.createElement("canvas");
    const ctx = off.getContext("2d");
    const w = 1400;
    const h = 360;
    off.width = w;
    off.height = h;

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 185px "Space Grotesk", "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SUBHAN AZIZ", w / 2, h / 2);

    const imgData = ctx.getImageData(0, 0, w, h).data;
    const targets = [];
    const isEdge = [];
    const step = 2; // denser particles for crisp SUBHAN AZIZ

    const worldScaleX = window.innerWidth < 768 ? 7.2 : 13.5;
    const worldScaleY = worldScaleX * (h / w);

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const idx = (y * w + x) * 4;
        if (imgData[idx] > 128) {
          // Check neighbors to detect title border/edge pixels
          const left = x >= step ? imgData[(y * w + (x - step)) * 4] : 0;
          const right = x + step < w ? imgData[(y * w + (x + step)) * 4] : 0;
          const up = y >= step ? imgData[((y - step) * w + x) * 4] : 0;
          const down = y + step < h ? imgData[((y + step) * w + x) * 4] : 0;
          const edge = left <= 128 || right <= 128 || up <= 128 || down <= 128;

          const wx = (x / w - 0.5) * worldScaleX;
          const wy = -(y / h - 0.5) * worldScaleY;
          targets.push(wx, wy, (Math.random() - 0.5) * 0.14);
          isEdge.push(edge ? 1 : 0);
        }
      }
    }
    return { positions: new Float32Array(targets), isEdge };
  }

  const sampled = sampleTextTargets();
  const targetPositions = sampled.positions;
  const edgeFlags = sampled.isEdge;
  const count = targetPositions.length / 3;

  const currentPositions = new Float32Array(count * 3);
  const startPositions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const holdTimers = new Float32Array(count); // ~1s hold before returning
  const phases = new Float32Array(count);
  const baseColors = new Float32Array(count * 3);
  const currentColors = new Float32Array(count * 3);

  // Baby Blue inner + White Water-Foam borders
  const cBaby1 = new THREE.Color(0x89cff0); // classic baby blue
  const cBaby2 = new THREE.Color(0x7dd3fc); // sky baby blue
  const cWhiteWater = new THREE.Color(0xffffff); // crisp white water border
  const cHoverTint = new THREE.Color(0x38bdf8);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    startPositions[i3] = (Math.random() - 0.5) * 22;
    startPositions[i3 + 1] = (Math.random() - 0.5) * 13;
    startPositions[i3 + 2] = (Math.random() - 0.5) * 8;

    currentPositions[i3] = startPositions[i3];
    currentPositions[i3 + 1] = startPositions[i3 + 1];
    currentPositions[i3 + 2] = startPositions[i3 + 2];

    phases[i] = Math.random() * Math.PI * 2;

    const col = Math.random() < 0.55 ? cBaby1 : cBaby2;
    baseColors[i3] = col.r;
    baseColors[i3 + 1] = col.g;
    baseColors[i3 + 2] = col.b;

    currentColors[i3] = col.r;
    currentColors[i3 + 1] = col.g;
    currentColors[i3 + 2] = col.b;
  }

  const textGeo = new THREE.BufferGeometry();
  textGeo.setAttribute("position", new THREE.BufferAttribute(currentPositions, 3));
  textGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  textGeo.setAttribute("aColor", new THREE.BufferAttribute(currentColors, 3));

  const textMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPixelRatio;
      attribute float aPhase;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vSparkle;

      void main() {
        vColor = aColor;
        vSparkle = 0.55 + 0.45 * sin(uTime * 4.5 + aPhase * 8.0);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = (1.3 + vSparkle * 0.9) * uPixelRatio * (10.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vSparkle;
      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        if (d > 0.5) discard;
        float core = smoothstep(0.35, 0.0, d);
        float alpha = smoothstep(0.5, 0.1, d) * vSparkle;
        vec3 shine = vColor + vec3(0.28) * core * pow(vSparkle, 2.0);
        gl_FragColor = vec4(shine, alpha);
      }
    `,
    transparent: true,
    depthWrite: false
  });

  const textPoints = new THREE.Points(textGeo, textMat);
  scene.add(textPoints);

  // ==================== 2. AMBIENT BACKGROUND WAVE PARTICLES (2,200) ====================
  const bgCount = 2200;
  const bgPos = new Float32Array(bgCount * 3);
  const bgBase = new Float32Array(bgCount * 3);
  const bgScale = new Float32Array(bgCount);
  const bgBaseColors = new Float32Array(bgCount * 3);
  const bgCurrColors = new Float32Array(bgCount * 3);

  const bgC1 = new THREE.Color(0x60a5fa);
  const bgC2 = new THREE.Color(0x93c5fd);
  const bgC3 = new THREE.Color(0xffffff);
  const bgHover = new THREE.Color(0x1d4ed8);

  for (let i = 0; i < bgCount; i++) {
    const i3 = i * 3;
    const x = (Math.random() - 0.5) * 26;
    const y = (Math.random() - 0.5) * 15;
    const z = -2.2 - Math.random() * 5.5;
    bgPos[i3] = x;
    bgPos[i3 + 1] = y;
    bgPos[i3 + 2] = z;
    bgBase[i3] = x;
    bgBase[i3 + 1] = y;
    bgBase[i3 + 2] = z;
    bgScale[i] = 0.6 + Math.random() * 1.4;

    const pick = Math.random();
    const c = pick < 0.45 ? bgC1 : pick < 0.8 ? bgC2 : bgC3;
    bgBaseColors[i3] = c.r;
    bgBaseColors[i3 + 1] = c.g;
    bgBaseColors[i3 + 2] = c.b;
    bgCurrColors[i3] = c.r;
    bgCurrColors[i3 + 1] = c.g;
    bgCurrColors[i3 + 2] = c.b;
  }

  const bgGeo = new THREE.BufferGeometry();
  bgGeo.setAttribute("position", new THREE.BufferAttribute(bgPos, 3));
  bgGeo.setAttribute("aScale", new THREE.BufferAttribute(bgScale, 1));
  bgGeo.setAttribute("aColor", new THREE.BufferAttribute(bgCurrColors, 3));

  const bgMat = new THREE.ShaderMaterial({
    uniforms: {
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
    },
    vertexShader: `
      uniform float uPixelRatio;
      attribute float aScale;
      attribute vec3 aColor;
      varying vec3 vColor;
      void main() {
        vColor = aColor;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aScale * 3.0 * uPixelRatio * (10.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.1, d) * 0.48;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false
  });

  const bgPoints = new THREE.Points(bgGeo, bgMat);
  scene.add(bgPoints);

  // ==================== 3. MOUSE WORLD PROJECTION ====================
  const mouseWorld = new THREE.Vector2(999, 999);
  window.addEventListener(
    "mousemove",
    (e) => {
      const ux = e.clientX / window.innerWidth;
      const uy = 1.0 - e.clientY / window.innerHeight;
      waterUniforms.uMouse.value.set(ux, uy);
      const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
      const vFov = (camera.fov * Math.PI) / 180;
      const height = 2 * Math.tan(vFov / 2) * camera.position.z;
      const width = height * camera.aspect;
      mouseWorld.x = ndcX * (width / 2);
      mouseWorld.y = ndcY * (height / 2);
    },
    { passive: true }
  );

  window.addEventListener(
    "click",
    (e) => {
      const ux = e.clientX / window.innerWidth;
      const uy = 1.0 - e.clientY / window.innerHeight;
      trailPoints[trailIdx].set(ux, uy);
      trailTimes[trailIdx] = waterUniforms.uTime.value;
      trailIdx = (trailIdx + 1) % TRAIL_LEN;
    },
    { passive: true }
  );

  window.addEventListener("mouseleave", () => {
    mouseWorld.set(999, 999);
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    setSize();
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    textMat.uniforms.uPixelRatio.value = pr;
    bgMat.uniforms.uPixelRatio.value = pr;
  });

  // ==================== 4. ANIMATION LOOP ====================
  const clock = new THREE.Clock();
  const introDuration = 2.0; // 2 seconds smooth spread-in assembly

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  let targetScroll = 0;
  let currentScroll = 0;
  window.addEventListener(
    "scroll",
    () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    },
    { passive: true }
  );

  let prevTime = 0;

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const dt = Math.min(elapsed - prevTime, 0.05);
    prevTime = elapsed;

    currentScroll += (targetScroll - currentScroll) * 0.08;
    waterUniforms.uTime.value = elapsed;
    textMat.uniforms.uTime.value = elapsed;

    const introProgress = Math.min(elapsed / introDuration, 1);
    const eased = easeOutCubic(introProgress);

    const posArr = textGeo.attributes.position.array;
    const colArr = textGeo.attributes.aColor.array;
    const repelRadius = 0.65; // tight radius: only the hovered letter/word

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Blend between assembled text and scattered positions on scroll-down
      const tx = targetPositions[i3] + (startPositions[i3] - targetPositions[i3]) * currentScroll;
      const ty = targetPositions[i3 + 1] + (startPositions[i3 + 1] - targetPositions[i3 + 1]) * currentScroll;
      const tz = targetPositions[i3 + 2] + (startPositions[i3 + 2] - targetPositions[i3 + 2]) * currentScroll;

      if (introProgress < 1) {
        posArr[i3] = startPositions[i3] + (tx - startPositions[i3]) * eased;
        posArr[i3 + 1] = startPositions[i3 + 1] + (ty - startPositions[i3 + 1]) * eased;
        posArr[i3 + 2] = startPositions[i3 + 2] + (tz - startPositions[i3 + 2]) * eased;
      } else {
        const dx = posArr[i3] - mouseWorld.x;
        const dy = posArr[i3 + 1] - mouseWorld.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        let isHovered = false;
        if (dist < repelRadius && dist > 0.001) {
          isHovered = true;
          holdTimers[i] = 0.55;
          const force = (1 - dist / repelRadius) * 0.032; // gentle localized spread
          velocities[i3] += (dx / dist) * force;
          velocities[i3 + 1] += (dy / dist) * force;
          velocities[i3 + 2] += (Math.random() - 0.5) * force * 0.25;
        }

        if (holdTimers[i] > 0) {
          holdTimers[i] -= dt;
        } else {
          // Even slower, graceful return speed
          velocities[i3] += (tx - posArr[i3]) * 0.007;
          velocities[i3 + 1] += (ty - posArr[i3 + 1]) * 0.007;
          velocities[i3 + 2] += (tz - posArr[i3 + 2]) * 0.007;
        }

        velocities[i3] *= 0.935;
        velocities[i3 + 1] *= 0.935;
        velocities[i3 + 2] *= 0.935;

        posArr[i3] += velocities[i3];
        posArr[i3 + 1] += velocities[i3 + 1];
        posArr[i3 + 2] += velocities[i3 + 2];

        const targetR = isHovered || holdTimers[i] > 0 ? cHoverTint.r : baseColors[i3];
        const targetG = isHovered || holdTimers[i] > 0 ? cHoverTint.g : baseColors[i3 + 1];
        const targetB = isHovered || holdTimers[i] > 0 ? cHoverTint.b : baseColors[i3 + 2];

        colArr[i3] += (targetR - colArr[i3]) * 0.08;
        colArr[i3 + 1] += (targetG - colArr[i3 + 1]) * 0.08;
        colArr[i3 + 2] += (targetB - colArr[i3 + 2]) * 0.08;
      }
    }
    textGeo.attributes.position.needsUpdate = true;
    textGeo.attributes.aColor.needsUpdate = true;

    // Background Wave Particles (2,200)
    const bgArr = bgGeo.attributes.position.array;
    const bgColArr = bgGeo.attributes.aColor.array;

    for (let i = 0; i < bgCount; i++) {
      const i3 = i * 3;
      const bx = bgBase[i3];
      const by = bgBase[i3 + 1];

      const waveY = Math.sin(bx * 0.42 + elapsed * 0.95) * 0.42;
      const waveX = Math.cos(by * 0.42 + elapsed * 0.7) * 0.22;

      let targetX = bx + waveX;
      let targetY = by + waveY;

      const dx = targetX - mouseWorld.x;
      const dy = targetY - mouseWorld.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let bgHovered = false;
      if (dist < 2.6 && dist > 0.001) {
        bgHovered = true;
        const push = (1 - dist / 2.6) * 0.55;
        targetX += (dx / dist) * push;
        targetY += (dy / dist) * push;
      }

      bgArr[i3] += (targetX - bgArr[i3]) * 0.045;
      bgArr[i3 + 1] += (targetY - bgArr[i3 + 1]) * 0.045;

      const tr = bgHovered ? bgHover.r : bgBaseColors[i3];
      const tg = bgHovered ? bgHover.g : bgBaseColors[i3 + 1];
      const tb = bgHovered ? bgHover.b : bgBaseColors[i3 + 2];
      bgColArr[i3] += (tr - bgColArr[i3]) * 0.06;
      bgColArr[i3 + 1] += (tg - bgColArr[i3 + 1]) * 0.06;
      bgColArr[i3 + 2] += (tb - bgColArr[i3 + 2]) * 0.06;
    }
    bgGeo.attributes.position.needsUpdate = true;
    bgGeo.attributes.aColor.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();
})();
