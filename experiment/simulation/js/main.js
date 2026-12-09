import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- EV & Drive Cycle Presets ---
const EV_PRESETS = {
  nexon: { name: 'Tata Nexon EV', mass: 1400, powerKw: 95 },
  zs: { name: 'MG ZS EV', mass: 1620, powerKw: 130 },
  xuv400: { name: 'Mahindra XUV400', mass: 1580, powerKw: 110 },
  tiago: { name: 'Tata Tiago EV', mass: 1235, powerKw: 55 }
};

const CYCLE_PRESETS = {
  midc: { name: 'MIDC', speed: 72, intensity: 65, friction: 0.72 },
  urban: { name: 'IDC Urban', speed: 48, intensity: 50, friction: 0.65 },
  highway: { name: 'NH-44 Highway', speed: 110, intensity: 80, friction: 0.82 },
  monsoon: { name: 'Monsoon Wet', speed: 60, intensity: 55, friction: 0.38 }
};

const state = {
  evKey: 'nexon',
  cycleKey: 'midc',
  speedKmh: 72,
  intensity: 65,
  soc: 68,
  friction: 0.72,
  paused: false,
  optimized: true,
  results: {}
};

// --- Three.js Scene Setup ---
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(canvas.parentElement.clientWidth, canvas.parentElement.clientHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.xr.enabled = true;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050b16, 0.032);

const camera = new THREE.PerspectiveCamera(
  42,
  canvas.parentElement.clientWidth / canvas.parentElement.clientHeight,
  0.1,
  100
);
camera.position.set(0, 2.35, 9.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1.35, 0);
controls.minDistance = 4.5;
controls.maxDistance = 16;
controls.maxPolarAngle = Math.PI * 0.49;

// Lighting
scene.add(new THREE.AmbientLight(0x38bdf8, 0.45));

const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.4);
keyLight.position.set(5, 8, 6);
scene.add(keyLight);

const cyanRim = new THREE.PointLight(0x00d8ff, 3.5, 16);
cyanRim.position.set(-2.5, 3.5, 2.5);
scene.add(cyanRim);

const greenAccent = new THREE.PointLight(0x00ff88, 2.2, 12);
greenAccent.position.set(2.5, 2.2, 2.0);
scene.add(greenAccent);

// Floor Grid
const gridHelper = new THREE.GridHelper(32, 32, 0x0ea5e9, 0x0d213f);
gridHelper.position.y = -0.35;
scene.add(gridHelper);

// --- Laboratory Test Bench ---
const benchGroup = new THREE.Group();
scene.add(benchGroup);

const metalDark = new THREE.MeshStandardMaterial({
  color: 0x0b1322,
  metalness: 0.75,
  roughness: 0.3
});
const neonCyanMat = new THREE.MeshBasicMaterial({ color: 0x00d8ff });
const neonGreenMat = new THREE.MeshBasicMaterial({ color: 0x00e676 });
const amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

// Bench Tabletop & Legs
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.16, 2.6), metalDark);
tableTop.position.set(0, 0.32, 0);
benchGroup.add(tableTop);

const tableTrim = new THREE.Mesh(new THREE.BoxGeometry(10.84, 0.035, 2.64), neonCyanMat);
tableTrim.position.set(0, 0.32, 0);
benchGroup.add(tableTrim);

[-4.8, -1.6, 1.6, 4.8].forEach((x) => {
  [-1.0, 1.0].forEach((z) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.67, 0.14), metalDark);
    leg.position.set(x, -0.02, z);
    benchGroup.add(leg);
  });
});

// Vertical Neon Light Pillars (Background Frame)
[-4.2, 0, 4.2].forEach((x) => {
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 12), neonCyanMat);
  post.position.set(x, 2.05, -0.95);
  benchGroup.add(post);
});

// --- 1. Wheel & Brake Rotor Assembly ---
const wheelGroup = new THREE.Group();
wheelGroup.position.set(-3.7, 1.38, 0);
benchGroup.add(wheelGroup);

const tireMat = new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.65, metalness: 0.2 });
const tire = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.18, 20, 48), tireMat);
tire.rotation.y = Math.PI / 2;
wheelGroup.add(tire);

const rotorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.22 });
const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 36), rotorMat);
rotor.rotation.z = Math.PI / 2;
wheelGroup.add(rotor);

// Spokes
for (let i = 0; i < 6; i++) {
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.98, 0.06), rotorMat);
  spoke.rotation.x = (i * Math.PI) / 3;
  wheelGroup.add(spoke);
}

// --- 2. Hydraulic Caliper ---
const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.28), amberGlowMat);
caliper.position.set(-3.7, 1.92, 0.15);
benchGroup.add(caliper);

// Speed/RPM Mini Display in front of wheel
function createMiniDisplayTexture(speedKmh, rpm) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071224';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#00d8ff';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${speedKmh} km/h`, 128, 56);
  ctx.fillStyle = '#00e676';
  ctx.font = '20px Consolas, monospace';
  ctx.fillText(`${rpm} RPM`, 128, 94);
  return new THREE.CanvasTexture(c);
}

const miniDisplayMat = new THREE.MeshBasicMaterial({ map: createMiniDisplayTexture(72, 4872) });
const miniDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), miniDisplayMat);
miniDisplay.position.set(-3.9, 0.72, 0.78);
benchGroup.add(miniDisplay);

// --- 3. Drive Shaft & PMSM Motor ---
const shaft = new THREE.Mesh(
  new THREE.CylinderGeometry(0.07, 0.07, 2.2, 16),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.2 })
);
shaft.rotation.z = Math.PI / 2;
shaft.position.set(-2.3, 1.15, 0);
benchGroup.add(shaft);

const motorGroup = new THREE.Group();
motorGroup.position.set(-1.35, 1.15, 0);
benchGroup.add(motorGroup);

const motorHousing = new THREE.Mesh(
  new THREE.CylinderGeometry(0.56, 0.56, 1.35, 32),
  new THREE.MeshStandardMaterial({ color: 0x101c30, metalness: 0.7, roughness: 0.25 })
);
motorHousing.rotation.z = Math.PI / 2;
motorGroup.add(motorHousing);

// Glowing Copper/Cyan Stator Slots
[-0.38, 0, 0.38].forEach((offsetX) => {
  const slot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.575, 0.575, 0.22, 32),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.3
    })
  );
  slot.rotation.z = Math.PI / 2;
  slot.position.x = offsetX;
  motorGroup.add(slot);
});

// --- 4. Bi-Directional Inverter ---
const inverterGroup = new THREE.Group();
inverterGroup.position.set(0.95, 0.92, 0);
benchGroup.add(inverterGroup);

const invBox = new THREE.Mesh(
  new THREE.BoxGeometry(1.55, 0.85, 0.95),
  new THREE.MeshStandardMaterial({ color: 0x0e192d, metalness: 0.65, roughness: 0.3 })
);
inverterGroup.add(invBox);

// Cooling Fins
for (let i = -3; i <= 3; i++) {
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.9), metalDark);
  fin.position.set(i * 0.2, 0.48, 0);
  inverterGroup.add(fin);
}

const invScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.34), neonCyanMat);
invScreen.position.set(0, 0.02, 0.485);
inverterGroup.add(invScreen);

// --- 5. LFP Battery Pack ---
const batteryGroup = new THREE.Group();
batteryGroup.position.set(3.55, 0.92, 0);
benchGroup.add(batteryGroup);

const batBox = new THREE.Mesh(
  new THREE.BoxGeometry(2.15, 0.92, 1.05),
  new THREE.MeshStandardMaterial({ color: 0x0c1628, metalness: 0.6, roughness: 0.35 })
);
batteryGroup.add(batBox);

// Oscilloscope Screen on Battery Pack
const oscCanvas = document.createElement('canvas');
oscCanvas.width = 512;
oscCanvas.height = 256;
const oscCtx = oscCanvas.getContext('2d');
const oscTex = new THREE.CanvasTexture(oscCanvas);

const oscScreen = new THREE.Mesh(
  new THREE.PlaneGeometry(1.62, 0.66),
  new THREE.MeshBasicMaterial({ map: oscTex })
);
oscScreen.position.set(-0.14, 0.02, 0.535);
batteryGroup.add(oscScreen);

// Green SoC Charge Bar
const socBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.04), neonGreenMat);
socBar.position.set(0.84, 0.02, 0.53);
batteryGroup.add(socBar);

// --- Animated Energy Flow Cables & Pulses ---
const cableCurves = [
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.0, 0.92, 0.25),
    new THREE.Vector3(-2.6, 0.58, 0.35),
    new THREE.Vector3(-2.1, 0.92, 0.25)
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.65, 0.92, 0.25),
    new THREE.Vector3(-0.25, 0.58, 0.35),
    new THREE.Vector3(0.18, 0.92, 0.25)
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.75, 0.92, 0.25),
    new THREE.Vector3(2.12, 0.58, 0.35),
    new THREE.Vector3(2.48, 0.92, 0.25)
  ])
];

const pulseNodes = [];
cableCurves.forEach((curve) => {
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.032, 8, false), neonGreenMat);
  benchGroup.add(tube);

  for (let i = 0; i < 3; i++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), amberGlowMat);
    benchGroup.add(orb);
    pulseNodes.push({ mesh: orb, curve, offset: i / 3 });
  }
});

// --- 3 Floating Wall Telemetry Screens ---
function createMonitor(xPos) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.58, 1.72, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
  );
  frame.position.set(xPos, 2.82, -0.9);
  benchGroup.add(frame);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.48, 1.62),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.set(xPos, 2.82, -0.865);
  benchGroup.add(screen);

  return { ctx, tex };
}

const monitorLeft = createMonitor(-2.85);
const monitorMid = createMonitor(0);
const monitorRight = createMonitor(2.85);

function drawMonitorBase(ctx, title) {
  ctx.fillStyle = '#061020';
  ctx.fillRect(0, 0, 640, 420);

  // Header bar
  ctx.fillStyle = '#0b1c36';
  ctx.fillRect(16, 14, 608, 34);
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 16px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 320, 36);

  // Grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 40; x <= 600; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x, 360);
    ctx.stroke();
  }
  for (let y = 70; y <= 360; y += 58) {
    ctx.beginPath();
    ctx.moveTo(36, y);
    ctx.lineTo(604, y);
    ctx.stroke();
  }
}

function updateTelemetryScreens() {
  const { splitPct, powerKw, fRegen, fMech } = state.results;

  // 1. Left Monitor: Torque Split Waveform (Regen vs Hydraulic)
  {
    const { ctx, tex } = monitorLeft;
    drawMonitorBase(ctx, 'Torque Split Waveform (Regen vs Hydraulic)');

    // Regen curve (Cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const px = 45 + (i / 100) * 550;
      const norm = Math.sin((i / 100) * Math.PI) * (splitPct / 100);
      const py = 345 - norm * 235;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Mechanical friction curve (Amber)
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const px = 45 + (i / 100) * 550;
      const norm = Math.sin((i / 100) * Math.PI) * (1 - splitPct / 100);
      const py = 345 - norm * 235;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`F_regen: ${Math.round(fRegen)} N (${splitPct.toFixed(1)}%)`, 36, 395);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`F_mech: ${Math.round(fMech)} N`, 375, 395);
    tex.needsUpdate = true;
  }

  // 2. Middle Monitor: Battery SoC & Regen Power (kW) Curve
  {
    const { ctx, tex } = monitorMid;
    drawMonitorBase(ctx, 'Battery SoC & Regen Power (kW) Curve');

    const kneeX = 45 + (state.soc / 100) * 540;
    const capY = 345 - Math.min(1, powerKw / 135) * 235;

    ctx.strokeStyle = '#00e676';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(45, capY);
    ctx.lineTo(kneeX, capY);
    ctx.lineTo(590, 325);
    ctx.stroke();

    // Operating point marker
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(kneeX, capY, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillStyle = '#00e676';
    ctx.fillText(`Power: ${powerKw.toFixed(1)} kW  |  SoC: ${state.soc}%`, 36, 395);
    tex.needsUpdate = true;
  }

  // 3. Right Monitor: Road Friction (μ) & Wheel Slip Ratio (λ)
  {
    const { ctx, tex } = monitorRight;
    drawMonitorBase(ctx, 'Road Friction (μ) & Wheel Slip Ratio (λ)');

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const slip = i / 100;
      const px = 45 + slip * 550;
      const muCurve = state.friction * ((2 * 0.16 * slip) / (0.16 * 0.16 + slip * slip));
      const py = 345 - (muCurve / 0.95) * 235;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Optimal ABS Slip Point (λ = 0.16)
    const optX = 45 + 0.16 * 550;
    const optY = 345 - (state.friction / 0.95) * 235;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(optX, optY, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`Road μ: ${state.friction.toFixed(2)}  |  Slip λ: 0.16`, 36, 395);
    tex.needsUpdate = true;
  }
}

// --- Physics Calculation Engine ---
function calculatePhysics() {
  const ev = EV_PRESETS[state.evKey];
  const v0 = state.speedKmh / 3.6; // m/s
  const g = 9.81;

  // 1. Kinetic Energy (J -> kJ)
  const ekJoules = 0.5 * ev.mass * v0 * v0;
  const ekKj = ekJoules / 1000;

  // 2. Total Braking Force limited by road adhesion (μ * m * g)
  const fAdhesion = state.friction * ev.mass * g;
  const fDemand = fAdhesion * (state.intensity / 100) * 1.08;
  const fTotal = Math.min(fAdhesion * 0.96, Math.max(1200, fDemand));

  // 3. Regen Motor Force (capped by PMSM kW rating & high-SoC derating)
  const socAcceptance = state.soc > 85 ? Math.max(0.25, (100 - state.soc) / 15) : 1.0;
  const maxMotorForce = (ev.powerKw * 1000) / Math.max(v0, 4.5);
  const optFactor = state.optimized ? 0.96 : 0.82;
  const fRegen = Math.min(fTotal * 0.85, maxMotorForce * socAcceptance * optFactor);

  // 4. Mechanical Hydraulic Caliper Blend
  const fMech = Math.max(0, fTotal - fRegen);
  const splitPct = (fRegen / fTotal) * 100;

  // Power, Stopping Distance, Energy Recovered & Rotor Thermal Drop
  const powerKw = (fRegen * v0) / 1000;
  const decel = fTotal / ev.mass;
  const stopDist = (v0 * v0) / (2 * decel);
  const efficiency = Math.min(82, splitPct * 0.812);
  const energyWh = (ekJoules * (efficiency / 100)) / 3600;
  const thermalReduction = splitPct * 0.681;
  const deltaT = 21.7 * (1 - thermalReduction / 100);
  const peakTemp = Math.round(55 + deltaT);

  state.results = {
    ekKj,
    fAdhesion,
    fTotal,
    fRegen,
    fMech,
    splitPct,
    powerKw,
    stopDist,
    efficiency,
    energyWh,
    thermalReduction,
    deltaT,
    peakTemp
  };

  // Update DOM Readouts
  document.getElementById('res-split').textContent = `${splitPct.toFixed(1)} %`;
  document.getElementById('res-power').textContent = `${powerKw.toFixed(1)} kW`;
  document.getElementById('res-eff').textContent = `${efficiency.toFixed(1)} %`;
  document.getElementById('res-dist').textContent = `${stopDist.toFixed(1)} m`;
  document.getElementById('res-thermal').textContent = `-${thermalReduction.toFixed(1)} %`;
  document.getElementById('res-energy').textContent = `${energyWh.toFixed(1)} Wh`;

  document.getElementById('phys-ek').textContent = `${ekKj.toFixed(1)} kJ`;
  document.getElementById('phys-ek-sub').textContent = `0.5 × ${ev.mass} kg × (${v0.toFixed(1)} m/s)²`;

  document.getElementById('phys-fb').textContent = `${Math.round(fTotal).toLocaleString()} N`;
  document.getElementById('phys-fb-sub').textContent = `Adhesion Limit μ·m·g = ${Math.round(fAdhesion).toLocaleString()} N`;

  document.getElementById('phys-fregen').textContent = `${Math.round(fRegen).toLocaleString()} N`;
  document.getElementById('phys-fregen-sub').textContent = `SoC Acceptance: ${Math.round(socAcceptance * 100)}% • PMSM ${ev.powerKw} kW Cap`;

  document.getElementById('phys-fmech').textContent = `${Math.round(fMech).toLocaleString()} N`;

  document.getElementById('phys-temp').textContent = `+${deltaT.toFixed(1)} °C`;
  document.getElementById('phys-temp-sub').textContent = `Rotor Peak Temp: ${peakTemp}°C (Saved ${Math.round(thermalReduction)}%)`;

  document.getElementById('tbl-split').textContent = `${splitPct.toFixed(1)}%`;
  document.getElementById('tbl-recov').textContent = `${energyWh.toFixed(1)} Wh`;
  document.getElementById('tbl-stop').textContent = `${stopDist.toFixed(1)} m`;

  // Update 3D Mini Screen & Wall Monitors
  const rpm = Math.round((state.speedKmh / 72) * 4872);
  miniDisplayMat.map.dispose();
  miniDisplayMat.map = createMiniDisplayTexture(state.speedKmh, rpm);
  miniDisplayMat.needsUpdate = true;

  socBar.scale.y = Math.max(0.1, state.soc / 100);
  updateTelemetryScreens();
}

// --- UI Event Listeners ---
const sliderSpeed = document.getElementById('slider-speed');
const sliderIntensity = document.getElementById('slider-intensity');
const sliderSoc = document.getElementById('slider-soc');
const sliderFriction = document.getElementById('slider-friction');

function syncSliders() {
  state.speedKmh = Number(sliderSpeed.value);
  state.intensity = Number(sliderIntensity.value);
  state.soc = Number(sliderSoc.value);
  state.friction = Number(sliderFriction.value);

  document.getElementById('val-speed').textContent = `${state.speedKmh} km/h`;
  document.getElementById('val-intensity').textContent = `${state.intensity} %`;
  document.getElementById('val-soc').textContent = `${state.soc} %`;
  document.getElementById('val-friction').textContent = state.friction.toFixed(2);

  calculatePhysics();
}

[sliderSpeed, sliderIntensity, sliderSoc, sliderFriction].forEach((el) => {
  el.addEventListener('input', syncSliders);
});

document.getElementById('ev-select').addEventListener('change', (e) => {
  state.evKey = e.target.value;
  calculatePhysics();
  showToast(`Loaded ${EV_PRESETS[state.evKey].name} powertrain parameters`);
});

document.getElementById('cycle-select').addEventListener('change', (e) => {
  state.cycleKey = e.target.value;
  const preset = CYCLE_PRESETS[state.cycleKey];
  sliderSpeed.value = preset.speed;
  sliderIntensity.value = preset.intensity;
  sliderFriction.value = preset.friction;
  syncSliders();
  showToast(`Applied ${preset.name} drive cycle & road adhesion profile`);
});

document.getElementById('btn-pause').addEventListener('click', (e) => {
  state.paused = !state.paused;
  e.target.textContent = state.paused ? 'Resume Braking' : 'Pause Braking';
  showToast(state.paused ? 'Simulation paused for telemetry inspection' : 'Simulation resumed');
});

document.getElementById('btn-reset').addEventListener('click', () => {
  state.evKey = 'nexon';
  state.cycleKey = 'midc';
  document.getElementById('ev-select').value = 'nexon';
  document.getElementById('cycle-select').value = 'midc';
  sliderSpeed.value = 72;
  sliderIntensity.value = 65;
  sliderSoc.value = 68;
  sliderFriction.value = 0.72;
  state.paused = false;
  document.getElementById('btn-pause').textContent = 'Pause Braking';
  camera.position.set(0, 2.35, 9.4);
  controls.target.set(0, 1.35, 0);
  syncSliders();
  showToast('Reset VR Regenerative Braking Lab to default MIDC baseline');
});

// Camera Controls
document.getElementById('btn-zoom-in').addEventListener('click', () => {
  camera.position.lerp(controls.target, 0.18);
});
document.getElementById('btn-zoom-out').addEventListener('click', () => {
  const dir = camera.position.clone().sub(controls.target).multiplyScalar(1.2);
  camera.position.copy(controls.target).add(dir);
});
document.getElementById('btn-rot-left').addEventListener('click', () => {
  const offset = camera.position.clone().sub(controls.target);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.25);
  camera.position.copy(controls.target).add(offset);
});
document.getElementById('btn-rot-right').addEventListener('click', () => {
  const offset = camera.position.clone().sub(controls.target);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.25);
  camera.position.copy(controls.target).add(offset);
});

// Component Focus Pills
const FOCUS_TARGETS = {
  wheel: { pos: [-3.2, 1.85, 4.2], target: [-3.7, 1.35, 0] },
  caliper: { pos: [-3.1, 2.2, 3.8], target: [-3.7, 1.8, 0] },
  motor: { pos: [-1.35, 1.8, 4.5], target: [-1.35, 1.15, 0] },
  inverter: { pos: [0.95, 1.75, 4.5], target: [0.95, 0.95, 0] },
  battery: { pos: [3.45, 1.75, 4.5], target: [3.55, 0.95, 0] }
};

document.querySelectorAll('.pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    const cfg = FOCUS_TARGETS[pill.dataset.focus];
    if (cfg) {
      camera.position.set(...cfg.pos);
      controls.target.set(...cfg.target);
    }
  });
});

// Optimize & Calculate Button
document.getElementById('btn-optimize').addEventListener('click', () => {
  state.optimized = true;
  calculatePhysics();
  showToast(
    `AI-Optimized Split: ${state.results.splitPct.toFixed(1)}% Regen • +${state.results.energyWh.toFixed(1)} Wh`
  );
});

// WebXR VR Session Handler
document.getElementById('btn-webxr').addEventListener('click', async () => {
  if (!navigator.xr) {
    showToast('WebXR not detected in browser — install WebXR Emulator or use VR headset');
    return;
  }
  try {
    const supported = await navigator.xr.isSessionSupported('immersive-vr');
    if (!supported) {
      showToast('Immersive VR headset not connected — check WebXR Emulator tab');
      return;
    }
    const session = await navigator.xr.requestSession('immersive-vr', {
      optionalFeatures: ['local-floor', 'bounded-floor']
    });
    renderer.xr.setSession(session);
    showToast('Entered WebXR Immersive VR Mode');
  } catch (err) {
    showToast(`WebXR session notice: ${err.message}`);
  }
});

function showToast(msg) {
  document.getElementById('toast-text').textContent = msg;
}

// --- Animation Loop ---
const clock = new THREE.Clock();

function drawOscilloscope(time) {
  oscCtx.fillStyle = '#041219';
  oscCtx.fillRect(0, 0, 512, 256);

  oscCtx.strokeStyle = 'rgba(0, 230, 118, 0.16)';
  oscCtx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    oscCtx.beginPath();
    oscCtx.moveTo(x, 0);
    oscCtx.lineTo(x, 256);
    oscCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    oscCtx.beginPath();
    oscCtx.moveTo(0, y);
    oscCtx.lineTo(512, y);
    oscCtx.stroke();
  }

  oscCtx.fillStyle = '#00e676';
  oscCtx.font = 'bold 18px Consolas, monospace';
  oscCtx.fillText(`BMS WAVE | +${state.results.powerKw?.toFixed(1) || '88.8'} kW`, 18, 28);

  oscCtx.strokeStyle = '#00e676';
  oscCtx.lineWidth = 4;
  oscCtx.beginPath();
  for (let x = 0; x <= 512; x += 6) {
    const y = 142 + Math.sin(x * 0.032 + time * 4) * 34 * Math.cos(x * 0.01 - time * 1.5);
    if (x === 0) oscCtx.moveTo(x, y);
    else oscCtx.lineTo(x, y);
  }
  oscCtx.stroke();
  oscTex.needsUpdate = true;
}

renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  const elapsed = clock.getElapsedTime();

  if (!state.paused) {
    const angularVel = (state.speedKmh / 72) * 4.5;
    wheelGroup.rotation.x -= angularVel * dt;
    shaft.rotation.x -= angularVel * dt;

    pulseNodes.forEach((p) => {
      p.offset = (p.offset + dt * 0.55) % 1;
      const pt = p.curve.getPointAt(p.offset);
      p.mesh.position.copy(pt);
    });

    drawOscilloscope(elapsed);
  }

  controls.update();
  renderer.render(scene, camera);
});

window.addEventListener('resize', () => {
  const w = canvas.parentElement.clientWidth;
  const h = canvas.parentElement.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// Initialize
calculatePhysics();