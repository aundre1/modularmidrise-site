// Wall X ray: one MEP wall panel, five layers. A native range input peels them.
// Layer order (outermost first) matches wallLayers in site.ts: finish, board, insulation, mep, frame.
import * as THREE from 'three';
import { COLORS, ease, makeRenderer, lights, fit } from './kit';
import type { SceneHandle } from './hero';

const PW = 3.6, PH = 3.0, DEPTH = 0.15;

function box(w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.1, transparent: true, ...extra }));
  m.position.set(x, y, z);
  return m;
}
function pipe(len: number, r: number, color: number, x: number, y: number, z: number, horizontal = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.35, transparent: true }));
  m.position.set(x, y, z);
  if (horizontal) m.rotation.z = Math.PI / 2;
  return m;
}

export function mount(host: HTMLElement, section: HTMLElement): SceneHandle {
  const renderer = makeRenderer(host);
  const scene = new THREE.Scene();
  lights(scene);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  // Frame: cold formed steel studs at 600 mm, top and bottom track
  const frame = new THREE.Group();
  for (let i = 0; i <= 6; i++) frame.add(box(0.05, PH - 0.1, DEPTH, COLORS.steel, -PW / 2 + 0.025 + i * ((PW - 0.05) / 6), 0, 0, { metalness: 0.6, roughness: 0.35 }));
  frame.add(box(PW, 0.05, DEPTH, COLORS.steel, 0, PH / 2 - 0.025, 0, { metalness: 0.6, roughness: 0.35 }));
  frame.add(box(PW, 0.05, DEPTH, COLORS.steel, 0, -PH / 2 + 0.025, 0, { metalness: 0.6, roughness: 0.35 }));

  // MEP cartridge: water, waste, sprinkler, conduit, boxes, and the four edge connections
  const mep = new THREE.Group();
  mep.add(pipe(PW - 0.2, 0.022, COLORS.amber, 0, -0.55, 0.01, true)); // hot
  mep.add(pipe(PW - 0.2, 0.022, 0x8fb6c9, 0, -0.68, 0.01, true)); // cold
  mep.add(pipe(PW - 0.2, 0.045, 0x5d625d, 0, -1.15, -0.01, true)); // waste
  mep.add(pipe(PW - 0.2, 0.02, 0xd0473c, 0, 1.2, 0.0, true)); // sprinkler
  mep.add(pipe(1.7, 0.02, 0xd0473c, 0.9, 0.36, 0.0)); // sprinkler drop
  mep.add(pipe(PW - 0.2, 0.012, COLORS.lime, 0, 0.35, 0.03, true)); // conduit
  mep.add(pipe(0.9, 0.012, COLORS.lime, -0.6, -0.1, 0.03)); // drop to outlet
  mep.add(box(0.08, 0.12, 0.05, COLORS.paper, -0.6, -0.55 + 0.0, 0.05)); // device box
  mep.add(box(0.08, 0.12, 0.05, COLORS.paper, 1.1, 0.0, 0.05));
  const connectorMat = { emissive: COLORS.lime, emissiveIntensity: 0.6, color: COLORS.lime };
  [0.35, -0.6, -1.15, 1.2].forEach((y) => {
    mep.add(box(0.08, 0.1, 0.1, COLORS.lime, PW / 2 + 0.04, y, 0, connectorMat));
    mep.add(box(0.08, 0.1, 0.1, COLORS.lime, -PW / 2 - 0.04, y, 0, connectorMat));
  });

  // Insulation: mineral wool batts between studs
  const insulation = new THREE.Group();
  const bay = (PW - 0.05) / 6;
  for (let i = 0; i < 6; i++) insulation.add(box(bay - 0.06, PH - 0.12, DEPTH * 0.7, 0xc7a15f, -PW / 2 + 0.05 + bay * (i + 0.5) - 0.025, 0, -0.02, { roughness: 1 }));

  const board = new THREE.Group();
  board.add(box(PW, PH, 0.016, 0xa7a79e, 0, 0, DEPTH / 2 + 0.008, { roughness: 0.95 }));

  const finish = new THREE.Group();
  finish.add(box(PW, PH, 0.006, COLORS.paper, 0, 0, DEPTH / 2 + 0.02, { roughness: 0.6 }));
  // lime edge line: factory finished
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(PW, PH, 0.006)), new THREE.LineBasicMaterial({ color: COLORS.lime, transparent: true }));
  edge.position.z = DEPTH / 2 + 0.024;
  finish.add(edge);

  const layers = [finish, board, insulation, mep, frame];
  const panel = new THREE.Group();
  layers.forEach((g) => panel.add(g));
  scene.add(panel);

  // Floor line and dimension ticks for the drawing feel
  const floorLine = new THREE.Mesh(new THREE.BoxGeometry(7, 0.004, 0.004), new THREE.MeshBasicMaterial({ color: COLORS.rule }));
  floorLine.position.set(0, -PH / 2 - 0.02, 0);
  scene.add(floorLine);

  const range = section.querySelector<HTMLInputElement>('[data-xray-range]');
  let shown = range ? range.valueAsNumber : 0;
  let pointerX = 0, pointerY = 0;
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    pointerX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointerY = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  host.addEventListener('pointermove', onPointer);

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' });
  io.observe(section);

  let yaw = -0.55, pitch = 0.12;
  function frameFn() {
    if (!visible) return;
    fit(renderer, camera, host);
    const target = range ? range.valueAsNumber : 0;
    shown += (target - shown) * 0.14;
    layers.forEach((g, i) => {
      const peel = ease(Math.min(1, Math.max(0, shown - i)));
      g.position.set(-peel * (4.4 + i * 0.3), peel * 0.1, peel * (0.5 + i * 0.12));
      const opacity = 1 - peel * 0.9;
      g.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m) { m.opacity = opacity; m.depthWrite = opacity > 0.5; }
      });
    });
    yaw += ((-0.55 + pointerX * 0.25) - yaw) * 0.06;
    pitch += ((0.12 - pointerY * 0.12) - pitch) * 0.06;
    const r = 9.6;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * r, Math.sin(pitch) * r + 0.2, Math.cos(yaw) * Math.cos(pitch) * r);
    camera.lookAt(-1.9, 0, 0.3);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frameFn);
  const onResize = () => fit(renderer, camera, host);
  window.addEventListener('resize', onResize);

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      io.disconnect();
      host.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      renderer.domElement.remove();
    },
    snapshot: () => renderer.domElement.toDataURL('image/webp', 0.86),
  };
}
