// Walk the line: an isometric factory. Stations are clickable here and in the HTML list.
// The section owns selection state; this scene listens for "station" events and emits "station-pick".
import * as THREE from 'three';
import { COLORS, robotArm, ease, makeRenderer, lights, fit } from './kit';
import type { SceneHandle } from './hero';

interface StationDef { id: string; x: number; z: number; w: number; d: number; kind: 'arm' | 'gantry' | 'rack' | 'booth' | 'scan' | 'pods' | 'dock' }

// Plan layout in meters: spine at the back, Line A in the middle, Line B in front, pods and outbound at the ends.
const LAYOUT: StationDef[] = [
  { id: 'kitting', x: -10, z: -15, w: 34, d: 5, kind: 'rack' },
  { id: 'framing', x: -24, z: -4, w: 9, d: 5, kind: 'gantry' },
  { id: 'mep', x: -12, z: -4, w: 9, d: 5, kind: 'arm' },
  { id: 'board', x: 0, z: -4, w: 9, d: 5, kind: 'gantry' },
  { id: 'finish', x: 12, z: -4, w: 9, d: 5, kind: 'booth' },
  { id: 'facade', x: -6, z: 8, w: 30, d: 5, kind: 'arm' },
  { id: 'qa', x: 24, z: 2, w: 7, d: 17, kind: 'scan' },
  { id: 'pods', x: -34, z: 8, w: 10, d: 9, kind: 'pods' },
  { id: 'outbound', x: 37, z: 2, w: 8, d: 20, kind: 'dock' },
];

const ORTHO_H = 50;

