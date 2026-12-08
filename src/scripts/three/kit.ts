// Parametric kit of parts: the same panel rules the factory would use.
// Bay 3.6 m, floor 3.0 m, 6 x 2 bays, 12 floors. Units are meters.
import * as THREE from 'three';

export const KIT = { bay: 3.6, floor: 3.0, baysX: 6, baysZ: 2, floors: 12 } as const;
export const W = KIT.bay * KIT.baysX; // 21.6
export const D = KIT.bay * KIT.baysZ; // 7.2
export const H = KIT.floor * KIT.floors; // 36

export const COLORS = {
  stage: 0x060706,
  paper: 0xece8de,
  paper2: 0xc9c5bb,
  mute: 0x9aa097,
  rule: 0x263026,
  lime: 0xb4f03c,
  amber: 0xe6b04a,
  timber: 0xb88a5b,
  steel: 0x8c968c,
  glass: 0x1d2a22,
} as const;

/** One facade panel slot on the perimeter: final transform and an id. */
export interface PanelSlot { floor: number; index: number; position: THREE.Vector3; rotationY: number }

/** Perimeter facade slots, floor by floor, in erection order. */
export function facadeSlots(): PanelSlot[] {
  const slots: PanelSlot[] = [];
  const { bay, floor, baysX, baysZ, floors } = KIT;
  for (let f = 0; f < floors; f++) {
    const y = f * floor + floor / 2;
    let i = 0;
    for (let x = 0; x < baysX; x++) slots.push({ floor: f, index: i++, position: new THREE.Vector3(-W / 2 + bay * (x + 0.5), y, D / 2), rotationY: 0 });
    for (let z = 0; z < baysZ; z++) slots.push({ floor: f, index: i++, position: new THREE.Vector3(W / 2, y, D / 2 - bay * (z + 0.5)), rotationY: Math.PI / 2 });
    for (let x = baysX - 1; x >= 0; x--) slots.push({ floor: f, index: i++, position: new THREE.Vector3(-W / 2 + bay * (x + 0.5), y, -D / 2), rotationY: Math.PI });
    for (let z = baysZ - 1; z >= 0; z--) slots.push({ floor: f, index: i++, position: new THREE.Vector3(-W / 2, y, D / 2 - bay * (z + 0.5)), rotationY: -Math.PI / 2 });
  }
  return slots;
}

/** Facade panel: a slab with a recessed window. Built once, shared by instances. */
export function facadePanelGeometry(): THREE.BufferGeometry {
  const w = KIT.bay - 0.04, h = KIT.floor - 0.04, t = 0.22;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2); shape.lineTo(w / 2, -h / 2); shape.lineTo(w / 2, h / 2); shape.lineTo(-w / 2, h / 2); shape.closePath();
  const ww = 1.8, wh = 1.55, wy = 0.15;
  const hole = new THREE.Path();
  hole.moveTo(-ww / 2, wy - wh / 2); hole.lineTo(-ww / 2, wy + wh / 2); hole.lineTo(ww / 2, wy + wh / 2); hole.lineTo(ww / 2, wy - wh / 2); hole.closePath();
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false });
  g.translate(0, 0, -t / 2);
  return g;
}

/** Glass pane that sits in the window recess. */
export function glassGeometry(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1.8, 1.55);
  g.translate(0, 0.15, -0.06);
  return g;
}

