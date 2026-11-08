import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sceneConfig } from './scene-config.js';

export async function createScene(container, { paused = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, sceneConfig.maxPixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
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

  const silver = new THREE.MeshPhysicalMaterial({ color: 0xb9c2b4, metalness: 1, roughness: 0.23, clearcoat: 1, clearcoatRoughness: 0.12 });
  const lime = new THREE.MeshPhysicalMaterial({ color: 0xc1f66b, metalness: 0.32, roughness: 0.26, clearcoat: 1, emissive: 0x273709, emissiveIntensity: 0.18 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2d3429, metalness: 0.7, roughness: 0.4 });
  const key = new THREE.DirectionalLight(0xf4ffe5, 4);
  key.position.set(3, 5, 5);
  scene.add(key);
  const edgeLight = new THREE.PointLight(0xc1f66b, 26, 12);
  edgeLight.position.set(-3, 1, 1);
  scene.add(edgeLight);
  const rig = new THREE.Group();
  rig.rotation.set(0.25, -0.4, -0.22);
  scene.add(rig);
  const artwork = new THREE.Group();
  rig.add(artwork);
  const shapes = ['Orbital knot', 'Satellite', 'Interlocking rings'];
  let shapeIndex = 0;
  let mixer;
  let modelLoadFailed = false;
  let hasCustomModel = false;
  let disposed = false;

  function mesh(geometry, material, parent = artwork) {
    const object = new THREE.Mesh(geometry, material);
    parent.add(object);
    return object;
  }
  function clearArtwork() {
    artwork.traverse(object => { if (object.geometry) object.geometry.dispose(); });
    artwork.clear();
  }
  function buildShape(index) {
    clearArtwork();
    if (index === 0) {
      mesh(new THREE.TorusKnotGeometry(0.96, 0.27, 160, 24, 2, 3), silver);
      const ring = mesh(new THREE.TorusGeometry(1.7, 0.027, 12, 160), lime);
      ring.rotation.set(1.15, 0.3, -0.2);
      const core = mesh(new THREE.IcosahedronGeometry(0.24, 2), lime);
      core.position.set(1.55, 0.32, 0);
      mesh(new THREE.SphereGeometry(0.075, 20, 16), silver).position.set(-1.5, -0.6, 0.45);
    } else if (index === 1) {
      const core = mesh(new THREE.IcosahedronGeometry(0.64, 1), silver);
      core.rotation.z = Math.PI / 6;
      const ring = mesh(new THREE.TorusGeometry(1.35, 0.075, 20, 120), lime);
      ring.rotation.x = 0.75;
      const secondRing = mesh(new THREE.TorusGeometry(1.15, 0.035, 16, 120), silver);
      secondRing.rotation.y = 1.2;
      for (let i = 0; i < 6; i++) {
        const angle = i / 6 * Math.PI * 2;
        const joint = mesh(new THREE.SphereGeometry(0.15, 24, 16), i % 2 ? silver : lime);
        joint.position.set(Math.cos(angle) * 1.35, Math.sin(angle) * 1.1, Math.sin(angle) * 0.7);
        const arm = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 12), dark);
        arm.position.copy(joint.position).multiplyScalar(0.48);
        arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), joint.position.clone().normalize());
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const ring = mesh(new THREE.TorusGeometry(1.0, 0.19, 32, 120), i === 2 ? lime : silver);
        ring.rotation.set(i * 1.05, i * 0.8, i * 0.35);
        ring.position.x = (i - 1) * 0.4;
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
  let elapsed = 0;
  function draw(time) {
    if (disposed) return;
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    if (!paused) {
      elapsed += delta;
      artwork.rotation.y += delta * sceneConfig.autoRotateSpeed;
      artwork.rotation.z = Math.sin(elapsed * 0.3) * 0.11;
      rig.position.y = Math.sin(elapsed * 0.6) * 0.1;
      rig.rotation.x += (0.25 + pointer.y * 0.18 - rig.rotation.x) * 0.035;
      rig.rotation.y += (-0.4 + pointer.x * 0.25 - rig.rotation.y) * 0.035;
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
  const visibilityObserver = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; syncLoop(); }, { rootMargin: '40px' });
  visibilityObserver.observe(container);
  const artContainer = container.parentElement;
  function movePointer(event) {
    if (paused || event.pointerType === 'touch') return;
    const bounds = artContainer.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  }
  function resetPointer() { pointer.x = 0; pointer.y = 0; }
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
  artContainer.addEventListener('pointerleave', resetPointer);
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  document.addEventListener('visibilitychange', syncLoop);
  resize();
  draw(0);
  syncLoop();
  return {
    canChangeShape: !hasCustomModel,
    modelLoadFailed,
    setPaused(value) { paused = value; syncLoop(); },
    nextShape() { shapeIndex = (shapeIndex + 1) % shapes.length; buildShape(shapeIndex); draw(0); return shapes[shapeIndex]; },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      artContainer.removeEventListener('pointermove', movePointer);
      artContainer.removeEventListener('pointerleave', resetPointer);
      document.removeEventListener('visibilitychange', syncLoop);
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      mixer?.stopAllAction();
      const materials = new Set([silver, lime, dark]);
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
