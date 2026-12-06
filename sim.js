(function () {
  const MODES = {
    calm: {
      code: 'CALM_SWELL_0.8M',
      amp: 0.28,
      freq: 1.15,
      speed: 1.35,
      kw: 142,
      eff: '84.2%',
      annual: { ru: '1.24 ГВт·ч', en: '1.24 GWh' },
      stroke: { ru: '0.48 м/с • 8.4 с', en: '0.48 m/s • 8.4 s' },
      title: { ru: 'Штиль (до 1.0 м)', en: 'Calm Swell (≤ 1.0 m)' },
      desc: {
        ru: 'Даже при минимальной зыби 0.4–1.0 м фазовый резонатор удерживает стабильную генерацию базовой нагрузки без простоя.',
        en: 'Even in minimal 0.4–1.0 m swell, the phase resonator maintains steady baseload generation with zero downtime.'
      },
      coilColor: 0x0ea5e9
    },
    moderate: {
      code: 'MODERATE_SWELL_2.5M',
      amp: 0.72,
      freq: 1.45,
      speed: 1.95,
      kw: 685,
      eff: '89.4%',
      annual: { ru: '5.98 ГВт·ч', en: '5.98 GWh' },
      stroke: { ru: '1.45 м/с • 6.2 с', en: '1.45 m/s • 6.2 s' },
      title: { ru: 'Средняя волна (2–3 м)', en: 'Moderate Swell (2–3 m)' },
      desc: {
        ru: 'Оптимальный крейсерский режим для большинства прибрежных акваторий. Линейный генератор работает в резонансе с периодом волны.',
        en: 'Optimal cruising regime for most coastal waters. The linear generator operates in full resonance with the wave period.'
      },
      coilColor: 0x00d2ff
    },
    storm: {
      code: 'HIGH_SWELL_6.0M',
      amp: 1.45,
      freq: 1.75,
      speed: 2.65,
      kw: 1840,
      eff: '91.2%',
      annual: { ru: '16.1 ГВт·ч', en: '16.1 GWh' },
      stroke: { ru: '2.85 м/с • 4.9 с', en: '2.85 m/s • 4.9 s' },
      title: { ru: 'Высокая волна (4–8 м)', en: 'High Swell (4–8 m)' },
      desc: {
        ru: 'Активное гидродинамическое демпфирование защищает конструкцию от перегрузок, превращая штормовую энергию в пиковую мощность.',
        en: 'Active hydrodynamic damping protects the structure from overload while converting storm energy into peak grid power.'
      },
      coilColor: 0x10b981
    }
  };

  let currentMode = 'moderate';
  let currentLang = 'ru';
  let targetAmp = MODES.moderate.amp;
  let targetFreq = MODES.moderate.freq;
  let targetSpeed = MODES.moderate.speed;
  let simAmp = targetAmp;
  let simFreq = targetFreq;
  let simSpeed = targetSpeed;

  function updateHUD() {
    const m = MODES[currentMode];
    const elCode = document.getElementById('hudModeCode');
    const elTitle = document.getElementById('simModeTitle');
    const elOut = document.getElementById('simOutputVal');
    const elEff = document.getElementById('simEffVal');
    const elAnn = document.getElementById('simAnnualVal');
    const elStroke = document.getElementById('simStrokeVal');
    const elDesc = document.getElementById('simModeDesc');

    if (elCode) elCode.textContent = m.code;
    if (elTitle) elTitle.textContent = m.title[currentLang];
    if (elOut) elOut.textContent = `${m.kw.toLocaleString('en-US')} ${currentLang === 'ru' ? 'кВт' : 'kW'}`;
    if (elEff) elEff.textContent = m.eff;
    if (elAnn) elAnn.textContent = m.annual[currentLang];
    if (elStroke) elStroke.textContent = m.stroke[currentLang];
    if (elDesc) elDesc.textContent = m.desc[currentLang];
  }

  window.setWaveSimLang = function (lang) {
    currentLang = lang;
    updateHUD();
  };

  function initThree() {
    const canvas = document.getElementById('wecCanvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030711, 0.042);

    const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / (canvas.clientHeight || 420), 0.1, 100);
    const defaultCam = { theta: 0.65, phi: 1.08, radius: 13.5 };
    let camState = { ...defaultCam };

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    function handleResize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    handleResize();
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => requestAnimationFrame(handleResize)).observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', handleResize);
    }

    // Lighting
    scene.add(new THREE.AmbientLight(0x38bdf8, 0.55));
    const keyLight = new THREE.DirectionalLight(0x00d2ff, 1.5);
    keyLight.position.set(8, 12, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x10b981, 1.8, 25);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Ocean Mesh
    const oceanGeo = new THREE.PlaneGeometry(34, 34, 68, 68);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x06162d,
      emissive: 0x020c1b,
      roughness: 0.25,
      metalness: 0.65,
      wireframe: false,
      flatShading: true
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    scene.add(oceanMesh);

    // Subtle Wireframe Overlay on Ocean for Engineering Digital-Twin Look
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00d2ff,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    });
    const oceanWire = new THREE.Mesh(oceanGeo, wireMat);
    oceanWire.position.y = 0.02;
    scene.add(oceanWire);

    // WEC Generator Assembly
    const wecGroup = new THREE.Group();
    scene.add(wecGroup);

    const hullMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.22 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.3 });
    const coilMat = new THREE.MeshStandardMaterial({
      color: 0x00d2ff,
      emissive: 0x00d2ff,
      emissiveIntensity: 1.4,
      roughness: 0.2
    });

    // Central Spar
    const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 5.2, 24), darkMetalMat);
    spar.position.y = -0.3;
    wecGroup.add(spar);

    // Submerged Heave Plate
    const heavePlate = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.18, 32), darkMetalMat);
    heavePlate.position.y = -2.7;
    wecGroup.add(heavePlate);

    // Floating Hydrodynamic Pontoon Group (heaves relative to spar)
    const pontoonGroup = new THREE.Group();
    wecGroup.add(pontoonGroup);

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.42, 18, 42), hullMat);
    outerRing.rotation.x = Math.PI / 2;
    pontoonGroup.add(outerRing);

    // 4 Radial Struts
    for (let i = 0; i < 4; i++) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 3.2), darkMetalMat);
      strut.rotation.y = (i * Math.PI) / 4;
      pontoonGroup.add(strut);
    }

    // Glowing Magnetic Induction Coils
    const coils = [];
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.07, 12, 28), coilMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = 0.55 + i * 0.45;
      wecGroup.add(coil);
      coils.push(coil);
    }

    // Top Sensor Mast & Beacon
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.2, 16), hullMat);
    mast.position.y = 2.6;
    wecGroup.add(mast);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), coilMat);
    beacon.position.y = 3.25;
    wecGroup.add(beacon);

    // Pointer Orbit Controls
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    window.addEventListener('pointerup', () => { isDragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      camState.theta -= dx * 0.007;
      camState.phi = Math.max(0.45, Math.min(1.42, camState.phi - dy * 0.006));
    });

    const resetBtn = document.getElementById('resetCamBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        camState = { ...defaultCam };
      });
    }

    // Mode Buttons
    document.querySelectorAll('.wave-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-wave-mode');
        if (!MODES[mode]) return;
        currentMode = mode;
        targetAmp = MODES[mode].amp;
        targetFreq = MODES[mode].freq;
        targetSpeed = MODES[mode].speed;
        coilMat.color.setHex(MODES[mode].coilColor);
        coilMat.emissive.setHex(MODES[mode].coilColor);

        document.querySelectorAll('.wave-mode-btn').forEach((b) => {
          b.classList.remove('active', 'bg-cyanflux', 'text-abyss');
          b.classList.add('text-slate-300');
        });
        btn.classList.add('active', 'bg-cyanflux', 'text-abyss');
        btn.classList.remove('text-slate-300');
        updateHUD();
      });
    });

    const posAttr = oceanGeo.attributes.position;
    const baseCoords = [];
    for (let i = 0; i < posAttr.count; i++) {
      baseCoords.push({ x: posAttr.getX(i), z: posAttr.getZ(i) });
    }

    const hudLiveKw = document.getElementById('hudLiveKw');
    let time = 0;
    let lastFrame = performance.now();

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      // Smoothly interpolate physics parameters
      simAmp += (targetAmp - simAmp) * 0.06;
      simFreq += (targetFreq - simFreq) * 0.06;
      simSpeed += (targetSpeed - simSpeed) * 0.06;
      time += dt * simSpeed;

      // Update Ocean Vertices
      for (let i = 0; i < posAttr.count; i++) {
        const { x, z } = baseCoords[i];
        const y =
          Math.sin(x * 0.35 * simFreq + time) * simAmp * 0.65 +
          Math.cos(z * 0.28 * simFreq + time * 0.85) * simAmp * 0.35;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      oceanGeo.computeVertexNormals();

      // WEC Heave & Pitch at (0,0)
      const centerWaveY = Math.sin(time) * simAmp * 0.65 + Math.cos(time * 0.85) * simAmp * 0.35;
      pontoonGroup.position.y = centerWaveY * 0.92;
      pontoonGroup.rotation.z = Math.cos(time) * simAmp * 0.14;
      pontoonGroup.rotation.x = Math.sin(time * 0.85) * simAmp * 0.1;

      wecGroup.position.y = centerWaveY * 0.38;
      wecGroup.rotation.z = Math.cos(time) * simAmp * 0.05;

      // Pulse induction coils based on kinetic velocity
      const strokePulse = Math.abs(Math.cos(time));
      coilMat.emissiveIntensity = 0.7 + strokePulse * (currentMode === 'storm' ? 2.4 : 1.5);

      // Update live kW readout subtly with wave phase
      if (hudLiveKw) {
        const baseKw = MODES[currentMode].kw;
        const liveVal = Math.round(baseKw * (0.86 + strokePulse * 0.24));
        hudLiveKw.textContent = liveVal.toLocaleString('en-US');
      }

      // Gentle auto-orbit when not dragging
      if (!isDragging) {
        camState.theta += dt * 0.12;
      }

      camera.position.x = camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
      camera.position.y = camState.radius * Math.cos(camState.phi);
      camera.position.z = camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);
      camera.lookAt(0, 0.3, 0);

      renderer.render(scene, camera);
    }

    updateHUD();
    requestAnimationFrame(animate);
  }

  window.addEventListener('DOMContentLoaded', initThree);
})();
