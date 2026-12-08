(function () {
  'use strict';

  const EV_PROFILES = {
    nexon: {
      name: 'Tata Nexon EV',
      massKg: 1400,
      wheelRadiusM: 0.315,
      gearRatio: 8.2,
      motorMaxTorqueNm: 245,
      motorMaxPowerKw: 95,
      packNominalV: 350,
      aeroCdA: 0.68,
      crr: 0.014
    },
    xuv400: {
      name: 'Mahindra XUV400',
      massKg: 1570,
      wheelRadiusM: 0.322,
      gearRatio: 8.5,
      motorMaxTorqueNm: 310,
      motorMaxPowerKw: 110,
      packNominalV: 394,
      aeroCdA: 0.71,
      crr: 0.0145
    },
    tiago: {
      name: 'Tata Tiago.ev',
      massKg: 1235,
      wheelRadiusM: 0.292,
      gearRatio: 7.9,
      motorMaxTorqueNm: 170,
      motorMaxPowerKw: 55,
      packNominalV: 310,
      aeroCdA: 0.62,
      crr: 0.0135
    },
    bus: {
      name: 'Electric City Bus / LCV',
      massKg: 4500,
      wheelRadiusM: 0.425,
      gearRatio: 10.4,
      motorMaxTorqueNm: 680,
      motorMaxPowerKw: 180,
      packNominalV: 610,
      aeroCdA: 2.45,
      crr: 0.012
    }
  };

  const DRIVE_CYCLES = {
    midc: { badge: 'MIDC-OPT', label: 'MIDC Urban/Extra-Urban', gradeRad: 0, optBonus: 1.04 },
    bengaluru: { badge: 'BLR-STOPGO', label: 'Bengaluru Stop-and-Go', gradeRad: 0, optBonus: 1.08 },
    monsoon: { badge: 'MONSOON-ABS', label: 'Mumbai Monsoon Wet', gradeRad: 0, optBonus: 0.96 },
    ghat: { badge: 'GHAT-DESCENT', label: 'Western Ghats -6% Grade', gradeRad: -0.06, optBonus: 1.12 }
  };

  const PART_INFO = {
    wheel: {
      title: 'Wheel & Ventilated Rotor',
      tag: 'ROTATING',
      desc: 'Transfers tire-road braking torque and dissipates residual thermal energy via radial vents.'
    },
    caliper: {
      title: 'Hydraulic Brake Caliper',
      tag: 'FRICTION BLEND',
      desc: 'Supplies blended mechanical clamping force when pedal demand or SoC exceeds regen capacity.'
    },
    motor: {
      title: 'PMSM Traction Motor',
      tag: 'REGEN ACTIVE',
      desc: 'Operates as a 3-phase generator during deceleration, converting kinetic energy into electrical power.'
    },
    inverter: {
      title: 'Bi-Directional Inverter',
      tag: 'AC / DC',
      desc: 'Rectifies 3-phase AC motor output into controlled DC charging current for the high-voltage bus.'
    },
    battery: {
      title: 'LFP High-Voltage Pack',
      tag: 'STORAGE',
      desc: 'Stores recovered energy subject to State of Charge (SoC) charge-acceptance limits.'
    }
  };

  const state = {
    evKey: 'nexon',
    cycleKey: 'midc',
    speedKmh: 72,
    pedalPct: 65,
    socPct: 68,
    muRoad: 0.72,
    isPaused: false,
    isOptimized: true,
    vrMode: false,
    selectedPart: null,
    results: {}
  };

  const dom = {
    rightViewport: document.getElementById('right-viewport'),
    selectEv: document.getElementById('select-ev'),
    selectCycle: document.getElementById('select-cycle'),
    sliderSpeed: document.getElementById('slider-speed'),
    sliderPedal: document.getElementById('slider-pedal'),
    sliderSoc: document.getElementById('slider-soc'),
    sliderMu: document.getElementById('slider-mu'),
    valSpeed: document.getElementById('val-speed'),
    valPedal: document.getElementById('val-pedal'),
    valSoc: document.getElementById('val-soc'),
    valMu: document.getElementById('val-mu'),
    btnToggleSim: document.getElementById('btn-toggle-sim'),
    btnResetLab: document.getElementById('btn-reset-lab'),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnRotLeft: document.getElementById('btn-rot-left'),
    btnRotRight: document.getElementById('btn-rot-right'),
    btnOptimize: document.getElementById('btn-optimize'),
    btnWebXR: document.getElementById('btn-webxr'),
    btnExitVr: document.getElementById('btn-exit-vr'),
    vrHudOverlay: document.getElementById('vr-hud-overlay'),
    regimeBadge: document.getElementById('regime-badge'),
    resSplit: document.getElementById('res-split'),
    resPower: document.getElementById('res-power'),
    resEff: document.getElementById('res-eff'),
    resDist: document.getElementById('res-dist'),
    resThermal: document.getElementById('res-thermal'),
    resEnergyWh: document.getElementById('res-energy-wh'),
    calcEk: document.getElementById('calc-ek'),
    calcEkFormula: document.getElementById('calc-ek-formula'),
    calcFb: document.getElementById('calc-fb'),
    calcFbFormula: document.getElementById('calc-fb-formula'),
    calcFregen: document.getElementById('calc-fregen'),
    calcFregenFormula: document.getElementById('calc-fregen-formula'),
    calcFmech: document.getElementById('calc-fmech'),
    calcFmechFormula: document.getElementById('calc-fmech-formula'),
    calcDt: document.getElementById('calc-dt'),
    calcDtFormula: document.getElementById('calc-dt-formula'),
    tblConvDist: document.getElementById('tbl-conv-dist'),
    tblStdDist: document.getElementById('tbl-std-dist'),
    tblOptDist: document.getElementById('tbl-opt-dist'),
    tblStdWh: document.getElementById('tbl-std-wh'),
    tblOptWh: document.getElementById('tbl-opt-wh'),
    tblStdWear: document.getElementById('tbl-std-wear'),
    tblOptWear: document.getElementById('tbl-opt-wear'),
    tblConvSlip: document.getElementById('tbl-conv-slip'),
    tblStdSlip: document.getElementById('tbl-std-slip'),
    tblOptSlip: document.getElementById('tbl-opt-slip'),
    tooltip: document.getElementById('component-tooltip'),
    tooltipTitle: document.getElementById('tooltip-title'),
    tooltipTag: document.getElementById('tooltip-tag'),
    tooltipDesc: document.getElementById('tooltip-desc'),
    tooltipMetric: document.getElementById('tooltip-metric'),
    toastText: document.getElementById('toast-text'),
    partPills: Array.from(document.querySelectorAll('.part-pill'))
  };

  function setToast(msg) {
    if (dom.toastText) dom.toastText.textContent = msg;
  }

  function computePhysics() {
    const ev = EV_PROFILES[state.evKey];
    const cycle = DRIVE_CYCLES[state.cycleKey];
    const g = 9.81;
    const vMs = state.speedKmh / 3.6;
    const pedal = state.pedalPct / 100;
    const soc = state.socPct / 100;
    const mu = state.muRoad;

    const kineticEnergyJ = 0.5 * ev.massKg * vMs * vMs;
    const kineticEnergyKj = kineticEnergyJ / 1000;

    const adhesionLimitN = mu * ev.massKg * g * Math.cos(cycle.gradeRad);
    const gradeForceN = ev.massKg * g * Math.sin(cycle.gradeRad);
    const aeroDragN = 0.5 * 1.225 * ev.aeroCdA * vMs * vMs;
    const rollResistN = ev.crr * ev.massKg * g;

    const targetDecelMs2 = (0.12 + pedal * 0.72) * g * Math.min(1, mu / 0.75);
    const requestedForceN = Math.max(400, ev.massKg * targetDecelMs2 + gradeForceN);
    const totalBrakeForceN = Math.min(requestedForceN, adhesionLimitN * 0.94);

    const socDerateFactor = soc > 0.92 ? Math.max(0.15, (1.0 - soc) / 0.08) : 1.0;
    const wheelOmega = vMs / ev.wheelRadiusM;
    const motorRpm = Math.round((wheelOmega * ev.gearRatio * 60) / (2 * Math.PI));
    const wheelRpm = Math.round((wheelOmega * 60) / (2 * Math.PI));

    const maxMotorTorqueAtSpeed = Math.min(
      ev.motorMaxTorqueNm,
      (ev.motorMaxPowerKw * 1000) / Math.max(wheelOmega * ev.gearRatio, 15)
    );
    const maxRegenWheelForceN = (maxMotorTorqueAtSpeed * ev.gearRatio) / ev.wheelRadiusM;

    const optMultiplier = state.isOptimized ? cycle.optBonus : 0.76;
    const desiredRegenForceN = totalBrakeForceN * Math.min(0.82, (0.58 + (1 - pedal) * 0.25) * optMultiplier) * socDerateFactor;
    const regenForceN = Math.max(0, Math.min(desiredRegenForceN, maxRegenWheelForceN, totalBrakeForceN));
    const frictionForceN = Math.max(0, totalBrakeForceN - regenForceN);

    const regenSplitPct = totalBrakeForceN > 0 ? (regenForceN / totalBrakeForceN) * 100 : 0;
    const recoveredPowerKw = (regenForceN * vMs * 0.84) / 1000;

    const effectiveDecel = Math.max(0.8, (totalBrakeForceN + aeroDragN + rollResistN) / ev.massKg);
    const stoppingDistanceM = (vMs * vMs) / (2 * effectiveDecel);

    const baseRecoveryRatio = (regenForceN / Math.max(totalBrakeForceN + aeroDragN + rollResistN, 1)) * 0.68 * cycle.optBonus;
    const efficiencyPct = Math.min(58, Math.max(4, baseRecoveryRatio * 100));
    const energyRecoveredWh = (kineticEnergyJ * (efficiencyPct / 100) * 0.78) / 3600;

    const rotorMassKg = state.evKey === 'bus' ? 18.0 : 9.2;
    const specificHeatCastIron = 460; // J/(kg·°C)
    const frictionEnergyJ = frictionForceN * stoppingDistanceM * 0.55;
    const discTempRiseC = frictionEnergyJ / (rotorMassKg * specificHeatCastIron);
    const discTempC = Math.round(78 + discTempRiseC);
    const thermalReductionPct = -(regenSplitPct * 0.68);

    const slipRatio = Math.min(0.22, Math.max(0.03, (totalBrakeForceN / Math.max(adhesionLimitN, 1)) * 0.11));
    const regenTorqueNm = Math.round((regenForceN * ev.wheelRadiusM) / ev.gearRatio);
    const frictionTorqueNm = Math.round(frictionForceN * ev.wheelRadiusM);

    const convDistM = (vMs * vMs) / (2 * Math.max(0.7, (adhesionLimitN * Math.min(0.88, 0.25 + pedal * 0.75)) / ev.massKg));
    const stdDistM = convDistM * 0.978;
    const stdWh = energyRecoveredWh * 0.72;
    const stdWearPct = Math.max(8, Math.abs(thermalReductionPct) * 0.73);

    const convSlipSafety = Math.max(60, Math.min(94, Math.round(92 - (pedal * 22) - ((0.75 - mu) * 35))));
    const stdSlipSafety = Math.min(97, convSlipSafety + 4);
    const optSlipSafety = Math.min(99, stdSlipSafety + (state.isOptimized ? 9 : 2));

    state.results = {
      vMs,
      kineticEnergyKj,
      totalBrakeForceN,
      adhesionLimitN,
      regenForceN,
      frictionForceN,
      regenSplitPct,
      recoveredPowerKw,
      efficiencyPct,
      stoppingDistanceM,
      thermalReductionPct,
      energyRecoveredWh,
      discTempRiseC,
      discTempC,
      motorRpm,
      wheelRpm,
      slipRatio,
      socDerated: soc > 0.92,
      regenTorqueNm,
      frictionTorqueNm,
      convDistM,
      stdDistM,
      stdWh,
      stdWearPct,
      convSlipSafety,
      stdSlipSafety,
      optSlipSafety
    };
  }

  function updateUI() {
    const r = state.results;
    const ev = EV_PROFILES[state.evKey];
    const cycle = DRIVE_CYCLES[state.cycleKey];

    dom.valSpeed.textContent = `${state.speedKmh} km/h`;
    dom.valPedal.textContent = `${state.pedalPct} %`;
    dom.valSoc.textContent = `${state.socPct} %`;
    dom.valMu.textContent = state.muRoad.toFixed(2);

    dom.regimeBadge.textContent = state.isOptimized ? cycle.badge : `${cycle.badge}-BASE`;
    dom.resSplit.textContent = `${r.regenSplitPct.toFixed(1)} %`;
    dom.resPower.textContent = `${r.recoveredPowerKw.toFixed(1)} kW`;
    dom.resEff.textContent = `${r.efficiencyPct.toFixed(1)} %`;
    dom.resDist.textContent = `${r.stoppingDistanceM.toFixed(1)} m`;
    dom.resThermal.textContent = `${r.thermalReductionPct.toFixed(1)} %`;
    dom.resEnergyWh.textContent = `${r.energyRecoveredWh.toFixed(1)} Wh`;

    dom.calcEk.textContent = `${r.kineticEnergyKj.toFixed(1)} kJ`;
    dom.calcEkFormula.textContent = `0.5 × ${ev.massKg} kg × (${r.vMs.toFixed(1)} m/s)²`;

    dom.calcFb.textContent = `${Math.round(r.totalBrakeForceN).toLocaleString()} N`;
    dom.calcFbFormula.textContent = `Adhesion Limit μ·m·g = ${Math.round(r.adhesionLimitN).toLocaleString()} N`;

    dom.calcFregen.textContent = `${Math.round(r.regenForceN).toLocaleString()} N`;
    dom.calcFregenFormula.textContent = r.socDerated
      ? `SoC > 92% Derated • ${r.regenTorqueNm} Nm PMSM`
      : `SoC Acceptance: 100% • ${r.regenTorqueNm} Nm PMSM`;

    dom.calcFmech.textContent = `${Math.round(r.frictionForceN).toLocaleString()} N`;
    dom.calcFmechFormula.textContent = `Hydraulic Caliper Blend (${r.frictionTorqueNm} Nm)`;

    dom.calcDt.textContent = `+${r.discTempRiseC.toFixed(1)} °C`;
    dom.calcDtFormula.textContent = `Rotor Peak ~${r.discTempC}°C • ${r.motorRpm.toLocaleString()} RPM`;

    dom.tblConvDist.textContent = `${r.convDistM.toFixed(1)} m`;
    dom.tblStdDist.textContent = `${r.stdDistM.toFixed(1)} m`;
    dom.tblOptDist.textContent = `${r.stoppingDistanceM.toFixed(1)} m`;
    dom.tblStdWh.textContent = `${r.stdWh.toFixed(1)} Wh`;
    dom.tblOptWh.textContent = `${r.energyRecoveredWh.toFixed(1)} Wh`;
    dom.tblStdWear.textContent = `${r.stdWearPct.toFixed(1)} %`;
    dom.tblOptWear.textContent = `${Math.abs(r.thermalReductionPct).toFixed(1)} %`;
    dom.tblConvSlip.textContent = `${r.convSlipSafety}%`;
    dom.tblStdSlip.textContent = `${r.stdSlipSafety}%`;
    dom.tblOptSlip.textContent = `${r.optSlipSafety}%`;

    if (state.selectedPart) {
      updateTooltipContent(state.selectedPart);
    }
  }

  function updateTooltipContent(partKey) {
    const info = PART_INFO[partKey];
    const r = state.results;
    if (!info) return;
    dom.tooltipTitle.textContent = info.title;
    dom.tooltipTag.textContent = info.tag;
    dom.tooltipDesc.textContent = info.desc;

    const metrics = {
      wheel: `Wheel Speed: ${r.wheelRpm} RPM • Slip: ${(r.slipRatio * 100).toFixed(1)}%`,
      caliper: `Friction Force: ${Math.round(r.frictionForceN)} N • Rotor: +${r.discTempRiseC.toFixed(1)}°C`,
      motor: `Regen Torque: ${r.regenTorqueNm} Nm • ${r.motorRpm.toLocaleString()} RPM`,
      inverter: `Recovered Power: ${r.recoveredPowerKw.toFixed(1)} kW • Split: ${r.regenSplitPct.toFixed(1)}%`,
      battery: `SoC: ${state.socPct}% • Recovered: ${r.energyRecoveredWh.toFixed(1)} Wh`
    };
    dom.tooltipMetric.textContent = metrics[partKey] || '';
  }

  // =========================================================================
  // THREE.JS 3D VIRTUAL TEST BENCH
  // =========================================================================
  let scene, camera, renderer, controls;
  let wheelGroup, rotorMesh, caliperMesh, motorMesh, inverterMesh, batteryMesh;
  const partMeshes = {};
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function initThreeScene() {
    const width = dom.rightViewport.clientWidth || 800;
    const height = dom.rightViewport.clientHeight || 600;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050a14);
    scene.fog = new THREE.FogExp2(0x050a14, 0.028);

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(5.6, 3.3, 6.2);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    dom.rightViewport.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(0.3, 0.8, 0);
    controls.minDistance = 2.4;
    controls.maxDistance = 15;

    const ambient = new THREE.AmbientLight(0x8ab4f8, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x00a8ff, 1.8, 18);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(20, 28, 0x18345c, 0x0d1d33);
    scene.add(grid);

    // Test Bench Base Chassis
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x0d1b2e, metalness: 0.7, roughness: 0.35 });
    const benchBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 3.2), benchMat);
    benchBase.position.set(0.5, 0.11, 0);
    scene.add(benchBase);

    // 1. Wheel & Rotor Assembly
    wheelGroup = new THREE.Group();
    wheelGroup.position.set(-1.6, 1.25, 0);
    wheelGroup.rotation.z = Math.PI / 2;

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b222c, roughness: 0.85, metalness: 0.1 });
    const tireMesh = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.28, 20, 40), tireMat);
    wheelGroup.add(tireMesh);

    const rotorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25, emissive: 0x000000 });
    rotorMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 32), rotorMat);
    wheelGroup.add(rotorMesh);

    const spokeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.3 });
    for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.85), spokeMat);
      const angle = (i / 5) * Math.PI * 2;
      spoke.position.set(Math.cos(angle) * 0.42, 0.06, Math.sin(angle) * 0.42);
      spoke.rotation.y = -angle;
      wheelGroup.add(spoke);
    }
    scene.add(wheelGroup);
    partMeshes.wheel = [tireMesh, rotorMesh];

    // 2. Hydraulic Caliper
    const caliperMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.35 });
    caliperMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.36), caliperMat);
    caliperMesh.position.set(-1.6, 1.72, 0.48);
    scene.add(caliperMesh);
    partMeshes.caliper = [caliperMesh];

    // Drive Shaft
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.2 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.2, 20), shaftMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(-0.5, 1.25, 0);
    scene.add(shaft);

    // 3. PMSM Traction Motor
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x00a8ff, metalness: 0.65, roughness: 0.28, emissive: 0x002b44 });
    motorMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.15, 28), motorMat);
    motorMesh.rotation.z = Math.PI / 2;
    motorMesh.position.set(1.0, 1.25, 0);
    scene.add(motorMesh);
    partMeshes.motor = [motorMesh];

    // 4. Bi-Directional Inverter
    const invMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.35, emissive: 0x062436 });
    inverterMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.85), invMat);
    inverterMesh.position.set(2.35, 1.0, -0.45);
    scene.add(inverterMesh);
    partMeshes.inverter = [inverterMesh];

    // 5. LFP Battery Pack
    const battMat = new THREE.MeshStandardMaterial({ color: 0x0f291e, metalness: 0.4, roughness: 0.4, emissive: 0x00e676, emissiveIntensity: 0.18 });
    batteryMesh = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.45, 1.1), battMat);
    batteryMesh.position.set(2.45, 0.45, 0.85);
    scene.add(batteryMesh);
    partMeshes.battery = [batteryMesh];

    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  }

  function highlightPart(partKey) {
    state.selectedPart = partKey;
    dom.partPills.forEach((btn) => {
      const active = btn.dataset.part === partKey;
      btn.classList.toggle('border-[#00e676]', active);
      btn.classList.toggle('text-[#00e676]', active);
    });

    Object.entries(partMeshes).forEach(([key, meshes]) => {
      meshes.forEach((m) => {
        if (m.material && m.material.emissive) {
          m.material.emissiveIntensity = key === partKey ? 0.65 : (key === 'battery' ? 0.18 : 0.08);
        }
      });
    });

    if (partKey) {
      updateTooltipContent(partKey);
      dom.tooltip.classList.remove('hidden');
    } else {
      dom.tooltip.classList.add('hidden');
    }
  }

  function handlePointerDown(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = Object.values(partMeshes).flat();
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const foundKey = Object.keys(partMeshes).find((k) => partMeshes[k].includes(hitObj));
      if (foundKey) {
        highlightPart(foundKey);
        setToast(`Inspecting ${PART_INFO[foundKey].title}`);
      }
    }
  }

  function handleResize() {
    if (!renderer || !camera) return;
    const width = dom.rightViewport.clientWidth || 800;
    const height = dom.rightViewport.clientHeight || 600;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const t = (now || 0) * 0.001;

    if (!state.isPaused && wheelGroup) {
      const angularSpeed = (state.results.vMs || 20) / 0.315;
      wheelGroup.rotation.y += angularSpeed * 0.012;
    }

    if (rotorMesh && rotorMesh.material) {
      const heatFactor = Math.min(1, Math.max(0, (state.results.discTempRiseC || 10) / 45));
      rotorMesh.material.emissive.setRGB(heatFactor * 0.9, heatFactor * 0.2, 0.0);
      rotorMesh.material.emissiveIntensity = heatFactor * 0.7;
    }

    if (motorMesh && motorMesh.material) {
      const pulse = 0.25 + 0.15 * Math.sin(t * 6);
      motorMesh.material.emissiveIntensity = state.selectedPart === 'motor' ? 0.65 : pulse;
    }

    if (controls) controls.update();
    if (renderer && scene && camera) renderer.render(scene, camera);
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    const syncAndRecalc = (msg) => {
      computePhysics();
      updateUI();
      if (msg) setToast(msg);
    };

    dom.selectEv.addEventListener('change', (e) => {
      state.evKey = e.target.value;
      syncAndRecalc(`Loaded ${EV_PROFILES[state.evKey].name} parameters`);
    });

    dom.selectCycle.addEventListener('change', (e) => {
      state.cycleKey = e.target.value;
      syncAndRecalc(`Switched to ${DRIVE_CYCLES[state.cycleKey].label}`);
    });

    dom.sliderSpeed.addEventListener('input', (e) => {
      state.speedKmh = Number(e.target.value);
      syncAndRecalc();
    });

    dom.sliderPedal.addEventListener('input', (e) => {
      state.pedalPct = Number(e.target.value);
      syncAndRecalc();
    });

    dom.sliderSoc.addEventListener('input', (e) => {
      state.socPct = Number(e.target.value);
      syncAndRecalc();
    });

    dom.sliderMu.addEventListener('input', (e) => {
      state.muRoad = Number(e.target.value);
      syncAndRecalc();
    });

    dom.btnToggleSim.addEventListener('click', () => {
      state.isPaused = !state.isPaused;
      dom.btnToggleSim.textContent = state.isPaused ? 'Resume Braking' : 'Pause Braking';
      setToast(state.isPaused ? '3D braking rotation paused' : '3D braking rotation resumed');
    });

    dom.btnResetLab.addEventListener('click', () => {
      state.evKey = 'nexon';
      state.cycleKey = 'midc';
      state.speedKmh = 72;
      state.pedalPct = 65;
      state.socPct = 68;
      state.muRoad = 0.72;
      state.isPaused = false;
      state.isOptimized = true;

      dom.selectEv.value = 'nexon';
      dom.selectCycle.value = 'midc';
      dom.sliderSpeed.value = '72';
      dom.sliderPedal.value = '65';
      dom.sliderSoc.value = '68';
      dom.sliderMu.value = '0.72';
      dom.btnToggleSim.textContent = 'Pause Braking';
      highlightPart(null);
      camera.position.set(5.6, 3.3, 6.2);
      controls.target.set(0.3, 0.8, 0);

      syncAndRecalc('Lab parameters and camera reset to defaults');
    });

    dom.btnZoomIn.addEventListener('click', () => {
      const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
      if (dir.length() > controls.minDistance + 0.3) {
        dir.multiplyScalar(0.84);
        camera.position.copy(controls.target).add(dir);
      }
    });

    dom.btnZoomOut.addEventListener('click', () => {
      const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
      if (dir.length() < controls.maxDistance - 0.3) {
        dir.multiplyScalar(1.18);
        camera.position.copy(controls.target).add(dir);
      }
    });

    const rotateCameraYaw = (deltaAngle) => {
      const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), deltaAngle);
      camera.position.copy(controls.target).add(offset);
    };

    dom.btnRotLeft.addEventListener('click', () => rotateCameraYaw(-0.22));
    dom.btnRotRight.addEventListener('click', () => rotateCameraYaw(0.22));

    dom.btnOptimize.addEventListener('click', () => {
      state.isOptimized = true;
      syncAndRecalc('Calculated optimal Indian torque split & updated 3D telemetry');
    });

    dom.btnWebXR.addEventListener('click', () => {
      state.vrMode = true;
      dom.vrHudOverlay.classList.remove('hidden');
      setToast('VR Visor HUD enabled — drag or scroll to inspect');
    });

    dom.btnExitVr.addEventListener('click', () => {
      state.vrMode = false;
      dom.vrHudOverlay.classList.add('hidden');
      setToast('Exited VR Visor HUD');
    });

    dom.partPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const key = pill.dataset.part;
        const next = state.selectedPart === key ? null : key;
        highlightPart(next);
        if (next) setToast(`Selected ${PART_INFO[next].title}`);
      });
    });
  }

  initThreeScene();
  bindEvents();
  computePhysics();
  updateUI();
  animate(0);
})();