export function mount(host: HTMLElement, section: HTMLElement): SceneHandle {
  const renderer = makeRenderer(host);
  const scene = new THREE.Scene();
  lights(scene);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
  const iso = new THREE.Vector3(1, 1.05, 1).normalize().multiplyScalar(120);

  // Plant floor and grid
  const floor = new THREE.Mesh(new THREE.BoxGeometry(92, 0.2, 44), new THREE.MeshStandardMaterial({ color: 0x0c0f0c, roughness: 1 }));
  floor.position.set(0, -0.1, -1);
  scene.add(floor);
  const grid = new THREE.GridHelper(92, 46, COLORS.rule, 0x151b15);
  grid.position.set(0, 0.01, -1);
  grid.scale.z = 44 / 92;
  scene.add(grid);

  // Conveyors for Line A and Line B
  const convMat = new THREE.MeshStandardMaterial({ color: 0x2b352b, roughness: 0.6, metalness: 0.4 });
  const lineA = new THREE.Mesh(new THREE.BoxGeometry(66, 0.6, 3.2), convMat); lineA.position.set(3, 0.3, -4); scene.add(lineA);
  const lineB = new THREE.Mesh(new THREE.BoxGeometry(56, 0.6, 3.2), convMat); lineB.position.set(8, 0.3, 8); scene.add(lineB);
  const limeMat = new THREE.MeshBasicMaterial({ color: COLORS.lime });
  [[-4 + 1.65, 66, 3], [8 + 1.65, 56, 8]].forEach(([z, len, x]) => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(len, 0.02, 0.06), limeMat); l.position.set(x, 0.62, z); scene.add(l);
  });

  // Stations
  const stationMat = new THREE.MeshStandardMaterial({ color: 0x2a322a, roughness: 0.6, metalness: 0.3 });
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hits: THREE.Mesh[] = [];
  const outlines = new Map<string, THREE.LineSegments>();
  const arms: ReturnType<typeof robotArm>[] = [];
  for (const s of LAYOUT) {
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    if (s.kind === 'gantry') {
      [-1, 1].forEach((side) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 0.4), stationMat); leg.position.set(side * (s.w / 2 - 0.6), 2.1, -s.d / 2 + 0.3); g.add(leg); const leg2 = leg.clone(); leg2.position.z = s.d / 2 - 0.3; g.add(leg2); });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(s.w - 0.8, 0.5, s.d - 0.4), new THREE.MeshStandardMaterial({ color: 0x3a433a, roughness: 0.5, metalness: 0.4, transparent: true, opacity: 0.85 }));
      beam.position.y = 4.3; g.add(beam);
      const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshStandardMaterial({ color: COLORS.lime, emissive: COLORS.lime, emissiveIntensity: 0.3 }));
      head.position.y = 3.4; head.name = 'head'; g.add(head);
    } else if (s.kind === 'arm') {
      const n = s.w > 12 ? 3 : 2;
      for (let i = 0; i < n; i++) { const a = robotArm(); a.group.position.set(-s.w / 2 + (s.w / n) * (i + 0.5), 0, -s.d / 2 - 0.4); a.group.scale.setScalar(1.2); g.add(a.group); arms.push(a); }
    } else if (s.kind === 'rack') {
      for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3 + (i % 3) * 0.6, 2.4), stationMat); r.position.set(-s.w / 2 + 2 + i * 4.3, (3 + (i % 3) * 0.6) / 2, 0); g.add(r); }
    } else if (s.kind === 'booth') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(s.w - 0.6, 3.6, s.d), new THREE.MeshStandardMaterial({ color: 0x9aa097, roughness: 0.3, transparent: true, opacity: 0.28 }));
      b.position.y = 1.8; g.add(b);
    } else if (s.kind === 'scan') {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3, 0.18, 8, 32, Math.PI), new THREE.MeshStandardMaterial({ color: COLORS.lime, emissive: COLORS.lime, emissiveIntensity: 0.4 }));
      arch.position.set(0, 0.2, -6); arch.rotation.y = Math.PI / 2; g.add(arch);
      const arch2 = arch.clone(); arch2.position.z = 6; g.add(arch2);
    } else if (s.kind === 'pods') {
      for (let i = 0; i < 4; i++) { const pod = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.2), new THREE.MeshStandardMaterial({ color: COLORS.paper2, roughness: 0.5 })); pod.position.set(-2.4 + (i % 2) * 4.8, 1.3, -2 + Math.floor(i / 2) * 4); g.add(pod); }
    } else if (s.kind === 'dock') {
      for (let i = 0; i < 3; i++) {
        const truck = new THREE.Group();
        const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 12), stationMat); bed.position.y = 1.2; truck.add(bed);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x3a433a })); cab.position.set(0, 1.6, 7.4); truck.add(cab);
        const load = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 10), new THREE.MeshStandardMaterial({ color: COLORS.paper, roughness: 0.7 })); load.position.y = 3.0; truck.add(load);
        truck.position.set(-2.8 + i * 2.9 + 3, 0, 0);
        truck.rotation.y = Math.PI;
        g.add(truck);
      }
    }
    // pad and outline
    const pad = new THREE.Mesh(new THREE.BoxGeometry(s.w, 0.05, s.d), new THREE.MeshStandardMaterial({ color: 0x111611, roughness: 1 }));
    pad.position.y = 0.03; g.add(pad);
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s.w, 0.1, s.d)), new THREE.LineBasicMaterial({ color: COLORS.mute, transparent: true, opacity: 0.6 }));
    outline.position.y = 0.06; g.add(outline);
    outlines.set(s.id, outline);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(s.w, 6, s.d), hitMat);
    hit.position.y = 3; hit.userData.id = s.id; g.add(hit); hits.push(hit);
    scene.add(g);
  }

  // A panel that travels Line A on a loop, finishing as it goes
  const travel = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 3.0), new THREE.MeshStandardMaterial({ color: 0x5a4a37, roughness: 0.7 }));
  scene.add(travel);
  const travelB = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.25, 3.0), new THREE.MeshStandardMaterial({ color: 0x3a433a, roughness: 0.6 }));
  scene.add(travelB);
  const raw = new THREE.Color(0x5a4a37), done = new THREE.Color(COLORS.paper);

  // Camera target glides between overview and the selected station
  const overview = { x: 3, z: -3, zoom: 1 };
  const goal = { ...overview };
  const cur = { ...overview };
  let selected: string | null = null;

  function select(id: string | null) {
    selected = id;
    outlines.forEach((o, key) => {
      const m = o.material as THREE.LineBasicMaterial;
      m.color.set(key === id ? COLORS.lime : COLORS.mute);
      m.opacity = key === id ? 1 : 0.6;
    });
    const s = LAYOUT.find((x) => x.id === id);
    if (s) { goal.x = s.x; goal.z = s.z; goal.zoom = 2.1; } else Object.assign(goal, overview);
  }
  const onStation = (e: Event) => select((e as CustomEvent<string | null>).detail);
  section.addEventListener('station', onStation);

  // Picking
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(e: PointerEvent) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hits, false)[0];
    return hit ? (hit.object.userData.id as string) : null;
  }
  const onClick = (e: PointerEvent) => {
    const id = pick(e);
    section.dispatchEvent(new CustomEvent('station-pick', { detail: id ?? (selected ? null : null) }));
  };
  const onMove = (e: PointerEvent) => { renderer.domElement.style.cursor = pick(e) ? 'pointer' : 'default'; };
  renderer.domElement.addEventListener('click', onClick as EventListener);
  renderer.domElement.addEventListener('pointermove', onMove);

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' });
  io.observe(section);

  const start = performance.now();
  function frameFn(now: number) {
    if (!visible) return;
    fit(renderer, camera, host, ORTHO_H);
    const t = (now - start) / 1000;
    // traveling panel: Line A from framing to the dock, about 14 s a lap
    const lap = (t % 14) / 14;
    const x = -30 + lap * 70;
    travel.position.set(x, 0.72, -4);
    (travel.material as THREE.MeshStandardMaterial).color.copy(raw).lerp(done, ease(Math.min(1, Math.max(0, (x + 6) / 20))));
    const lapB = ((t + 5) % 16) / 16;
    travelB.position.set(-22 + lapB * 52, 0.75, 8);
    arms.forEach((a, i) => { const ph = t * 1.6 + i * 1.1; a.setPose(Math.sin(ph * 0.7) * 0.8, -0.5 + Math.sin(ph) * 0.25, -1.5 + Math.cos(ph * 1.3) * 0.35); });
    scene.traverse((o) => { if (o.name === 'head') o.position.x = Math.sin(t * 1.4 + o.parent!.position.x) * 2.5; });

    cur.x += (goal.x - cur.x) * 0.08;
    cur.z += (goal.z - cur.z) * 0.08;
    cur.zoom += (goal.zoom - cur.zoom) * 0.08;
    camera.position.set(cur.x + iso.x, iso.y, cur.z + iso.z);
    camera.zoom = cur.zoom;
    camera.updateProjectionMatrix();
    camera.lookAt(cur.x, 0, cur.z);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frameFn);
  const onResize = () => fit(renderer, camera, host, ORTHO_H);
  window.addEventListener('resize', onResize);

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      io.disconnect();
      section.removeEventListener('station', onStation);
      renderer.domElement.removeEventListener('click', onClick as EventListener);
      renderer.domElement.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      renderer.domElement.remove();
    },
    snapshot: () => renderer.domElement.toDataURL('image/webp', 0.86),
  };
}
