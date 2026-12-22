import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sceneConfig } from './scene-config.js';

export async function createScene(container, { paused = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, sceneConfig.maxPixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  renderer.setClearColor(0x151715, 0);
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
  camera.position.set(0, 0.15, 6.9);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environmentTarget = pmrem.fromScene(environment, 0.04);
  scene.environment = environmentTarget.texture;
  environment.dispose();
  pmrem.dispose();

  const silver = new THREE.MeshPhysicalMaterial({ color: 0xb9c2b4, metalness: 1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
  const lime = new THREE.MeshPhysicalMaterial({ color: 0xc1f66b, metalness: 0.32, roughness: 0.24, clearcoat: 1, emissive: 0x273709, emissiveIntensity: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2d3429, metalness: 0.75, roughness: 0.36 });
  const wireLime = new THREE.MeshBasicMaterial({ color: 0xc1f66b, wireframe: true, transparent: true, opacity: 0.22 });

  const key = new THREE.DirectionalLight(0xf4ffe5, 4.2);
  key.position.set(3, 5, 5);
  scene.add(key);
  const edgeLight = new THREE.PointLight(0xc1f66b, 28, 12);
  edgeLight.position.set(-3, 1, 1);
  scene.add(edgeLight);
  const rimLight = new THREE.PointLight(0x88b4ff, 12, 10);
  rimLight.position.set(2.5, -2.5, -2);
  scene.add(rimLight);

  const rig = new THREE.Group();
  rig.rotation.set(0.25, -0.4, -0.22);
  scene.add(rig);
  const artwork = new THREE.Group();
  rig.add(artwork);

  // BufferGeometry + Float32Array Points cloud (UI/UX Pro Max Three.js best practice)
  const PARTICLE_COUNT = 960;
  const particleGeo = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  const particleBase = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const u = (i + 0.5) / PARTICLE_COUNT;
    const theta = i * 2.399963229728653;
    const r = 1.85 + (i % 7) * 0.14;
    const y = (1 - 2 * u) * 1.75;
    const ringRadius = Math.sqrt(Math.max(0.05, 1 - (1 - 2 * u) ** 2)) * r;
    const px = Math.cos(theta) * ringRadius;
    const pz = Math.sin(theta) * ringRadius;
    particlePositions[i * 3] = px;
    particlePositions[i * 3 + 1] = y;
    particlePositions[i * 3 + 2] = pz;
    particleBase[i * 3] = px;
    particleBase[i * 3 + 1] = y;
    particleBase[i * 3 + 2] = pz;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xc1f66b,
    size: 0.032,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const particleCloud = new THREE.Points(particleGeo, particleMat);
  rig.add(particleCloud);

  const shapes = [
    'Orbital knot',
    'Satellite',
    'Interlocking rings',
    'Hexapod kinematics',
    'Vision matrix',
  ];
  let shapeIndex = 0;
  let mixer;
  let modelLoadFailed = false;
  let hasCustomModel = false;
  let disposed = false;
  let dynamicParts = [];
  let pulseEnergy = 0;

  function mesh(geometry, material, parent = artwork) {
    const object = new THREE.Mesh(geometry, material);
    parent.add(object);
    return object;
  }

  function clearArtwork() {
    dynamicParts = [];
    artwork.traverse(object => { if (object.geometry) object.geometry.dispose(); });
    artwork.clear();
  }

  function buildShape(index) {
    clearArtwork();
    if (index === 0) {
      const knot = mesh(new THREE.TorusKnotGeometry(0.96, 0.27, 144, 24, 2, 3), silver);
      const cage = mesh(new THREE.IcosahedronGeometry(1.48, 1), wireLime);
      const ring = mesh(new THREE.TorusGeometry(1.72, 0.028, 12, 128), lime);
      ring.rotation.set(1.15, 0.3, -0.2);
      const secondRing = mesh(new THREE.TorusGeometry(1.92, 0.015, 10, 96), silver);
      secondRing.rotation.set(-0.65, 0.8, 0.4);
      const core = mesh(new THREE.IcosahedronGeometry(0.24, 2), lime);
      core.position.set(1.55, 0.32, 0);
      const moon = mesh(new THREE.SphereGeometry(0.085, 20, 16), silver);
      moon.position.set(-1.5, -0.6, 0.45);
      dynamicParts.push({ type: 'orbit', core, moon, cage, secondRing, knot });
    } else if (index === 1) {
      const core = mesh(new THREE.IcosahedronGeometry(0.64, 1), silver);
      core.rotation.z = Math.PI / 6;
      const ring = mesh(new THREE.TorusGeometry(1.35, 0.075, 20, 120), lime);
      ring.rotation.x = 0.75;
      const secondRing = mesh(new THREE.TorusGeometry(1.15, 0.035, 16, 120), silver);
      secondRing.rotation.y = 1.2;
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const joint = mesh(new THREE.SphereGeometry(0.15, 20, 16), i % 2 ? silver : lime);
        joint.position.set(Math.cos(angle) * 1.35, Math.sin(angle) * 1.1, Math.sin(angle) * 0.7);
        const arm = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 12), dark);
        arm.position.copy(joint.position).multiplyScalar(0.48);
        arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), joint.position.clone().normalize());
        dynamicParts.push({ type: 'satellite-node', joint, basePos: joint.position.clone(), phase: i });
      }
    } else if (index === 2) {
      for (let i = 0; i < 3; i++) {
        const ring = mesh(new THREE.TorusGeometry(1.04, 0.18, 28, 110), i === 2 ? lime : silver);
        ring.rotation.set(i * 1.05, i * 0.8, i * 0.35);
        ring.position.x = (i - 1) * 0.38;
        dynamicParts.push({ type: 'gimbal', ring, speed: (i + 1) * 0.35 * (i % 2 ? -1 : 1) });
      }
      const centerCore = mesh(new THREE.OctahedronGeometry(0.36, 1), lime);
      dynamicParts.push({ type: 'core-spin', mesh: centerCore });
    } else if (index === 3) {
      // Hexapod kinematics — inspired by DewoRobotic KRSRI legged robot
      const body = mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.32, 6), dark);
      const deck = mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.12, 6), silver);
      deck.position.y = 0.2;
      const lidar = mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.18, 24), lime);
      lidar.position.y = 0.34;
      const scanRing = mesh(new THREE.TorusGeometry(1.45, 0.018, 10, 96), lime);
      scanRing.rotation.x = Math.PI / 2;
      scanRing.position.y = -0.52;
      dynamicParts.push({ type: 'lidar', lidar, scanRing, body });
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const legGroup = new THREE.Group();
        legGroup.position.set(Math.cos(angle) * 0.72, 0, Math.sin(angle) * 0.72);
        legGroup.rotation.y = -angle;
        artwork.add(legGroup);
        const coxa = mesh(new THREE.SphereGeometry(0.12, 16, 12), lime, legGroup);
        const femur = mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.72, 12), silver, legGroup);
        femur.position.set(0.32, -0.08, 0);
        femur.rotation.z = -1.15;
        const knee = mesh(new THREE.SphereGeometry(0.095, 16, 12), i % 2 ? lime : silver, legGroup);
        knee.position.set(0.64, -0.22, 0);
        const tibia = mesh(new THREE.CylinderGeometry(0.045, 0.025, 0.82, 12), dark, legGroup);
        tibia.position.set(0.78, -0.58, 0);
        tibia.rotation.z = -0.35;
        const foot = mesh(new THREE.SphereGeometry(0.07, 14, 10), lime, legGroup);
        foot.position.set(0.9, -0.94, 0);
        dynamicParts.push({ type: 'hex-leg', legGroup, index: i, baseY: -angle });
      }
    } else {
      // Vision matrix — optical sensor & neural Sobel frustum
      const barrel = mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.42, 32), dark);
      barrel.rotation.x = Math.PI / 2;
      const outerLens = mesh(new THREE.TorusGeometry(1.02, 0.08, 20, 96), silver);
      const irisRing = mesh(new THREE.TorusGeometry(0.68, 0.055, 18, 80), lime);
      irisRing.position.z = 0.22;
      const pupil = mesh(new THREE.SphereGeometry(0.38, 24, 24), lime);
      pupil.scale.z = 0.35;
      pupil.position.z = 0.14;
      const reticle = mesh(new THREE.RingGeometry(1.28, 1.32, 32), wireLime);
      reticle.position.z = 0.48;
      dynamicParts.push({ type: 'vision-core', irisRing, pupil, reticle, outerLens });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const blade = mesh(new THREE.BoxGeometry(0.34, 0.08, 0.04), i % 2 ? silver : lime);
        blade.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0.26);
        blade.rotation.z = a + 0.4;
        dynamicParts.push({ type: 'aperture-blade', blade, angle: a });
      }
    }
  }

  buildShape(0);

  if (sceneConfig.modelUrl) {
    try {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync(sceneConfig.modelUrl);
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const span = Math.max(size.x, size.y, size.z);
      if (!Number.isFinite(span) || span <= 0) throw new Error('Model has no visible bounds');
      clearArtwork();
      gltf.scene.position.sub(center);
      const fitted = new THREE.Group();
      fitted.add(gltf.scene);
      fitted.scale.setScalar(3 / span);
      artwork.add(fitted);
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(gltf.scene);
        gltf.animations.forEach(clip => mixer.clipAction(clip).play());
      }
      hasCustomModel = true;
    } catch { modelLoadFailed = true; }
  }

  let visible = true;
  let running = false;
  let lastTime = 0;
  const pointer = { x: 0, y: 0 };
  const dragOffset = { x: 0, y: 0 };
  let isDragging = false;
  let dragStart = { x: 0, y: 0 };
  let elapsed = 0;

  function animateParts(t) {
    for (const part of dynamicParts) {
      if (part.type === 'orbit') {
        part.core.position.x = Math.cos(t * 1.1) * 1.55;
        part.core.position.z = Math.sin(t * 1.1) * 0.65;
        part.moon.position.x = -Math.cos(t * 0.85) * 1.5;
        part.moon.position.y = Math.sin(t * 1.2) * 0.65;
        part.cage.rotation.y = -t * 0.25;
        part.secondRing.rotation.z = t * 0.35;
      } else if (part.type === 'satellite-node') {
        const s = 1 + Math.sin(t * 2 + part.phase) * 0.08;
        part.joint.position.copy(part.basePos).multiplyScalar(s);
      } else if (part.type === 'gimbal') {
        part.ring.rotation.x += 0.004 * part.speed;
        part.ring.rotation.y += 0.006 * part.speed;
      } else if (part.type === 'core-spin') {
        part.mesh.rotation.x = t * 0.9;
        part.mesh.rotation.y = t * 1.3;
      } else if (part.type === 'hex-leg') {
        const tripod = part.index % 2 === 0 ? 0 : Math.PI;
        const swing = Math.sin(t * 3.2 + tripod) * 0.22;
        const lift = Math.max(0, Math.cos(t * 3.2 + tripod)) * 0.16;
        part.legGroup.rotation.y = part.baseY + swing;
        part.legGroup.rotation.z = lift;
      } else if (part.type === 'lidar') {
        part.lidar.rotation.y = t * 3.5;
        const s = 0.92 + Math.sin(t * 2.4) * 0.12;
        part.scanRing.scale.set(s, s, 1);
      } else if (part.type === 'vision-core') {
        part.irisRing.rotation.z = t * 0.8;
        part.reticle.rotation.z = -t * 0.5;
        const breathe = 1 + Math.sin(t * 2.6) * 0.08;
        part.pupil.scale.set(breathe, breathe, 0.35);
      } else if (part.type === 'aperture-blade') {
        const r = 0.82 + Math.sin(t * 2.2) * 0.08;
        part.blade.position.x = Math.cos(part.angle + t * 0.3) * r;
        part.blade.position.y = Math.sin(part.angle + t * 0.3) * r;
        part.blade.rotation.z = part.angle + t * 0.3 + 0.4;
      }
    }
  }

  function draw(time) {
    if (disposed) return;
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    if (!paused) {
      elapsed += delta;
      pulseEnergy = Math.max(0, pulseEnergy - delta * 2.2);
      const speedBoost = 1 + pulseEnergy * 3.5;
      artwork.rotation.y += delta * sceneConfig.autoRotateSpeed * speedBoost + dragOffset.x * 0.02;
      artwork.rotation.z = Math.sin(elapsed * 0.3) * 0.11;
      rig.position.y = Math.sin(elapsed * 0.6) * 0.1;
      rig.rotation.x += (0.25 + (pointer.y + dragOffset.y) * 0.24 - rig.rotation.x) * 0.05;
      rig.rotation.y += (-0.4 + (pointer.x + dragOffset.x) * 0.32 - rig.rotation.y) * 0.05;
      dragOffset.x *= 0.94;
      dragOffset.y *= 0.94;
      particleCloud.rotation.y = -elapsed * 0.05 + pointer.x * 0.15;
      particleCloud.rotation.x = Math.sin(elapsed * 0.2) * 0.08 + pointer.y * 0.12;
      const scalePulse = 1 + pulseEnergy * 0.14;
      artwork.scale.setScalar(scalePulse);
      animateParts(elapsed);
      mixer?.update(delta);
    }
    renderer.render(scene, camera);
  }

  function syncLoop() {
    const shouldRun = !paused && visible && !document.hidden && !disposed;
    if (shouldRun === running) return;
    running = shouldRun;
    lastTime = 0;
    renderer.setAnimationLoop(shouldRun ? draw : null);
    if (!shouldRun && !disposed) draw(0);
  }

  function resize() {
    const { width, height } = container.getBoundingClientRect();
    renderer.setSize(Math.max(1, width), Math.max(1, height), false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    if (!running) draw(0);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibilityObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    syncLoop();
  }, { rootMargin: '40px' });
  visibilityObserver.observe(container);
  const artContainer = container.parentElement;

  function movePointer(event) {
    if (paused) return;
    const bounds = artContainer.getBoundingClientRect();
    const nx = ((event.clientX - bounds.left) / Math.max(1, bounds.width) - 0.5) * 2;
    const ny = ((event.clientY - bounds.top) / Math.max(1, bounds.height) - 0.5) * 2;
    if (isDragging) {
      dragOffset.x = (event.clientX - dragStart.x) * 0.012;
      dragOffset.y = (event.clientY - dragStart.y) * 0.012;
    } else if (event.pointerType !== 'touch') {
      pointer.x = nx;
      pointer.y = ny;
    }
    artContainer.style.setProperty('--pointer-x', nx.toFixed(3));
    artContainer.style.setProperty('--pointer-y', ny.toFixed(3));
  }

  function downPointer(event) {
    if (event.target.closest('button')) return;
    isDragging = true;
    dragStart = { x: event.clientX, y: event.clientY };
    pulseEnergy = Math.min(1, pulseEnergy + 0.55);
  }

  function upPointer() {
    isDragging = false;
  }

  function resetPointer() {
    isDragging = false;
    pointer.x = 0;
    pointer.y = 0;
  }

  function contextLost(event) {
    event.preventDefault();
    paused = true;
    syncLoop();
    artContainer.classList.remove('has-webgl');
    container.dataset.state = 'fallback';
    document.querySelector('#change-shape').disabled = true;
    document.querySelector('#scene-status').textContent = 'Tampilan 3D dihentikan; menampilkan studi bentuk ringan.';
  }

  artContainer.addEventListener('pointermove', movePointer, { passive: true });
  artContainer.addEventListener('pointerdown', downPointer, { passive: true });
  artContainer.addEventListener('pointerup', upPointer, { passive: true });
  artContainer.addEventListener('pointerleave', resetPointer);
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  document.addEventListener('visibilitychange', syncLoop);
  resize();
  draw(0);
  syncLoop();

  return {
    canChangeShape: !hasCustomModel,
    modelLoadFailed,
    shapes,
    getShapeName() { return shapes[shapeIndex]; },
    setPaused(value) { paused = value; syncLoop(); },
    pulse() { pulseEnergy = 1; if (!running) draw(0); },
    selectShape(index) {
      shapeIndex = ((index % shapes.length) + shapes.length) % shapes.length;
      pulseEnergy = 0.65;
      buildShape(shapeIndex);
      draw(0);
      return shapes[shapeIndex];
    },
    nextShape() {
      shapeIndex = (shapeIndex + 1) % shapes.length;
      pulseEnergy = 0.65;
      buildShape(shapeIndex);
      draw(0);
      return shapes[shapeIndex];
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      artContainer.removeEventListener('pointermove', movePointer);
      artContainer.removeEventListener('pointerdown', downPointer);
      artContainer.removeEventListener('pointerup', upPointer);
      artContainer.removeEventListener('pointerleave', resetPointer);
      document.removeEventListener('visibilitychange', syncLoop);
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      mixer?.stopAllAction();
      particleGeo.dispose();
      particleMat.dispose();
      const materials = new Set([silver, lime, dark, wireLime]);
      artwork.traverse(object => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach(material => materials.add(material));
        else if (object.material) materials.add(object.material);
      });
      materials.forEach(material => material.dispose());
      environmentTarget.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
