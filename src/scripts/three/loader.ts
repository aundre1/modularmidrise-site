// Live 3D gating (D19). Desktop with a fine pointer, width 900+, WebGL2, no save data and no reduced motion:
// load after first paint when the stage nears the viewport. Everyone else keeps the poster and may press "Play live 3D".
import type { SceneHandle } from './hero';

type Mount = (host: HTMLElement, section: HTMLElement) => SceneHandle;
const scenes: Record<string, () => Promise<{ mount: Mount }>> = {
  hero: () => import('./hero'),
  xray: () => import('./xray'),
  line: () => import('./line'),
};

const handles: Record<string, SceneHandle> = {};

function webgl2() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

function capable() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return matchMedia('(pointer: fine)').matches && window.innerWidth >= 900 && !nav.connection?.saveData
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

async function start(stage: HTMLElement) {
  if (stage.dataset.state === 'loading' || stage.dataset.state === 'live') return;
  const name = stage.dataset.stage || '';
  const load = scenes[name];
  if (!load) return;
  stage.dataset.state = 'loading';
  const section = (stage.closest('[data-scene-root]') as HTMLElement | null) ?? stage;
  try {
    const mod = await load();
    handles[name] = mod.mount(stage, section);
    stage.dataset.state = 'live';
    stage.classList.add('is-live');
    section.classList.add('is-live');
  } catch (err) {
    stage.dataset.state = 'failed';
    console.warn('3D scene could not start; the still image stays.', err);
  }
}

const idle = (fn: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300));

function init() {
  const stages = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]'));
  if (!stages.length) return;
  const gl = webgl2();
  const auto = gl && capable();
  for (const stage of stages) {
    const play = stage.querySelector<HTMLButtonElement>('[data-play]');
    if (!gl) continue;
    if (play) {
      play.hidden = auto;
      play.addEventListener('click', () => { play.hidden = true; start(stage); });
    }
    if (auto) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); idle(() => start(stage)); }
      }, { rootMargin: '300px' });
      io.observe(stage);
    }
  }
  if (new URLSearchParams(location.search).has('poster')) {
    (window as unknown as { __mmSnapshot: (n: string) => string | null }).__mmSnapshot = (n) => handles[n]?.snapshot() ?? null;
  }
}

if (document.readyState === 'complete') init();
else window.addEventListener('load', init, { once: true });
