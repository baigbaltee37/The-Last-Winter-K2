// ============================================================================
// NUTECH CAMPUS COMPANION — THREE.JS INTERACTIVE 3D HERO SCENE
// Composite procedural university pavilion, floating academic/tech objects,
// studio RoomEnvironment reflections, software-WebGL guard, and smooth damping.
// ============================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _vec3 = new THREE.Vector3();
const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

// Detect software WebGL (SwiftShader / llvmpipe / WARP) from renderer string
function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Create radial soft shadow texture procedurally (no external PNG files)
function createContactShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(3, 8, 22, 0.72)');
  grad.addColorStop(0.5, 'rgba(6, 15, 36, 0.35)');
  grad.addColorStop(1, 'rgba(6, 15, 36, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Create crisp architectural plaza grid texture procedurally
function createPlazaGridTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0B1734';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(96, 165, 250, 0.25)';
  ctx.lineWidth = 2;

  const rings = [90, 155, 215, 245];
  rings.forEach((r) => {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(angle) * 60, size / 2 + Math.sin(angle) * 60);
    ctx.lineTo(size / 2 + Math.cos(angle) * 245, size / 2 + Math.sin(angle) * 245);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initHero3DScene(mountEl, fallbackEl) {
  if (!mountEl) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSoftwareGl = detectSoftwareWebGL();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    if (fallbackEl) fallbackEl.hidden = false;
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(mountEl.clientWidth || window.innerWidth, mountEl.clientHeight || window.innerHeight);
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060d1f);
  scene.fog = new THREE.FogExp2(0x060d1f, 0.032);

  // Studio PMREM reflections for metallic & glass PBR depth
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
  scene.environment = envTex;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(
    42,
    (mountEl.clientWidth || window.innerWidth) / (mountEl.clientHeight || window.innerHeight),
    0.1,
    120
  );
  camera.position.set(7.6, 4.4, 9.6);

  // OrbitControls (zoom disabled so page scrolling remains effortless)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.05;
  controls.minPolarAngle = Math.PI * 0.18;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(0.8, 0.7, 0);

  // --------------------------------------------------------------------------
  // LIGHTING RIG (3-Point Studio + Warm/Cool Contrast)
  // --------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x071128, 0.9);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
  keyLight.position.set(8, 13, 9);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 35;
  const d = 8;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
  rimLight.position.set(-9, 6, -8);
  scene.add(rimLight);

  const corePointLight = new THREE.PointLight(0x60a5fa, 3.2, 14, 1.8);
  corePointLight.position.set(0, 2.4, 0);
  scene.add(corePointLight);

  // --------------------------------------------------------------------------
  // SHARED PBR MATERIALS (Varied roughness & metalness across adjacent parts)
  // --------------------------------------------------------------------------
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const plazaTex = createPlazaGridTexture();
  plazaTex.anisotropy = maxAniso;

  const matNavyArchitectural = new THREE.MeshStandardMaterial({
    color: 0x102349,
    roughness: 0.48,
    metalness: 0.35,
  });

  const matSlateBase = new THREE.MeshStandardMaterial({
    color: 0x0b1630,
    roughness: 0.65,
    metalness: 0.25,
  });

  const matPlazaSurface = new THREE.MeshStandardMaterial({
    map: plazaTex,
    roughness: 0.55,
    metalness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const matSapphireGlass = new THREE.MeshPhysicalMaterial({
    color: 0x3b82f6,
    roughness: 0.14,
    metalness: 0.1,
    transmission: isSoftwareGl ? 0 : 0.65,
    transparent: true,
    opacity: isSoftwareGl ? 0.62 : 0.92,
    ior: 1.5,
    thickness: 0.6,
    clearcoat: 1.0,
  });

  const matBrushedSilver = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.22,
    metalness: 0.88,
  });

  const matIceGlow = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x3b82f6,
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.2,
  });

  const matPaperCream = new THREE.MeshStandardMaterial({
    color: 0xeef2f7,
    roughness: 0.86,
    metalness: 0.0,
  });

  const matDeepBook = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.58,
    metalness: 0.12,
  });

  // --------------------------------------------------------------------------
  // MASTER STAGE GROUP (Positioned gently right of center on desktop so hero
  // headline on the left reads with crisp breathing room)
  // --------------------------------------------------------------------------
  const stageGroup = new THREE.Group();
  stageGroup.position.set(1.65, -0.45, 0);
  scene.add(stageGroup);

  // Soft grounded contact shadow beneath campus pavilion
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 11),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.02;
  stageGroup.add(shadowPlane);

  // --------------------------------------------------------------------------
  // 1. COMPOSITE HERO MODEL: 3D NUTECH CAMPUS PAVILION & TECH SPIRE (12 Parts)
  // --------------------------------------------------------------------------
  const campusGroup = new THREE.Group();
  stageGroup.add(campusGroup);

  // Base stepped octagonal campus plinth
  const plinthLower = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.8, 0.24, 8), matSlateBase);
  plinthLower.position.y = 0.12;
  plinthLower.receiveShadow = true;
  campusGroup.add(plinthLower);

  const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 0.05, 32), matPlazaSurface);
  plazaDisc.position.y = 0.265;
  plazaDisc.receiveShadow = true;
  campusGroup.add(plazaDisc);

  // Luminous outer plaza trim ring
  const plazaTrim = new THREE.Mesh(new THREE.TorusGeometry(3.32, 0.035, 12, 64), matIceGlow);
  plazaTrim.rotation.x = Math.PI / 2;
  plazaTrim.position.y = 0.28;
  campusGroup.add(plazaTrim);

  // Central octagonal campus atrium (glass + structural ribs)
  const centralAtrium = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 1.75, 8), matSapphireGlass);
  centralAtrium.position.y = 1.15;
  centralAtrium.castShadow = true;
  campusGroup.add(centralAtrium);

  // Central atrium structural metallic crown collar
  const crownCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.16, 8), matBrushedSilver);
  crownCollar.position.y = 2.06;
  crownCollar.castShadow = true;
  campusGroup.add(crownCollar);

  // Upper tiered university dome & glowing spire
  const domeRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.15, 0.65, 8), matNavyArchitectural);
  domeRoof.position.y = 2.46;
  domeRoof.castShadow = true;
  campusGroup.add(domeRoof);

  const spireMast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.05, 12), matBrushedSilver);
  spireMast.position.y = 3.28;
  campusGroup.add(spireMast);

  const spireBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), matIceGlow);
  spireBeacon.position.y = 3.88;
  campusGroup.add(spireBeacon);

  // Four symmetric modern academic wing buildings around the atrium
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const wingGroup = new THREE.Group();
    wingGroup.rotation.y = angle;

    const wingBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.12, 1.45), matNavyArchitectural);
    wingBody.position.set(0, 0.84, 1.85);
    wingBody.castShadow = true;
    wingBody.receiveShadow = true;
    wingGroup.add(wingBody);

    const wingGlassBand = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.28, 1.2), matSapphireGlass);
    wingGlassBand.position.set(0, 0.92, 1.85);
    wingGroup.add(wingGlassBand);

    const wingRoofCap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 1.56), matBrushedSilver);
    wingRoofCap.position.set(0, 1.44, 1.85);
    wingGroup.add(wingRoofCap);

    campusGroup.add(wingGroup);
  }

  // Orbiting Holographic Data Rings around the Campus Spire
  const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.025, 12, 96), matIceGlow);
  orbitRing1.position.y = 2.15;
  orbitRing1.rotation.set(Math.PI * 0.42, 0.25, 0);
  stageGroup.add(orbitRing1);

  const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.018, 10, 96), matBrushedSilver);
  orbitRing2.position.y = 1.95;
  orbitRing2.rotation.set(-Math.PI * 0.36, -0.3, 0.2);
  stageGroup.add(orbitRing2);

  // --------------------------------------------------------------------------
  // 2. FLOATING 3D GRADUATION CAP (Composite 5-Part Group)
  // --------------------------------------------------------------------------
  const gradCapGroup = new THREE.Group();
  gradCapGroup.position.set(2.55, 3.25, 1.45);
  stageGroup.add(gradCapGroup);

  // Beveled square mortarboard using ExtrudeGeometry
  const boardShape = new THREE.Shape();
  const half = 0.62;
  boardShape.moveTo(-half, -half);
  boardShape.lineTo(half, -half);
  boardShape.lineTo(half, half);
  boardShape.lineTo(-half, half);
  boardShape.closePath();

  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  boardGeo.rotateX(Math.PI / 2);
  boardGeo.center();

  const mortarBoard = new THREE.Mesh(boardGeo, matNavyArchitectural);
  mortarBoard.position.y = 0.22;
  mortarBoard.castShadow = true;
  gradCapGroup.add(mortarBoard);

  const skullCap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.3, 16), matSlateBase);
  skullCap.position.y = 0.04;
  gradCapGroup.add(skullCap);

  const topButton = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), matIceGlow);
  topButton.position.y = 0.27;
  gradCapGroup.add(topButton);

  const tasselCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 8), matBrushedSilver);
  tasselCord.position.set(0.38, 0.05, 0.38);
  tasselCord.rotation.z = -0.38;
  gradCapGroup.add(tasselCord);

  const tasselTip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 10), matIceGlow);
  tasselTip.position.set(0.49, -0.22, 0.38);
  gradCapGroup.add(tasselTip);

  // --------------------------------------------------------------------------
  // 3. FLOATING 3D STACKED ACADEMIC BOOKS (Composite 6-Part Group)
  // --------------------------------------------------------------------------
  const booksGroup = new THREE.Group();
  booksGroup.position.set(-2.95, 2.25, 1.35);
  stageGroup.add(booksGroup);

  // Bottom textbook
  const book1Cover = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.68), matNavyArchitectural);
  book1Cover.castShadow = true;
  booksGroup.add(book1Cover);

  const book1Pages = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.13, 0.62), matPaperCream);
  book1Pages.position.set(0.02, 0, 0);
  booksGroup.add(book1Pages);

  const book1Spine = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.68, 12), matBrushedSilver);
  book1Spine.rotation.x = Math.PI / 2;
  book1Spine.position.set(-0.46, 0, 0);
  booksGroup.add(book1Spine);

  // Top textbook angled slightly
  const book2Group = new THREE.Group();
  book2Group.position.set(0.04, 0.18, 0);
  book2Group.rotation.y = 0.24;
  booksGroup.add(book2Group);

  const book2Cover = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.15, 0.6), matDeepBook);
  book2Cover.castShadow = true;
  book2Group.add(book2Cover);

  const book2Pages = new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.1, 0.54), matPaperCream);
  book2Pages.position.set(0.02, 0, 0);
  book2Group.add(book2Pages);

  const bookmarkRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.22), matIceGlow);
  bookmarkRibbon.position.set(0.18, 0.06, 0.34);
  bookmarkRibbon.rotation.x = 0.28;
  book2Group.add(bookmarkRibbon);

  // --------------------------------------------------------------------------
  // 4. FLOATING 3D DIGITAL TECH GYRO NODE (Composite 5-Part Group)
  // --------------------------------------------------------------------------
  const techNodeGroup = new THREE.Group();
  techNodeGroup.position.set(-2.25, 3.65, -1.65);
  stageGroup.add(techNodeGroup);

  const techCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), matIceGlow);
  techNodeGroup.add(techCore);

  const gyroOuter = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 12, 40), matBrushedSilver);
  gyroOuter.rotation.x = Math.PI / 3;
  techNodeGroup.add(gyroOuter);

  const gyroInner = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.024, 12, 36), matSapphireGlass);
  gyroInner.rotation.y = Math.PI / 3;
  techNodeGroup.add(gyroInner);

  for (let i = 0; i < 2; i++) {
    const microSat = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), matBrushedSilver);
    microSat.position.set(i === 0 ? 0.55 : -0.55, 0, 0);
    gyroOuter.add(microSat);
  }

  // --------------------------------------------------------------------------
  // 5. INSTANCED ATMOSPHERIC STARLIGHT PARTICLES (InstancedMesh)
  // --------------------------------------------------------------------------
  const starCount = 130;
  const starGeo = new THREE.OctahedronGeometry(0.035, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
  const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < starCount; i++) {
    const r = 4.8 + Math.random() * 10;
    const theta = Math.random() * Math.PI * 2;
    const y = -0.5 + Math.random() * 7.5;
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    const s = 0.6 + Math.random() * 1.1;
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    starMesh.setMatrixAt(i, dummy.matrix);
  }
  starMesh.instanceMatrix.needsUpdate = true;
  starMesh.computeBoundingSphere();
  stageGroup.add(starMesh);

  // --------------------------------------------------------------------------
  // CAMERA PRESETS & POINTER PARALLAX STATE
  // --------------------------------------------------------------------------
  const presets = {
    overview: { pos: new THREE.Vector3(7.6, 4.4, 9.6), look: new THREE.Vector3(0.6, 1.15, 0) },
    campus: { pos: new THREE.Vector3(4.8, 3.1, 6.1), look: new THREE.Vector3(1.5, 1.35, 0) },
    orbit: { pos: new THREE.Vector3(2.2, 6.7, 8.8), look: new THREE.Vector3(1.2, 1.45, 0) },
  };

  let activePreset = null;
  let autoOrbit = !prefersReducedMotion;
  const pointer = { x: 0, y: 0 };
  let isUserDragging = false;

  const onPointerMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.x = THREE.MathUtils.clamp(nx, -1, 1);
    pointer.y = THREE.MathUtils.clamp(ny, -1, 1);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  controls.addEventListener('start', () => {
    isUserDragging = true;
    activePreset = null; // User drag cleanly cancels preset glide
  });
  controls.addEventListener('end', () => {
    isUserDragging = false;
  });

  // --------------------------------------------------------------------------
  // ANIMATION LOOP (Software-WebGL Safe + Clock Delta + Exponential Damping)
  // --------------------------------------------------------------------------
  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      // Gentle campus pavilion & spire beacon rotation
      spireBeacon.rotation.y += delta * 0.9;
      orbitRing1.rotation.z += delta * 0.28;
      orbitRing2.rotation.z -= delta * 0.22;
      starMesh.rotation.y += delta * 0.04;

      if (autoOrbit && !isUserDragging) {
        stageGroup.rotation.y = Math.sin(t * 0.24) * 0.24 + pointer.x * 0.16;
      } else {
        stageGroup.rotation.y = THREE.MathUtils.damp(stageGroup.rotation.y, pointer.x * 0.14, 3.5, delta);
      }

      // Floating 3D Graduation Cap
      gradCapGroup.position.y = 3.25 + Math.sin(t * 1.15) * 0.18;
      gradCapGroup.rotation.y += delta * 0.45;
      gradCapGroup.rotation.z = Math.sin(t * 0.85) * 0.08;

      // Floating 3D Books
      booksGroup.position.y = 2.25 + Math.sin(t * 1.0 + 1.5) * 0.16;
      booksGroup.rotation.y = -0.35 + Math.sin(t * 0.6) * 0.15;
      booksGroup.rotation.z = Math.cos(t * 0.8) * 0.07;

      // Floating 3D Tech Node
      techNodeGroup.position.y = 3.65 + Math.sin(t * 1.3 + 2.8) * 0.2;
      techCore.rotation.y += delta * 1.1;
      techCore.rotation.x += delta * 0.6;
      gyroOuter.rotation.z += delta * 0.8;
      gyroInner.rotation.x -= delta * 0.65;
    }

    // Smooth preset camera glide (if active)
    if (activePreset && presets[activePreset]) {
      const target = presets[activePreset];
      _targetCam.copy(target.pos);
      _targetLook.copy(target.look);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 4.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 4.2, delta);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 4.2, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 4.2, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 4.2, delta);

      if (camera.position.distanceTo(_targetCam) < 0.04) {
        activePreset = null;
      }
    } else if (!isUserDragging && !prefersReducedMotion) {
      // Subtle responsive breathing parallax
      const desiredY = 4.4 - pointer.y * 0.35;
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredY, 2.2, delta);
    }

    // Center stage responsive shift on narrower viewports
    const targetStageX = window.innerWidth < 960 ? 0 : 1.7;
    stageGroup.position.x = THREE.MathUtils.damp(stageGroup.position.x, targetStageX, 5, delta);

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  // Handle container resize cleanly
  const onResize = () => {
    if (disposed) return;
    const width = mountEl.clientWidth || window.innerWidth;
    const height = mountEl.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };
  window.addEventListener('resize', onResize);

  // WebGL context safety handlers
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    if (fallbackEl) fallbackEl.hidden = false;
  });

  renderer.domElement.addEventListener('webglcontextrestored', () => {
    if (fallbackEl) fallbackEl.hidden = true;
    tick();
  });

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Start rendering
  if (isSoftwareGl) {
    renderer.render(scene, camera);
    afterDraw(tick);
  } else {
    tick();
  }

  return {
    focusPreset(name) {
      if (presets[name]) activePreset = name;
    },
    setAutoOrbit(enabled) {
      autoOrbit = Boolean(enabled);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      plazaTex.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
