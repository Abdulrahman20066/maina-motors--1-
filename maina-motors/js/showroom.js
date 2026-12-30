/* Three.js garage. Imported lazily so the page still works without WebGL or the CDN. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { buildCar } from './carModel.js';
import { RIMS } from './vehicleData.js';
import { calm } from './animations.js';

export function createShowroom(stage, root) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#06070a');
  scene.fog = new THREE.Fog('#06070a', 14, 30);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;

  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: 5, maxDistance: 17, minPolarAngle: .6, maxPolarAngle: 1.5, autoRotate: !calm, autoRotateSpeed: .8 });
  controls.target.set(0, .7, 0);
  renderer.domElement.style.touchAction = 'pan-y';          // vertical swipes still scroll the page
  stage.addEventListener('wheel', e => { if (!e.ctrlKey) e.stopPropagation(); }, { capture: true }); // wheel scrolls; pinch zooms

  let idle;
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idle); });
  controls.addEventListener('end', () => { idle = setTimeout(() => { controls.autoRotate = !calm; }, 4000); });

  // Floor: mirror under a dark, slightly transparent skin
  const mirror = new Reflector(new THREE.CircleGeometry(16, 64), { textureWidth: 1024, textureHeight: 1024, color: 0x555a66 });
  mirror.rotation.x = -Math.PI / 2; mirror.position.y = -.12;
  const skin = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: '#07080b', transparent: true, opacity: .82, roughness: .25, metalness: .6 }));
  skin.rotation.x = -Math.PI / 2; skin.position.y = -.11;
  scene.add(mirror, skin);

  // Platform with light rings
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.4, .12, 80), new THREE.MeshStandardMaterial({ color: '#111318', metalness: .8, roughness: .35 }));
  platform.position.y = -.06; platform.receiveShadow = true; scene.add(platform);
  const ring = (r, color) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, .018, 8, 140), new THREE.MeshBasicMaterial({ color }));
    m.rotation.x = Math.PI / 2; m.position.y = .005; scene.add(m);
  };
  ring(3.28, '#2f8cff'); ring(2.85, '#59606b');

  // Glass walls, mullions and ceiling light bars
  const glass = new THREE.MeshStandardMaterial({ color: '#0c1119', metalness: .9, roughness: .15, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 7, 24, 1, true), glass);
  wall.position.y = 3.2; scene.add(wall);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, lit = i % 4 === 0;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.05, 7, .05), new THREE.MeshBasicMaterial({ color: lit ? '#2f8cff' : '#242a33' }));
    bar.position.set(Math.sin(a) * 12.8, 3.2, Math.cos(a) * 12.8); scene.add(bar);
  }
  for (const x of [-2.4, 0, 2.4]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(.18, .05, 6), new THREE.MeshBasicMaterial({ color: '#dfe9ff' }));
    strip.position.set(x, 5.4, 0); scene.add(strip);
  }

  const key = new THREE.SpotLight('#ffffff', 160, 25, .65, .6);
  key.position.set(2, 7, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0005;
  const rimLight = new THREE.PointLight('#2f8cff', 30, 15); rimLight.position.set(-5, 2, -4);
  scene.add(key, rimLight, new THREE.HemisphereLight('#aabbdd', '#101014', .5));

  let car = null, request = 0;
  const loader = new GLTFLoader();

  const dispose = obj => obj.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); });

  function wrapGltf(model) {
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
    model.scale.multiplyScalar(4.5 / Math.max(size.x, size.z));
    box.setFromObject(model);
    const c = box.getCenter(new THREE.Vector3());
    model.position.x -= c.x; model.position.z -= c.z; model.position.y -= box.min.y;
    const paint = [], rims = [], kits = {};
    model.traverse(o => {
      if (o.name.startsWith('kit_')) kits[o.name.slice(4)] = o;
      if (!o.isMesh) return;
      o.castShadow = true;
      [].concat(o.material).forEach(m => {
        if (/paint|body/i.test(m.name)) paint.push(m);
        if (/rim/i.test(m.name)) rims.push(m);
      });
    });
    const group = new THREE.Group(); group.add(model);
    return {
      group,
      supports: { paint: paint.length > 0, rim: rims.length > 0, kits: Object.keys(kits) },
      apply(b) {
        paint.forEach(m => m.color.set(b.paint));
        rims.forEach(m => m.color.set(RIMS[b.rim].color));
        for (const [name, node] of Object.entries(kits)) node.visible = !!b[name];
      }
    };
  }

  function place(next, build) {
    if (car) { scene.remove(car.group); dispose(car.group); }
    car = next; car.apply(build); scene.add(car.group);
    if (!calm && window.gsap) {
      gsap.fromTo(car.group.position, { x: -7 }, { x: 0, duration: 1.1, ease: 'power3.out' });
      resetView(1.1);
    }
  }

  function viewPosition() {
    const d = camera.aspect < 1 ? Math.min(16, 8.6 / camera.aspect ** .6) : 8.6;
    return new THREE.Vector3(.68, .25, .69).normalize().multiplyScalar(d).add(controls.target);
  }
  function resetView(duration = .8) {
    const p = viewPosition();
    if (!calm && window.gsap) gsap.to(camera.position, { x: p.x, y: p.y, z: p.z, duration, ease: 'power2.inOut', overwrite: true });
    else camera.position.copy(p);
  }

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize(); camera.position.copy(viewPosition());

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(() => { if (!visible) return; controls.update(); renderer.render(scene, camera); });

  return {
    async show(vehicle, build) {
      const mine = ++request;
      let next;
      if (vehicle.model) {
        try { next = wrapGltf((await loader.loadAsync(root + vehicle.model)).scene); }
        catch (err) { console.warn('Model failed, using built-in car:', err); }
      }
      if (mine !== request) return null;
      next ||= buildCar(vehicle);
      place(next, build());
      return car.supports;
    },
    apply(build) { car?.apply(build); },
    zoom(factor) {
      const v = camera.position.clone().sub(controls.target);
      v.setLength(THREE.MathUtils.clamp(v.length() * factor, controls.minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(v);
    },
    rotate(angle) {
      camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle).add(controls.target);
    },
    resetView
  };
}
