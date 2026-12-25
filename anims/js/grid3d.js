// Ca luoi the thanh 3D: 1 WebGL ve lan luot tung con roi chep sang canvas cua the. Chi nap con dang o gan man hinh. Dung chung cho trang nhan vat (v3g.js) va trang Cac Du An
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const KEEP = 60; // so con giu trong bo nho
export function light(r, s) { const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .5; pm.dispose(); const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(2.6, 5, 4); s.add(key); }
// load(id, scene, giu): goi giu(actor) ngay khi tao de loi giua chung van don duoc; tra ve Promise<Actor> da nap model va dang chay clip (khong duoc thi nem loi). dead(): luoi da dong
export function grid3d({ grid, id = (c) => c.dataset.id, has = () => true, load: open, paused = () => false, calm = false, par = 3 }) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 60); light(r, s);
  const all = new Map(), near = new Map(), fails = new Map(); let busy = 0, raf = 0, last = 0, acc = 0, time = 0, size = 0, dead = false, hov = null; // near: ma -> the .card dang o gan man hinh
  const io = new IntersectionObserver((l) => { for (const e of l) { const no = id(e.target); if (e.isIntersecting) { near.set(no, e.target); show(no); } else if (near.get(no) === e.target) { near.delete(no); const b = all.get(no); if (b?.bad && b.n < 3) { fails.set(no, b.n); all.delete(no); } } } pump(); }, { rootMargin: '250px 0px' });
  function show(no) { const c = near.get(no), a = all.get(no), ph = c?.querySelector('.ph'); if (!ph || !has(no)) return; if (a?.ok) { a.used = time; if (a.cv.parentNode !== ph) ph.append(a.cv); ph.classList.add('has3'); ph.classList.remove('wait'); } else if (!a?.bad) ph.classList.add('wait'); }
  function pump() { while (!dead && busy < par) { const no = [...near.keys()].filter((n) => has(n) && !all.has(n)).sort((x, y) => near.get(x).offsetTop - near.get(y).offsetTop || near.get(x).offsetLeft - near.get(y).offsetLeft)[0]; if (no === undefined) return; busy++; load(no).finally(() => { busy--; pump(); }); } }
  async function load(no) {
    const e = { n: (fails.get(no) || 0) + 1, a: null, cv: document.createElement('canvas'), used: time, ang: 0 }; e.g = e.cv.getContext('2d'); all.set(no, e);
    try { const a = e.a = await open(no, s, (a) => { e.a = a; }); if (dead) return a.clear(); a.pivot.visible = false; e.ok = true; draw(e, 0); }
    catch (x) { e.a?.clear(); e.a = null; if (dead) return; console.error('3D', no, x); e.bad = true; near.get(no)?.querySelector('.ph').classList.remove('wait'); return; }
    show(no); trim();
  }
  function trim() { const old = [...all].filter(([n, e]) => e.ok && !near.has(n)).sort((x, y) => x[1].used - y[1].used); while (all.size > KEEP && old.length) { const [n, e] = old.shift(); drop(e); all.delete(n); } }
  function drop(e) { e.cv.parentNode?.classList.remove('has3', 'wait'); e.cv.remove(); e.a?.clear(); }
  function draw(e, dt) {
    const a = e.a; if (!size || !a.pivot) return; a.mix?.update(dt); if (e.cv.width !== size) e.cv.width = e.cv.height = size;
    const to = hov?.e === e ? hov.x * Math.PI : calm ? .3 : Math.sin(time * .8) * .6; e.ang += (to - e.ang) * Math.min(1, dt * 7); a.pivot.rotation.y = e.ang;
    const B = a.box; if (B) { // [do cao nhin, khoang cach, khoang cach khi quay het vong] tinh san cho ca clip (fit.js): nhay, bay, vuon tay khong bi cat
      const to = hov?.e === e && Math.abs(e.ang) > .6 ? B[2] : B[1]; e.y ??= B[0]; e.d ??= to; const q = Math.min(1, dt * 6); e.d += (to - e.d) * q; e.y += (B[0] - e.y) * q; cam.position.set(0, e.y + e.d * .1, e.d); cam.lookAt(0, e.y, 0); }
    else { const y = a.h / 2, d = Math.max(a.h * 1.13, a.w * 1.04) / 2 / Math.tan(cam.fov * Math.PI / 360) * (a.w > a.h * .9 ? 1.12 : 1) + a.w * .2; cam.position.set(0, y + d * .1, d); cam.lookAt(0, y, 0); }
    a.pivot.visible = true; r.render(s, cam); a.pivot.visible = false; e.g.clearRect(0, 0, size, size); e.g.drawImage(r.domElement, 0, 0);
  }
  function fit() { const w = grid.querySelector('.ph')?.clientWidth || 0, n = Math.min(520, Math.round(w * Math.min(devicePixelRatio || 1, 2))); if (n && n !== size) { size = n; r.setPixelRatio(1); r.setSize(n, n, false); } }
  function tick(t) { raf = requestAnimationFrame(tick); const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; if (document.hidden || paused()) return; acc += dt; if (acc < 1 / 32) return; const d = acc; acc = 0; time += d; for (const [no, c] of near) { const e = all.get(no); if (!e?.ok) continue; const b = c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue; e.used = time; draw(e, d); } }
  const move = (ev) => { const c = ev.target.closest?.('.card'), e = c && all.get(id(c)); if (!e?.ok) { hov = null; return; } const b = c.getBoundingClientRect(); hov = { e, x: ((ev.clientX - b.left) / b.width - .5) * 2 }; }, out = () => { hov = null; };
  const ro = new ResizeObserver(fit); ro.observe(grid); grid.addEventListener('pointermove', move); grid.addEventListener('pointerleave', out);
  function sync() { io.disconnect(); near.clear(); hov = null; fit(); grid.querySelectorAll('.card').forEach((c) => io.observe(c)); } // goi lai moi khi luoi ve lai
  function stop() { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); grid.removeEventListener('pointermove', move); grid.removeEventListener('pointerleave', out); for (const e of all.values()) drop(e); all.clear(); grid.querySelectorAll('.ph.wait').forEach((p) => p.classList.remove('wait')); s.environment.dispose(); r.dispose(); r.forceContextLoss(); }
  sync(); raf = requestAnimationFrame(tick); return { sync, stop, all, near };
}
