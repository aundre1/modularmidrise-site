// Modular Midrise kit of parts: interactive 3D model.
// Build: node node_modules/esbuild/bin/esbuild src/kit/kit.js --bundle --minify --format=iife --outfile=public/v3/kit.min.js
// API (used by public/v3/site.js and public/v4/story.js):
//   window.MMKit.mountKit(host, {explode, onHover, onSelect}) -> {hoverType(k), select(k), setExplode(v), parts}
// Component index k: 0 structure, 1 facade, 2 MEP walls, 3 floors, 4 wet rooms.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function mountKit(host, opts = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = host.clientWidth < 520;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);

  scene.add(new THREE.HemisphereLight(0xe8f3e4, 0x0b1a10, 0.55));
  const sun = new THREE.DirectionalLight(0xfff4e2, 2.4);
  sun.position.set(16, 28, 20);
  sun.castShadow = !small;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x7dff8a, 0.55);
  rim.position.set(-22, 12, -16);
  scene.add(rim);

  // Materials, grouped by component so highlight and fade act on the whole system.
  const M = (o) => new THREE.MeshStandardMaterial({ transparent: true, ...o });
  const mats = [
    [M({ color: 0x5d6873, roughness: 0.38, metalness: 0.85 }), M({ color: 0x3a434c, roughness: 0.45, metalness: 0.8 })],
    [M({ color: 0xe7ebee, roughness: 0.82, metalness: 0.02 }), M({ color: 0x474f56, roughness: 0.5, metalness: 0.4 }),
     M({ color: 0x23292e, roughness: 0.35, metalness: 0.7 }),
     M({ color: 0x14202a, roughness: 0.04, metalness: 0.95, envMapIntensity: 1.6 }),
     M({ color: 0x3a2a14, roughness: 0.1, metalness: 0.3, emissive: 0xffc77a, emissiveIntensity: 0.9 }),
     M({ color: 0x9fd8b0, roughness: 0.05, metalness: 0.1, opacity: 0.35 })],
    [M({ color: 0xece4d4, roughness: 0.9, metalness: 0 }), M({ color: 0xc27a45, roughness: 0.35, metalness: 0.9 }),
     M({ color: 0x2f74c9, roughness: 0.5, metalness: 0.1 }), M({ color: 0xc93a2f, roughness: 0.5, metalness: 0.1 }),
     M({ color: 0x9aa3ab, roughness: 0.4, metalness: 0.7 })],
    [M({ color: 0xa9aeb0, roughness: 0.92, metalness: 0 }), M({ color: 0xb98a5e, roughness: 0.6, metalness: 0 }),
     M({ color: 0x102a46, roughness: 0.18, metalness: 0.6, envMapIntensity: 1.3 }), M({ color: 0x8b949b, roughness: 0.4, metalness: 0.75 })],
    [M({ color: 0xf7f9fc, roughness: 0.25, metalness: 0 }), M({ color: 0xd8dde2, roughness: 0.6, metalness: 0 }),
     M({ color: 0xbfc7cc, roughness: 0.15, metalness: 0.9 })]
  ];
  const baseOpacity = mats.map((list) => list.map((m) => m.opacity));
  const HL = 0x39ff14;

  const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const mesh = (geoms, mat, shadow = true) => {
    const norm = (x) => { const n = x.index ? x.toNonIndexed() : x; for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(a)) n.deleteAttribute(a); return n; };
    const g = Array.isArray(geoms) ? (geoms.length === 1 ? geoms[0] : mergeGeometries(geoms.map(norm))) : geoms;
    if (!g) throw new Error('kit: geometry merge failed');
    const m = new THREE.Mesh(g, mat);
    m.castShadow = shadow; m.receiveShadow = true;
    return m;
  };

  const root = new THREE.Group();
  scene.add(root);
  const parts = [];
  function part(k, x, y, z, floor, out) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData = { k, base: new THREE.Vector3(x, y, z), floor, out: out || new THREE.Vector3(), lift: 0 };
    root.add(g); parts.push(g);
    return g;
  }

  // Grid: 4 bays by 2 bays, six floors plus roof (same proportions as before).
  const BX = 4, BZ = 2, BAY = 3.2, FH = 1.5, SLAB = 0.16, FLOORS = 6;
  const W = BX * BAY, D = BZ * BAY, CLEAR = FH - SLAB;
  let seed = 7; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // Facade panel, built facing +z in local space, width along x.
  function facadePanel(width, height, k, opts2) {
    const g = new THREE.Group();
    const t = 0.12, winW = Math.min(1.9, width * 0.6), winH = height * 0.6, sill = height * 0.2;
    const pier = (width - winW) / 2, head = height - sill - winH;
    const y0 = -height / 2;
    const clad = [
      box(width, sill, t, 0, y0 + sill / 2, 0),
      box(width, head, t, 0, y0 + sill + winH + head / 2, 0),
      box(pier, winH, t, -width / 2 + pier / 2, y0 + sill + winH / 2, 0),
      box(pier, winH, t, width / 2 - pier / 2, y0 + sill + winH / 2, 0),
      // reveal joints: thin proud battens at panel edges
      box(0.03, height, 0.02, -width / 2 + 0.015, 0, t / 2 + 0.01),
      box(0.03, height, 0.02, width / 2 - 0.015, 0, t / 2 + 0.01)
    ];
    g.add(mesh(clad, opts2.corner ? mats[1][1] : mats[1][0]));
    const fy = y0 + sill + winH / 2, fz = -0.01, ft = 0.05;
    const frame = [
      box(winW, ft, 0.08, 0, y0 + sill + ft / 2, fz), box(winW, ft, 0.08, 0, y0 + sill + winH - ft / 2, fz),
      box(ft, winH, 0.08, -winW / 2 + ft / 2, fy, fz), box(ft, winH, 0.08, winW / 2 - ft / 2, fy, fz),
      box(0.04, winH, 0.06, winW * 0.18, fy, fz),
      box(winW + 0.12, 0.04, 0.16, 0, y0 + sill - 0.01, t / 2) // sill flashing
    ];
    g.add(mesh(frame, mats[1][2]));
    const lit = rand() < 0.22;
    g.add(mesh(box(winW - ft * 2, winH - ft * 2, 0.02, 0, fy, -0.03), lit ? mats[1][4] : mats[1][3], false));
    if (opts2.balcony) {
      const bd = 0.75, by = y0 - 0.02;
      g.add(mesh([box(width * 0.82, 0.07, bd, 0, by, t / 2 + bd / 2), box(width * 0.82, 0.03, 0.03, 0, by + 0.5, t / 2 + bd)], mats[1][2]));
      g.add(mesh([box(width * 0.82, 0.46, 0.015, 0, by + 0.27, t / 2 + bd - 0.01), box(0.015, 0.46, bd, -width * 0.41, by + 0.27, t / 2 + bd / 2), box(0.015, 0.46, bd, width * 0.41, by + 0.27, t / 2 + bd / 2)], mats[1][5], false));
    }
    return g;
  }

  for (let f = 0; f <= FLOORS; f++) {
    const y = f * FH;
    // Floor cassette (k3): concrete or CLT body, finished floor on top, steel edge trim.
    const slab = part(3, 0, y, 0, f, new THREE.Vector3(0, 1, 0));
    slab.add(mesh(box(W + 0.1, SLAB * 0.75, D + 0.1, 0, -SLAB * 0.125, 0), mats[3][0]));
    if (f < FLOORS) slab.add(mesh(box(W - 0.1, SLAB * 0.25, D - 0.1, 0, SLAB * 0.375, 0), mats[3][1]));
    slab.add(mesh([box(W + 0.14, SLAB * 0.8, 0.03, 0, -SLAB * 0.1, D / 2 + 0.065), box(W + 0.14, SLAB * 0.8, 0.03, 0, -SLAB * 0.1, -D / 2 - 0.065),
      box(0.03, SLAB * 0.8, D + 0.14, W / 2 + 0.065, -SLAB * 0.1, 0), box(0.03, SLAB * 0.8, D + 0.14, -W / 2 - 0.065, -SLAB * 0.1, 0)], mats[3][3]));
    if (f === FLOORS) {
      // Roof: parapet and a rooftop solar array, part of the roof cassette.
      slab.add(mesh([box(W + 0.14, 0.32, 0.08, 0, 0.22, D / 2 + 0.03), box(W + 0.14, 0.32, 0.08, 0, 0.22, -D / 2 - 0.03),
        box(0.08, 0.32, D + 0.14, W / 2 + 0.03, 0.22, 0), box(0.08, 0.32, D + 0.14, -W / 2 - 0.03, 0.22, 0)], mats[3][0]));
      const pv = [], racks = [];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
        const px = -W / 2 + 1 + i * ((W - 2) / 6), pz = -D / 2 + 1.1 + j * 1.6;
        const p = new THREE.BoxGeometry(1.5, 0.04, 1.05).rotateX(-0.32).translate(px, 0.42, pz);
        pv.push(p); racks.push(box(0.05, 0.3, 0.05, px - 0.6, 0.22, pz + 0.3), box(0.05, 0.3, 0.05, px + 0.6, 0.22, pz + 0.3));
      }
      slab.add(mesh(pv, mats[3][2])); slab.add(mesh(racks, mats[3][3]));
      break;
    }
    const mid = y + SLAB / 2 + CLEAR / 2;

    // Structure (k0): steel H columns and perimeter beams for this storey.
    const st = part(0, 0, mid, 0, f, new THREE.Vector3());
    const cols = [], beams = [];
    for (let i = 0; i <= BX; i++) for (let j = 0; j <= BZ; j++) {
      const cx = -W / 2 + i * BAY, cz = -D / 2 + j * BAY, h = CLEAR;
      cols.push(box(0.16, h, 0.025, cx, 0, cz - 0.07), box(0.16, h, 0.025, cx, 0, cz + 0.07), box(0.025, h, 0.14, cx, 0, cz));
    }
    for (const z of [-D / 2, 0, D / 2]) beams.push(box(W, 0.14, 0.1, 0, CLEAR / 2 - 0.07, z));
    for (let i = 0; i <= BX; i++) beams.push(box(0.1, 0.14, D, -W / 2 + i * BAY, CLEAR / 2 - 0.07, 0));
    st.add(mesh(cols, mats[0][0])); st.add(mesh(beams, mats[0][1]));

    // Facade (k1): panels on all four faces, balconies on the front middle bays.
    const ph = CLEAR - 0.06, pw = BAY - 0.08;
    for (let i = 0; i < BX; i++) for (const s of [-1, 1]) {
      const p = part(1, -W / 2 + (i + 0.5) * BAY, mid, s * (D / 2 + 0.09), f, new THREE.Vector3(0, 0, s));
      p.rotation.y = s > 0 ? 0 : Math.PI;
      p.add(facadePanel(pw, ph, 1, { corner: i === 0 || i === BX - 1, balcony: s > 0 && (i === 1 || i === 2) && f > 0 }));
    }
    for (let j = 0; j < BZ; j++) for (const s of [-1, 1]) {
      const p = part(1, s * (W / 2 + 0.09), mid, -D / 2 + (j + 0.5) * BAY, f, new THREE.Vector3(s, 0, 0));
      p.rotation.y = s * Math.PI / 2;
      p.add(facadePanel(pw, ph, 1, { corner: true }));
    }

    // MEP walls (k2): finished partitions with plumbing and power runs exposed on one face.
    const wallH = CLEAR - 0.1;
    function mepWall(len, along) {
      const w = new THREE.Group();
      w.add(mesh(box(len, wallH, 0.1), mats[2][0]));
      const n = Math.max(2, Math.round(len / 1.2)), pipes = { cu: [], blue: [], red: [], cond: [] };
      for (let q = 0; q < n; q++) {
        const px = -len / 2 + (q + 0.5) * (len / n);
        pipes.cu.push(new THREE.CylinderGeometry(0.03, 0.03, wallH * 0.9, 10).translate(px - 0.12, 0, 0.09));
        pipes.blue.push(new THREE.CylinderGeometry(0.022, 0.022, wallH * 0.9, 10).translate(px, 0, 0.09));
        pipes.red.push(new THREE.CylinderGeometry(0.022, 0.022, wallH * 0.9, 10).translate(px + 0.08, 0, 0.09));
        pipes.cond.push(box(0.09, 0.12, 0.05, px + 0.25, -0.05, 0.075));
      }
      pipes.cond.push(new THREE.CylinderGeometry(0.018, 0.018, len * 0.94, 8).rotateZ(Math.PI / 2).translate(0, wallH * 0.36, 0.08));
      w.add(mesh(pipes.cu, mats[2][1], false)); w.add(mesh(pipes.blue, mats[2][2], false));
      w.add(mesh(pipes.red, mats[2][3], false)); w.add(mesh(pipes.cond, mats[2][4], false));
      if (along === 'z') w.rotation.y = Math.PI / 2;
      return w;
    }
    for (let i = 1; i < BX; i++) {
      const p = part(2, -W / 2 + i * BAY, mid - 0.02, (i % 2 ? -1 : 1) * D * 0.17, f, new THREE.Vector3(0, 1, 0));
      p.add(mepWall(D * 0.62, 'z'));
    }
    const corr = part(2, 0, mid - 0.02, 0, f, new THREE.Vector3(0, 1, 0));
    corr.add(mepWall(W * 0.8, 'x'));

    // Wet rooms (k4): bathroom assemblies with tub, vanity and fixtures.
    for (const a of [0, 2]) {
      const px = -W / 2 + (a + 1) * BAY - BAY * 0.3 * (a ? -1 : 1), pz = D * 0.26 * (a ? 1 : -1);
      const pod = part(4, px, mid - 0.04, pz, f, new THREE.Vector3(0, 1, 0));
      const s = BAY * 0.42, h = CLEAR - 0.2, y0 = -h / 2;
      pod.add(mesh([box(s, 0.06, s, 0, y0 + 0.03, 0), box(s, h, 0.05, 0, 0, -s / 2), box(0.05, h, s, -s / 2, 0, 0), box(0.05, h * 0.45, s, s / 2, y0 + h * 0.225, 0)], mats[4][1]));
      const tub = new RoundedBoxGeometry(s * 0.9, 0.34, s * 0.42, 3, 0.06).translate(0, y0 + 0.23, -s / 2 + s * 0.24);
      const van = box(s * 0.36, 0.3, s * 0.2, s * 0.22, y0 + 0.42, s * 0.36);
      const wc = new RoundedBoxGeometry(0.2, 0.26, 0.28, 2, 0.06).translate(-s * 0.3, y0 + 0.19, s * 0.32);
      pod.add(mesh([tub, van, wc], mats[4][0]));
      pod.add(mesh([box(s * 0.3, 0.24, 0.01, s * 0.22, y0 + 0.82, s / 2 - 0.01), new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8).translate(s * 0.22, y0 + 0.62, s * 0.44)], mats[4][2], false));
    }
  }
  root.position.y = -(FLOORS * FH) / 2;

  // Ground: soft contact shadow and a faint site grid.
  const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = root.position.y - SLAB / 2 - 0.02; ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(40, 40, 0x39ff14, 0x39ff14);
  grid.material.transparent = true; grid.material.opacity = 0.06; grid.position.y = ground.position.y + 0.005;
  scene.add(grid);

  // State and interaction (same behaviour as before).
  let explode = opts.explode ?? 0.55, selected = -1, hovered = null, hoverK = -1;
  let theta = 0.7, phi = 0.42, auto = !reduce, dragging = false, lx = 0, ly = 0, moved = 0;

  function place() {
    for (const p of parts) {
      const u = p.userData, lvl = Math.max(0, u.floor - 2);
      const y = u.base.y + explode * lvl * 1.15;
      const outD = explode * (u.k === 1 ? 1.5 + lvl * 0.25 : 0);
      p.position.set(u.base.x + u.out.x * (outD + u.lift), y + (u.k !== 1 ? u.out.y * u.lift * 0.9 : 0), u.base.z + u.out.z * (outD + u.lift));
    }
  }
  function paint() {
    mats.forEach((list, k) => {
      const on = selected === k, hov = (hovered && hovered.userData.k === k) || hoverK === k;
      list.forEach((m, i) => {
        if (!(k === 1 && i === 4)) { m.emissive.setHex(on || hov ? HL : 0x000000); m.emissiveIntensity = on ? 0.18 : hov ? 0.12 : 0; }
        m.opacity = selected < 0 || on ? baseOpacity[k][i] : 0.1;
        m.depthWrite = (selected < 0 || on) && baseOpacity[k][i] >= 1;
      });
    });
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const pool = parts.filter((p) => selected < 0 || p.userData.k === selected);
    const hit = ray.intersectObjects(pool, true)[0];
    if (!hit) return null;
    let o = hit.object; while (o && !parts.includes(o)) o = o.parent;
    return o;
  }
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; auto = false; el.style.cursor = 'grabbing'; });
  addEventListener('pointerup', () => { dragging = false; el.style.cursor = 'grab'; });
  el.addEventListener('pointermove', (e) => {
    if (dragging) {
      const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy);
      theta -= dx * 0.008; phi = Math.min(1.1, Math.max(0.08, phi + dy * 0.005)); lx = e.clientX; ly = e.clientY; return;
    }
    const p = pick(e);
    if (p !== hovered) { hovered = p; paint(); if (p && opts.onHover) opts.onHover(p.userData.k); }
  });
  el.addEventListener('pointerleave', () => { hovered = null; paint(); });
  el.addEventListener('click', (e) => {
    if (moved > 6) return;
    const p = pick(e), k = p ? p.userData.k : -1;
    api.select(k === selected ? -1 : k);
    if (opts.onSelect) opts.onSelect(selected);
  });

  let visible = true, running = false;
  const start = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }).observe(host);
  const R = 40;
  function loop() {
    if (!visible) { running = false; return; }
    if (auto) theta += 0.0022;
    for (const p of parts) { const tgt = p === hovered ? 0.55 : 0; p.userData.lift += (tgt - p.userData.lift) * 0.18; }
    place();
    const lookY = explode * 1.7, dist = R * Math.max(1, 1.25 / camera.aspect);
    camera.position.set(Math.sin(theta) * Math.cos(phi) * dist, Math.sin(phi) * dist + lookY, Math.cos(theta) * Math.cos(phi) * dist);
    camera.lookAt(0, lookY, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  const api = {
    hoverType(k) { hoverK = k; paint(); },
    select(k) { selected = k; paint(); },
    setExplode(v) { explode = v; },
    parts: parts.length
  };
  paint(); start();
  return api;
}

window.MMKit = { mountKit };
