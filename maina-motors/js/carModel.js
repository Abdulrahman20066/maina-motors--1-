/* Built-in stand-in car: generic shapes per body style, not a replica of any real model. */
import * as THREE from 'three';
import { SHAPES, RIMS } from './vehicleData.js';

const WIDTH = 1.86, R = .38;

function extrude(points, depth, bevel, arches = []) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  // walk the underside rear to front, cutting the wheel arches
  const y = points[points.length - 1][1];
  for (const x of arches) {
    const half = Math.sqrt(.47 ** 2 - (R - y) ** 2);
    s.lineTo(x - half, y);
    s.absarc(x, R, .47, Math.PI + Math.asin((R - y) / .47), -Math.asin((R - y) / .47), true);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel * .6, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}

export function buildCar(vehicle) {
  const spec = SHAPES[vehicle.shape] || SHAPES.coupe;
  const group = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ metalness: .65, roughness: .28, clearcoat: 1, clearcoatRoughness: .06 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0d141d', metalness: .9, roughness: .05 });
  const carbon = new THREE.MeshStandardMaterial({ color: '#0c0c0e', metalness: .5, roughness: .45 });
  const tyre = new THREE.MeshStandardMaterial({ color: '#0a0a0a', roughness: .9 });
  const alloy = new THREE.MeshStandardMaterial({ metalness: .95, roughness: .25 });
  const head = new THREE.MeshBasicMaterial({ color: '#e8f3ff' });
  const tail = new THREE.MeshBasicMaterial({ color: '#ff1f2d' });

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = group) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = true; parent.add(m);
    return m;
  };
  const box = (w, h, d, mat, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);

  add(extrude(spec.body, WIDTH, .12, [-spec.axle, spec.axle]), paint);
  add(extrude(spec.glass, 1.5, .08), glass);
  const [, roofA, roofB] = spec.glass;
  box(Math.abs(roofA[0] - roofB[0]) + .08, .05, 1.42, paint, (roofA[0] + roofB[0]) / 2, Math.max(roofA[1], roofB[1]) + .04, 0);

  const nose = Math.max(...spec.body.map(p => p[0])), back = Math.min(...spec.body.map(p => p[0]));
  const noseY = spec.body[1][1], tailY = spec.body[spec.body.length - 3][1];
  for (const z of [-.6, .6]) {
    box(.08, .09, .42, head, nose + .06, noseY - .05, z);
    box(.08, .09, .46, tail, back - .06, tailY + .24, z);
    box(.14, .1, .22, paint, spec.glass[0][0] - .15, spec.glass[0][1] + .1, z * 1.7); // mirrors
  }
  box(.06, .18, .8, carbon, nose + .06, .46, 0); // grille

  const wheels = [];
  for (const x of [-spec.axle, spec.axle]) for (const side of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(x, R, side * (WIDTH / 2 - .1)); group.add(w);
    add(new THREE.TorusGeometry(R - .1, .1, 16, 40), tyre, 0, 0, 0, w).scale.z = 1.4;
    add(new THREE.CylinderGeometry(R - .15, R - .15, .08, 32), carbon, 0, 0, 0, w).rotation.x = Math.PI / 2;
    const rim = new THREE.Group(); rim.position.z = side * .145; w.add(rim);
    wheels.push(rim);
  }

  let rimStyle;
  function setRims(id) {
    if (id === rimStyle) return;
    rimStyle = id;
    const style = RIMS[id] || RIMS.sport;
    alloy.color.set(style.color);
    for (const rim of wheels) {
      rim.traverse(o => o.geometry?.dispose()); rim.clear();
      add(new THREE.TorusGeometry(R - .14, .022, 8, 40), alloy, 0, 0, 0, rim);
      add(new THREE.CylinderGeometry(.07, .07, .06, 20), alloy, 0, 0, 0, rim).rotation.x = Math.PI / 2;
      for (let i = 0; i < style.spokes; i++) {
        const a = i / style.spokes * Math.PI * 2, len = R - .15;
        box(style.w, len, .03, alloy, -Math.sin(a) * len / 2, Math.cos(a) * len / 2, 0, rim).rotation.z = a;
      }
    }
  }

  const kits = { front: new THREE.Group(), rear: new THREE.Group(), skirts: new THREE.Group(), spoiler: new THREE.Group() };
  Object.values(kits).forEach(k => group.add(k));
  box(.42, .06, WIDTH + .06, carbon, nose - .04, .25, 0, kits.front);
  box(.2, .2, WIDTH - .1, paint, nose + .02, .41, 0, kits.front);
  box(.2, .22, WIDTH - .1, paint, back - .02, .44, 0, kits.rear);
  for (const z of [-.45, -.15, .15, .45]) box(.4, .14, .04, carbon, back + .02, .28, z, kits.rear);
  for (const z of [-1, 1]) box(spec.axle * 2 - .95, .12, .12, carbon, 0, .31, z * (WIDTH / 2), kits.skirts);
  const deck = spec.body[spec.body.length - 3];
  for (const z of [-.6, .6]) box(.08, .3, .06, carbon, deck[0] + .22, deck[1] + .13, z, kits.spoiler);
  box(.34, .05, WIDTH - .08, paint, deck[0] + .2, deck[1] + .3, 0, kits.spoiler);

  return {
    group,
    supports: { paint: true, rim: true, kits: Object.keys(kits) },
    apply(b) {
      if (window.gsap) {
        const c = new THREE.Color(b.paint);
        gsap.to(paint.color, { r: c.r, g: c.g, b: c.b, duration: .45, overwrite: true });
      } else paint.color.set(b.paint);
      setRims(b.rim);
      for (const [name, node] of Object.entries(kits)) node.visible = !!b[name];
    }
  };
}
