// Hero: "Model to machine to home". Scroll scrubs the sequence.
// 0.00 to 0.28  the model draws itself as a wireframe
// 0.28 to 0.50  the first floor of panels is finished flat on tables by robot arms
// 0.50 to 0.96  panels fly into place floor by floor; the counter climbs to the 80% target
import * as THREE from 'three';
import {
  KIT, COLORS, facadeSlots, facadePanelGeometry, glassGeometry, wireframeModel, slabGeometry, robotArm,
  ease, span, makeRenderer, lights, fit,
} from './kit';

export interface SceneHandle { dispose(): void; snapshot(): string }

export function mount(host: HTMLElement, section: HTMLElement): SceneHandle {
  const renderer = makeRenderer(host);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COLORS.stage, 70, 150);
  lights(scene);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 400);

  // Ground and drawing grid
  const grid = new THREE.GridHelper(160, 80, COLORS.rule, 0x141a14);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.7;
  scene.add(grid);

  // The model: wireframe that draws itself
  const wireGeo = wireframeModel();
  const wireCount = wireGeo.getAttribute('position').count;
  const wireMat = new THREE.LineBasicMaterial({ color: COLORS.lime, transparent: true, opacity: 0.9 });
  const wire = new THREE.LineSegments(wireGeo, wireMat);
  scene.add(wire);

  // Slim floor slabs
  const slabs = new THREE.InstancedMesh(slabGeometry(), new THREE.MeshStandardMaterial({ color: 0x2a312a, roughness: 0.9 }), KIT.floors);
  scene.add(slabs);

  // Factory tables in front of the building: 2 rows of 8
  const slots = facadeSlots();
  const perFloor = slots.length / KIT.floors; // 16
  const tablePos: THREE.Vector3[] = [];
  for (let i = 0; i < perFloor; i++) {
    const col = i % 8, row = Math.floor(i / 8);
    tablePos.push(new THREE.Vector3(-15.75 + col * 4.5, 0.95, 17 + row * 4.4));
  }
  const tables = new THREE.InstancedMesh(new THREE.BoxGeometry(4.0, 0.9, 3.4), new THREE.MeshStandardMaterial({ color: 0x1b211b, roughness: 0.7, metalness: 0.3 }), perFloor);
  const m4 = new THREE.Matrix4();
  tablePos.forEach((p, i) => { m4.makeTranslation(p.x, 0.45, p.z); tables.setMatrixAt(i, m4); });
  scene.add(tables);
  const tableEdge = new THREE.Mesh(new THREE.BoxGeometry(36.4, 0.02, 0.04), new THREE.MeshBasicMaterial({ color: COLORS.lime }));
  tableEdge.position.set(0, 0.02, 14.6);
  scene.add(tableEdge);

  // Robot arms between the table rows
  const arms = [0, 1, 2, 3].map((i) => {
    const a = robotArm();
    a.group.position.set(-13.5 + i * 9, 0, 21.2 + (i % 2 ? 0.0 : 0.0));
    scene.add(a.group);
    return a;
  });

  // Panels, glass and lime edge frames as instanced meshes
  const panelGeo = facadePanelGeometry();
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.05 });
  const panels = new THREE.InstancedMesh(panelGeo, panelMat, slots.length);
  panels.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const glass = new THREE.InstancedMesh(glassGeometry(), new THREE.MeshStandardMaterial({ color: COLORS.glass, roughness: 0.15, metalness: 0.6, emissive: 0x0e1a10, side: THREE.DoubleSide }), slots.length);
  glass.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const frameShape = new THREE.Shape();
  const fw = KIT.bay - 0.04, fh = KIT.floor - 0.04, inset = 0.05;
  frameShape.moveTo(-fw / 2, -fh / 2); frameShape.lineTo(fw / 2, -fh / 2); frameShape.lineTo(fw / 2, fh / 2); frameShape.lineTo(-fw / 2, fh / 2); frameShape.closePath();
  const fhole = new THREE.Path();
  fhole.moveTo(-fw / 2 + inset, -fh / 2 + inset); fhole.lineTo(-fw / 2 + inset, fh / 2 - inset); fhole.lineTo(fw / 2 - inset, fh / 2 - inset); fhole.lineTo(fw / 2 - inset, -fh / 2 + inset); fhole.closePath();
  frameShape.holes.push(fhole);
  const frameGeo = new THREE.ShapeGeometry(frameShape);
  frameGeo.translate(0, 0, 0.12);
  const edges = new THREE.InstancedMesh(frameGeo, new THREE.MeshBasicMaterial({ color: COLORS.lime, transparent: true, opacity: 0.85 }), slots.length);
  edges.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(panels, glass, edges);

  const raw = new THREE.Color(0x5a4a37);
  const done = new THREE.Color(COLORS.paper);
  const tmpColor = new THREE.Color();
  const qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const qSlot = slots.map((s) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.rotationY, 0)));
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const zero = new THREE.Vector3(0, 0, 0);
  const one = new THREE.Vector3(1, 1, 1);
  const ctrl = new THREE.Vector3();
  const look = new THREE.Vector3();
  const right = new THREE.Vector3();

  // Floor windows on the scroll timeline
  const floorWindow = (f: number): [number, number] => {
    if (f === 0) return [0.28, 0.52];
    const a = 0.52, b = 0.96, n = KIT.floors - 1;
    const w = (b - a) / n;
    return [a + (f - 1) * w * 0.92, a + f * w + w * 0.35];
  };

  const counter = section.querySelector<HTMLElement>('[data-counter]');
  const phases = Array.from(section.querySelectorAll<HTMLElement>('[data-phase]'));

  let t0 = performance.now();

  function progress() {
    const r = section.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }

  function update(p: number, time: number) {
    // Model
    const draw = 0.14 + 0.86 * span(p, 0, 0.24);
    wire.geometry.setDrawRange(0, Math.max(2, Math.floor((wireCount * draw) / 2) * 2));
    wireMat.opacity = 0.9 - 0.62 * span(p, 0.5, 0.75);

    // Slabs and panels by floor
    for (let f = 0; f < KIT.floors; f++) {
      const [a, b] = floorWindow(f);
      const s = ease(span(p, a, a + 0.03));
      m4.compose(pos.set(0, f * KIT.floor + 0.0, 0), q.identity(), s > 0.001 ? scl.set(1, s, 1) : scl.set(0.0001, 0.0001, 0.0001));
      slabs.setMatrixAt(f, m4);
      for (let k = 0; k < perFloor; k++) {
        const i = f * perFloor + k;
        const slot = slots[i];
        const local = span(p, a, b);
        const stagger = k / perFloor;
        const finishEnd = f === 0 ? 0.62 : 0.32;
        const finish = ease(span(local, 0.04 + stagger * 0.1, finishEnd));
        const fly = ease(span(local, finishEnd + stagger * (1 - finishEnd) * 0.55, finishEnd + (stagger * 0.55 + 0.45) * (1 - finishEnd)));
        const visible = local > 0.001;
        const tp = tablePos[k];
        // flight: quadratic arc from the table to the slot
        ctrl.set((tp.x + slot.position.x) / 2, Math.max(tp.y, slot.position.y) + 9, (tp.z + slot.position.z) / 2);
        const u = fly, iu = 1 - u;
        pos.set(
          iu * iu * tp.x + 2 * iu * u * ctrl.x + u * u * slot.position.x,
          iu * iu * (tp.y + 0.12) + 2 * iu * u * ctrl.y + u * u * slot.position.y,
          iu * iu * tp.z + 2 * iu * u * ctrl.z + u * u * slot.position.z,
        );
        q.copy(qFlat).slerp(qSlot[i], u);
        const appear = ease(span(local, 0, 0.05));
        scl.copy(visible ? one : zero).multiplyScalar(visible ? Math.max(0.001, appear) : 0.001);
        m4.compose(pos, q, scl);
        panels.setMatrixAt(i, m4);
        glass.setMatrixAt(i, m4);
        const edgeScale = finish > 0.98 && u < 0.999 ? 1 : u >= 0.999 ? 0.001 : finish;
        m4.compose(pos, q, scl.multiplyScalar(Math.max(0.001, edgeScale)));
        edges.setMatrixAt(i, m4);
        tmpColor.copy(raw).lerp(done, finish);
        panels.setColorAt(i, tmpColor);
      }
    }
    slabs.instanceMatrix.needsUpdate = true;
    panels.instanceMatrix.needsUpdate = true;
    if (panels.instanceColor) panels.instanceColor.needsUpdate = true;
    glass.instanceMatrix.needsUpdate = true;
    edges.instanceMatrix.needsUpdate = true;

    // Robots work while any floor is being finished
    const working = p > 0.27 && p < 0.97;
    arms.forEach((a, i) => {
      const ph = time * 0.0016 + i * 1.3;
      const amp = working ? 1 : 0.15;
      a.setPose(Math.sin(ph * 0.7) * 0.9 * amp, -0.55 + Math.sin(ph) * 0.25 * amp, -1.55 + Math.cos(ph * 1.2) * 0.35 * amp);
    });

    // Camera keyframes: the model, then down to the tables, then back to see the whole building
    const k1 = ease(span(p, 0.12, 0.36)), k2 = ease(span(p, 0.5, 1));
    const ang = 0.22 + 0.2 * k1 + 0.28 * k2;
    const radius = 60 - 12 * k1 + 46 * k2;
    const camY = 14 + 10 * k1 + 20 * k2;
    look.set(0, 12 - 9 * k1 + 15 * k2, 0 + 15 * k1 - 13 * k2);
    camera.position.set(Math.sin(ang) * radius + look.x, camY, Math.cos(ang) * radius + look.z);
    // push the building toward the right of a wide frame so the headline stays clear
    const aspect = host.clientWidth / Math.max(1, host.clientHeight);
    const shift = aspect > 1.2 ? Math.min(1, (aspect - 1.2) / 0.8) * radius * 0.3 : 0;
    right.set(Math.cos(ang), 0, -Math.sin(ang));
    camera.position.addScaledVector(right, -shift);
    look.addScaledVector(right, -shift);
    camera.lookAt(look);

    // HTML overlay
    const home = span(p, 0.52, 0.96);
    if (counter) counter.textContent = `${Math.round(80 * ease(home))}%`;
    const phaseIdx = p < 0.28 ? 0 : p < 0.52 ? 1 : 2;
    phases.forEach((el, i) => el.toggleAttribute('data-active', i === phaseIdx));
  }

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' });
  io.observe(section);

  function frame(time: number) {
    if (!visible) return;
    fit(renderer, camera, host);
    const p = progress();
    update(p, time - t0);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);
  const onResize = () => fit(renderer, camera, host);
  window.addEventListener('resize', onResize);

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      renderer.domElement.remove();
    },
    snapshot() {
      return renderer.domElement.toDataURL('image/webp', 0.86);
    },
  };
}