/** Edge outline of a panel (for lime "factory finished" lines). */
export function panelEdgeGeometry(): THREE.BufferGeometry {
  const w = KIT.bay - 0.04, h = KIT.floor - 0.04, z = 0.115;
  const ww = 1.8, wh = 1.55, wy = 0.15;
  const p = [
    -w / 2, -h / 2, z, w / 2, -h / 2, z, w / 2, -h / 2, z, w / 2, h / 2, z, w / 2, h / 2, z, -w / 2, h / 2, z, -w / 2, h / 2, z, -w / 2, -h / 2, z,
    -ww / 2, wy - wh / 2, z, ww / 2, wy - wh / 2, z, ww / 2, wy - wh / 2, z, ww / 2, wy + wh / 2, z, ww / 2, wy + wh / 2, z, -ww / 2, wy + wh / 2, z, -ww / 2, wy + wh / 2, z, -ww / 2, wy - wh / 2, z,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return g;
}

/** The building model as line segments, ordered so a draw range reads as "drawing the model". */
export function wireframeModel(): THREE.BufferGeometry {
  const { bay, floor, baysX, baysZ, floors } = KIT;
  const pts: number[] = [];
  const seg = (a: number[], b: number[]) => pts.push(...a, ...b);
  for (let f = 0; f <= floors; f++) {
    const y = f * floor;
    // floor outline and bay grid
    seg([-W / 2, y, -D / 2], [W / 2, y, -D / 2]);
    seg([W / 2, y, -D / 2], [W / 2, y, D / 2]);
    seg([W / 2, y, D / 2], [-W / 2, y, D / 2]);
    seg([-W / 2, y, D / 2], [-W / 2, y, -D / 2]);
    for (let x = 1; x < baysX; x++) seg([-W / 2 + x * bay, y, -D / 2], [-W / 2 + x * bay, y, D / 2]);
    for (let z = 1; z < baysZ; z++) seg([-W / 2, y, -D / 2 + z * bay], [W / 2, y, -D / 2 + z * bay]);
    if (f < floors) {
      // columns for this storey
      for (let x = 0; x <= baysX; x++) for (let z = 0; z <= baysZ; z++) {
        const px = -W / 2 + x * bay, pz = -D / 2 + z * bay;
        seg([px, y, pz], [px, y + floor, pz]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

/** Slim floor slabs, one per level above ground. */
export function slabGeometry(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(W + 0.1, 0.24, D + 0.1);
  return g;
}

/** Stylized two segment robot arm. Never a vendor model. Returns the group and a pose setter. */
export function robotArm(color = COLORS.paper2) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2 });
  const accent = new THREE.MeshStandardMaterial({ color: COLORS.lime, roughness: 0.4, emissive: COLORS.lime, emissiveIntensity: 0.25 });
  const base = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.5, 20), mat);
  plinth.position.y = 0.25;
  base.add(plinth);
  const yaw = new THREE.Group(); yaw.position.y = 0.5; base.add(yaw);
  const shoulder = new THREE.Group(); shoulder.position.y = 0.25; yaw.add(shoulder);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.0, 0.28), mat); upper.position.y = 1.0; shoulder.add(upper);
  const elbow = new THREE.Group(); elbow.position.y = 2.0; shoulder.add(elbow);
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), accent); elbow.add(joint);
  const fore = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.7, 0.22), mat); fore.position.y = 0.85; elbow.add(fore);
  const tool = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), accent); tool.position.y = 1.75; elbow.add(tool);
  const setPose = (a: number, b: number, c: number) => { yaw.rotation.y = a; shoulder.rotation.z = b; elbow.rotation.z = c; };
  setPose(0, -0.6, -1.6);
  return { group: base, setPose };
}

/** Mechanical easing, no bounce. */
export const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** Shared renderer setup. */
export function makeRenderer(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  return renderer;
}

export function lights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xdfe8d8, 0x0a0c0a, 0.9));
  const key = new THREE.DirectionalLight(0xfff3e0, 2.2);
  key.position.set(30, 50, 40);
  scene.add(key);
  const rim = new THREE.DirectionalLight(COLORS.lime, 0.6);
  rim.position.set(-40, 20, -30);
  scene.add(rim);
}

/** Resize a renderer and camera to the host box. Returns true when the size changed. */
export function fit(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera | THREE.OrthographicCamera, host: HTMLElement, orthoHeight?: number) {
  const w = host.clientWidth, h = host.clientHeight;
  const c = renderer.domElement;
  if (c.width === Math.floor(w * renderer.getPixelRatio()) && c.height === Math.floor(h * renderer.getPixelRatio())) return false;
  renderer.setSize(w, h, false);
  if (camera instanceof THREE.PerspectiveCamera) { camera.aspect = w / h; }
  else if (orthoHeight) {
    const a = w / h;
    camera.left = (-orthoHeight * a) / 2; camera.right = (orthoHeight * a) / 2; camera.top = orthoHeight / 2; camera.bottom = -orthoHeight / 2;
  }
  camera.updateProjectionMatrix();
  return true;
}
