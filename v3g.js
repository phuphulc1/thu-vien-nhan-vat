// Ca luoi nhan vat thanh 3D: 1 WebGL ve lan luot tung con roi chep sang canvas cua the. Chi nap con dang o gan man hinh
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Actor } from './anims/js/viewer.js';
import { src, models, playClip, idleOf } from './anims/js/char3d.js';
const J = (f) => fetch(f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
const [K, AN] = await Promise.all([J('c3d/data.json'), J('anims/data.json')]), basic = AN.groups.find((g) => g.n === 'Basic').c.map((i) => AN.clips[i]);
const KEEP = 60, PAR = 3, TEX = 512; // so con giu trong bo nho, so con nap cung luc, co texture (the nho nen khong can to)
function shrink(a) { const seen = new Set(); a.model.traverse((o) => { for (const m of [o.material].flat()) { const t = m?.map, i = t?.image; if (!i || seen.has(t)) continue; seen.add(t); const w = i.naturalWidth || i.width, h = i.naturalHeight || i.height, k = TEX / Math.max(w, h); if (!(k < 1)) continue; const c = document.createElement('canvas'); c.width = Math.max(1, w * k); c.height = Math.max(1, h * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; } }); }
export function create({ grid, paused, calm }) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }), s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r), cam = new THREE.PerspectiveCamera(26, 1, .1, 60);
  s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .5; pm.dispose(); const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(2.6, 5, 4); s.add(key);
  const all = new Map(), near = new Map(); let busy = 0, raf = 0, last = 0, acc = 0, time = 0, size = 0, dead = false, hov = null; // near: so -> the .card dang o gan man hinh
  const io = new IntersectionObserver((l) => { for (const e of l) { const no = +e.target.dataset.no; if (e.isIntersecting) { near.set(no, e.target); show(no); } else if (near.get(no) === e.target) near.delete(no); } pump(); }, { rootMargin: '250px 0px' });
  function show(no) { const c = near.get(no), a = all.get(no), ph = c?.querySelector('.ph'); if (!ph || !K[no]) return; if (a?.ok) { a.used = time; if (a.cv.parentNode !== ph) ph.append(a.cv); ph.classList.add('has3'); ph.classList.remove('wait'); } else if (!a?.bad) ph.classList.add('wait'); }
  function pump() { while (!dead && busy < PAR) { const no = [...near.keys()].filter((n) => K[n] && !all.has(n)).sort((x, y) => near.get(x).offsetTop - near.get(y).offsetTop || near.get(x).offsetLeft - near.get(y).offsetLeft)[0]; if (no === undefined) return; busy++; load(no).finally(() => { busy--; pump(); }); } }
  async function load(no) {
    const a = new Actor(s), e = { a, cv: document.createElement('canvas'), used: time, ang: 0 }, k = K[no], f = models(k)[0], q = src(no, k, f); e.g = e.cv.getContext('2d'); all.set(no, e);
    try { if (!await a.load(q, { tex: q.fb })) throw new Error('khong nap duoc'); if (dead) return a.clear(); a.pivot.visible = false; shrink(a); const id = idleOf(k, f); let c = id && await playClip(a, no, k, id, basic); if (!dead && (!c || c.error)) c = await playClip(a, no, k, basic[0].p, basic); if (dead) return a.clear(); if (c.error) a.bind(); a.pivot.visible = false; e.ok = true; draw(e, 0); }
    catch (x) { console.error('3D', no, x); if (!dead) { e.bad = true; near.get(no)?.querySelector('.ph').classList.remove('wait'); } return; }
    show(no); trim();
  }
  function trim() { const old = [...all].filter(([n, e]) => e.ok && !near.has(n)).sort((x, y) => x[1].used - y[1].used); while (all.size > KEEP && old.length) { const [n, e] = old.shift(); drop(e); all.delete(n); } }
  function drop(e) { e.cv.parentNode?.classList.remove('has3', 'wait'); e.cv.remove(); e.a.clear(); }
  function draw(e, dt) {
    const a = e.a; if (!size || !a.pivot) return; a.mix?.update(dt); if (e.cv.width !== size) e.cv.width = e.cv.height = size;
    const to = hov?.e === e ? hov.x * Math.PI : calm ? .3 : Math.sin(time * .8) * .6; e.ang += (to - e.ang) * Math.min(1, dt * 7); a.pivot.rotation.y = e.ang;
    const y = a.h / 2, d = Math.max(a.h * 1.13, a.w * 1.04) / 2 / Math.tan(cam.fov * Math.PI / 360) * (a.w > a.h * .9 ? 1.12 : 1) + a.w * .2; cam.position.set(0, y + d * .1, d); cam.lookAt(0, y, 0);
    a.pivot.visible = true; r.render(s, cam); a.pivot.visible = false; e.g.clearRect(0, 0, size, size); e.g.drawImage(r.domElement, 0, 0);
  }
  function fit() { const w = grid.querySelector('.ph')?.clientWidth || 0, n = Math.min(520, Math.round(w * Math.min(devicePixelRatio || 1, 2))); if (n && n !== size) { size = n; r.setPixelRatio(1); r.setSize(n, n, false); } }
  function tick(t) { raf = requestAnimationFrame(tick); const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; if (document.hidden || paused()) return; acc += dt; if (acc < 1 / 32) return; const d = acc; acc = 0; time += d; for (const [no, c] of near) { const e = all.get(no); if (!e?.ok) continue; const b = c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue; e.used = time; draw(e, d); } }
  const move = (ev) => { const c = ev.target.closest?.('.card'), e = c && all.get(+c.dataset.no); if (!e?.ok) { hov = null; return; } const b = c.getBoundingClientRect(); hov = { e, x: ((ev.clientX - b.left) / b.width - .5) * 2 }; }, out = () => { hov = null; };
  const ro = new ResizeObserver(fit); ro.observe(grid); grid.addEventListener('pointermove', move); grid.addEventListener('pointerleave', out);
  function sync() { io.disconnect(); near.clear(); hov = null; fit(); grid.querySelectorAll('.card').forEach((c) => io.observe(c)); } // goi lai moi khi luoi ve lai
  function stop() { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); grid.removeEventListener('pointermove', move); grid.removeEventListener('pointerleave', out); for (const e of all.values()) drop(e); all.clear(); grid.querySelectorAll('.ph.wait').forEach((p) => p.classList.remove('wait')); s.environment.dispose(); r.dispose(); r.forceContextLoss(); }
  sync(); raf = requestAnimationFrame(tick); return { sync, stop, all, near };
}
