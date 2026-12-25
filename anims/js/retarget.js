// Dat clip cua rig nay len nhan vat co rig khac. Truc xuong moi con mot khac (vd xuong ban chan lech 50 do so voi Jinu)
// nen khong chep thang goc xoay duoc: tinh do xoay so voi tu the goc cua rig lam anim, roi cong vao tu the goc cua nhan vat.
import * as THREE from 'three';
export const key = (n) => n.replace(/^mixamorig:?/i, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
const rk = (n) => key(n).replace(/^bind/, ''), skip = (k) => /^point/.test(k);
const NEXT = { leftarm: 'leftforearm', leftforearm: 'lefthand', rightarm: 'rightforearm', rightforearm: 'righthand', leftupleg: 'leftleg', leftleg: 'leftfoot', rightupleg: 'rightleg', rightleg: 'rightfoot' };
const CHK = ['spine', 'spine1', 'spine2', 'leftarm', 'leftforearm', 'lefthand', 'leftleg', 'leftfoot', 'lefttoebase', 'rightleg', 'rightfoot', 'righttoebase'], CORE = ['hips', 'spine', 'head', 'leftarm', 'rightarm', ...Object.values(NEXT)];

export function trim(a) { // FBXLoader bo qua khung bat dau cua take: clip xuat tu f11 se dung im 11 khung dau
  let t0 = Infinity; for (const t of a.tracks) if (t.times.length > 1) t0 = Math.min(t0, t.times[0]);
  if (!isFinite(t0) || t0 < 1e-3) return a; const tr = a.tracks.map((t) => { const c = t.clone(); c.times = c.times.map((x) => Math.max(0, x - t0)); return c; });
  return new THREE.AnimationClip(a.name, a.duration - t0, tr);
}

// Tu the goc cua 1 bo xuong, tinh trong khong gian cua root (khong dinh pivot dang xoay). rest: Map o -> [vi tri, xoay, ti le]
export function pose(root, rest) {
  const nodes = [], by = new Map(), at = new Map();
  root.traverse((o) => { const r = rest?.get(o) || [o.position, o.quaternion, o.scale], p = o === root ? null : at.get(o.parent), m = new THREE.Matrix4().compose(...r), q = r[1].clone(); if (p) { m.premultiply(p.m); q.premultiply(p.q); } const n = { o, m, q, l: r[1].clone(), lp: r[0].clone(), p, pos: new THREE.Vector3().setFromMatrixPosition(m), k: null }; at.set(o, n); nodes.push(n); if (o.isBone) { const k = rk(o.name); if (!by.has(k)) { by.set(k, n); n.k = k; } } });
  const ll = ['leftleg', 'leftfoot'].reduce((x, k) => x + (by.get(k)?.lp.length() || 0), 0); const d = (a, b) => by.has(a) && by.has(b) ? by.get(a).pos.distanceTo(by.get(b).pos) : 0; return { root, nodes, by, ll, leg: d('leftupleg', 'leftleg') + d('leftleg', 'leftfoot') };
}
// xuong khong co track: gia tri nam o node trong file (Unity cung doc nhu vay), khong phai tu the goc cua model
export function still(a, sk) { const h = new Set(a.tracks.map((t) => t.name)), r = []; for (const [k, n] of sk.by) if (!skip(k) && !h.has(n.o.name + '.quaternion')) r.push(new THREE.QuaternionKeyframeTrack(n.o.name + '.quaternion', [0], n.l.toArray())); return r; }
// clip co duoc lam tren rig nay khong: vi tri xuong con trong xuong cha khong doi theo dong tac
export function fits(clip, rig) { let w = 0, n = 0; for (const k of CHK) { const a = clip.by.get(k), b = rig.by.get(k); if (!a || !b) continue; n++; w = Math.max(w, a.lp.angleTo(b.lp) * 180 / Math.PI); } return n >= 9 && w < 10; }
export const sameRest = (rig, tgt) => { for (const [k, a] of rig.by) { const b = tgt.by.get(k); if (b && !skip(k) && a.l.angleTo(b.l) > .02) return false; } return true; };

// file clip co the xuat theo m, cm hoac inch: he so doi chieu dai xuong trong file ve don vi cua rig goc
export function unit(sk, rig) { const r = rig.ll / sk.ll; if (!isFinite(r) || r <= 0) return 1; for (const a of [1, 2.54, 1 / 2.54]) { const c = a * 10 ** Math.round(Math.log10(r / a)); if (Math.abs(r / c - 1) < .06) return c; } return 10 ** Math.round(Math.log10(r)); }
// truc cua goc rig (cha cua xuong hong) co cung huong khong; khac thi khong chep thang duoc
export const sameRoot = (sk, rig) => { const a = sk.by.get('hips')?.p, b = rig.by.get('hips')?.p; return !a || !b || a.q.angleTo(b.q) < .02; };

// Chieu cao hong tinh theo rig goc (nhu avatar Jinu trong Unity), u: quy doi don vi khi file clip xuat ti le khac
export function retarget(e, rig, tgt) { // e: { a, g, sk } clip da cat; tra ve track theo uuid, hoac null neu thieu xuong
  const S = e.sk; if (CORE.some((k) => !S.by.has(k) || !rig.by.has(k) || !tgt.by.has(k)) || !rig.leg || !tgt.leg || !S.leg) return null;
  const A = new Map(), dir = (s, k) => s.by.get(NEXT[k]).pos.clone().sub(s.by.get(k).pos).normalize();
  for (const k in NEXT) A.set(k, new THREE.Quaternion().setFromUnitVectors(dir(tgt, k), dir(rig, k))); // T-pose, A-pose khac nhau: keo tay chan ve cung huong
  const al = (k) => A.get(k) || (/^lefthand/.test(k) ? A.get('leftforearm') : /^righthand/.test(k) ? A.get('rightforearm') : null);
  const map = tgt.nodes.map((n) => { const k = n.k, s = k && !skip(k) && S.by.get(k), r = s && rig.by.get(k); if (!r) return null; const c = r.q.clone().invert(); if (al(k)) c.multiply(al(k)); return { s: s.o, c: c.multiply(n.q), v: [] }; }); // W dich = W nguon * (goc nguon^-1 * canh huong * goc dich)
  const N = Math.max(1, Math.round(e.a.duration * 30)), T = new Float32Array(N + 1), mix = new THREE.AnimationMixer(e.g), act = mix.clipAction(e.a); act.setLoop(THREE.LoopOnce); act.clampWhenFinished = true; act.play();
  const hs = S.by.get('hips').o, hr = rig.by.get('hips').pos.clone(), ht = tgt.by.get('hips'), k = tgt.leg / rig.leg, u = rig.leg / rig.ll * S.ll / S.leg * unit(S, rig), inv = ht.p.m.clone().invert(), hv = [], W = new Map(), q = new THREE.Quaternion(), v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    T[i] = i / N * e.a.duration; act.time = Math.min(T[i], e.a.duration); act.paused = false; act.enabled = true; mix.update(0); const w = pose(e.g), at = new Map(w.nodes.map((n) => [n.o, n]));
    tgt.nodes.forEach((n, j) => { const m = map[j], p = n.p && W.get(n.p); let g; if (m) { g = at.get(m.s).q.clone().multiply(m.c).normalize(); if (p) q.copy(p).invert().multiply(g); else q.copy(g); const o = m.v.length, f = o && q.x * m.v[o - 4] + q.y * m.v[o - 3] + q.z * m.v[o - 2] + q.w * m.v[o - 1] < 0 ? -1 : 1; m.v.push(q.x * f, q.y * f, q.z * f, q.w * f); } else { g = n.l.clone(); if (p) g.premultiply(p); } W.set(n, g); });
    v.copy(at.get(hs).pos).multiplyScalar(u).sub(hr).multiplyScalar(k).add(ht.pos).applyMatrix4(inv); hv.push(v.x, v.y, v.z);
  }
  mix.stopAllAction(); mix.uncacheRoot(e.g);
  const tr = [new THREE.VectorKeyframeTrack(ht.o.uuid + '.position', T, hv)]; tgt.nodes.forEach((n, j) => { if (map[j]) tr.push(new THREE.QuaternionKeyframeTrack(n.o.uuid + '.quaternion', T, map[j].v)); }); return tr;
}
