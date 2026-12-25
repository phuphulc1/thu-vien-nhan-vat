import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap, el, $ } from './ui.js';
import { key, trim, pose, fits, sameRest, sameRoot, unit, still, retarget } from './retarget.js';

const clipCache = new Map(), clipWait = new Map(), rigCache = new Map();
const fileUrl = (f) => /^https?:/.test(f) ? encodeURI(f).replace(/#/g, '%23') : f.split('/').map(encodeURIComponent).join('/');

const PX = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
// file: duong dan, hoac { key, get(): ArrayBuffer, tex(ten anh): url, fb: url du phong }
function loadFbx(file, tex) { if (file.group) return file.group(); // du lieu da nen san (pack3d.js)
  // tex: anh mau cua nhan vat; khong co thi chi lay xuong
  if (file.get) return file.get().then((b) => new Promise((ok, no) => { let g; const man = new THREE.LoadingManager(() => g && ok(g)); man.setURLModifier((u) => /^(blob|data):/.test(u) ? u : tex && file.tex?.(u) || PX); man.itemStart('fbx'); try { g = new FBXLoader(man).parse(b, ''); } catch (e) { return no(e); } man.itemEnd('fbx'); }));
  const own = fileUrl(file), man = new THREE.LoadingManager();
  man.setURLModifier((u) => u === own ? u : tex || PX);
  return new Promise((ok, no) => { let g; const done = () => g && ok(g); man.onLoad = done; const L = new FBXLoader(man); L.load(own, (r) => { g = r; }, undefined, no); });
}

// nhieu nhan vat cung can 1 clip: dung chung 1 lan tai (FileLoader gop yeu cau trung url nen tai song song se treo)
export function loadClip(file, ck, take) {
  if (!clipWait.has(ck)) clipWait.set(ck, (async () => { const g = await loadFbx(file); const takes = (g.animations || []).filter((x) => x.duration > 0), src = takes[take] || guess(g, takes) || [...takes].sort((x, y) => y.tracks.length - x.tracks.length || y.duration - x.duration)[0], a = src && trim(src); g.updateMatrixWorld(true); let hip = 0; const names = new Set(); g.traverse((o) => { if (o.isBone) { names.add(o.name); if (!hip && /hips|pelvis/i.test(o.name)) hip = Math.abs(o.position.length()); } }); g.traverse((o) => { o.geometry?.dispose(); }); const e = { a, hip, names, g, sk: pose(g), takes: takes.map((x) => [x.name.replace(/^.*\|/, ''), x.duration]), ti: takes.indexOf(src) }; if (a) e.st = still(a, e.sk); clipCache.set(ck, e); if (clipCache.size > 60) clipCache.delete(clipCache.keys().next().value); return e; })().finally(() => clipWait.delete(ck))); return clipWait.get(ck);
}
// Mot nhan vat trong canh s: nap model, dat vua khung, chay clip. Khong co khung nhin (trang chinh ve nhieu con tren 1 WebGL)
export class Actor {
  constructor(s) { this.s = s; this.speed = 1; this.playing = true; this.loop = true; this.seq = 0; }
  busy() {}
  shown() {}
  clear() { this.stop(); if (this.skel) { this.s.remove(this.skel); this.skel.dispose(); this.skel = null; } if (this.pivot) { this.s.remove(this.pivot); this.pivot.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) { if (!m?.map?.userData.keep) m?.map?.dispose(); m?.dispose(); } }); } this.pivot = this.model = null; }
  stop() { this.mix?.stopAllAction(); if (this.mix && this.model) this.mix.uncacheRoot(this.model); this.mix = this.action = null; this.dur = 0; }
  async load(file, { keepCam = false, tex } = {}) {
    const n = ++this.seq; this.busy('Đang tải nhân vật'); let g;
    try { g = await loadFbx(file, tex); } catch (e) { console.error(e); if (n === this.seq) { this.clear(); this.busy('Không tải được nhân vật, thử lại sau'); } return false; }
    if (n !== this.seq || this.dead) return false; this.clear(); this.file = file.key || file;
    const conv = new Map(); let fb;
    const std = (m) => { if (conv.has(m)) return conv.get(m); const has = m.map?.image, cut = has && (m.transparent || m.alphaMap || m.opacity < 1); const q = new THREE.MeshStandardMaterial({ name: m.name, color: has ? 0xffffff : m.color, map: has ? m.map : null, roughness: .82, metalness: 0, side: THREE.DoubleSide, alphaTest: cut ? .4 : 0, vertexColors: !has && m.vertexColors }); if (q.map) { q.map.colorSpace = THREE.SRGBColorSpace; q.map.anisotropy = 4; } else (fb ??= []).push(q); conv.set(m, q); return q; };
    g.traverse((o) => { if (o.isLight || o.isCamera || o.isLine) o.visible = false; if (!o.isMesh) return; if (/HumanoidRootPart|(Outer|Inner)Cage/i.test(o.name)) o.visible = false; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.material = Array.isArray(o.material) ? o.material.map(std) : std(o.material); });
    if (fb) { const all = fb.length === conv.size, got = new Map(), one = (u) => { if (!got.has(u)) got.set(u, new THREE.TextureLoader().loadAsync(u).then((t) => { t.colorSpace = THREE.SRGBColorSpace; return t; }).catch(() => null)); return got.get(u); }; // vat lieu khong co anh trong file: file.mat chon anh theo ten vat lieu, khong co thi giu mau tron. Lop vien (outline) an di; da khong co mau trong FBX thi dung mau da sang
      for (const m of fb) { if (file.mat && /outline/i.test(m.name)) { m.visible = false; continue; } if (file.mat && !all && /^skin/i.test(m.name)) { m.color.set(0xf3d3c0); m.vertexColors = false; m.needsUpdate = true; continue; } const u = file.mat ? file.mat(m.name) || (all ? file.fb : null) : tex, t = u && await one(u); if (!t) continue; m.map = t; m.color.set(0xffffff); m.vertexColors = false; m.needsUpdate = true; } }
    if (n !== this.seq || this.dead) return false;
    this.hasMesh = false; g.traverse((o) => { if (o.isMesh) this.hasMesh = true; }); this.model = g; this.place(); this.busy(null);
    this.shown(keepCam); return true;
  }
  async put(get, { keepCam = false, key: k = '' } = {}) { // get(): Promise<Group> da san vat lieu
    const n = ++this.seq; this.busy('Đang tải model'); let g; try { g = await get(); } catch (e) { console.error(e); if (n === this.seq) { this.clear(); this.busy('Không tải được model, thử lại sau'); } return false; }
    if (n !== this.seq || this.dead) return false; this.clear(); this.file = k; this.hasMesh = true; this.model = g; this.place(); this.busy(null); this.shown(keepCam); return true;
  }
  place() {
    const g = this.model, p = this.pivot = new THREE.Group(); p.add(g); g.updateMatrixWorld(true); const b = new THREE.Box3();
    g.traverse((o) => { if (o.isMesh && o.visible) { if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingBox(); b.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } else b.expandByObject(o); } }); if (b.isEmpty()) b.setFromObject(g);
    if (b.isEmpty()) b.set(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1));
    const z = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = 2 / Math.max(z.y, z.x * .72, z.z * .6, 1e-6); g.position.sub(new THREE.Vector3(c.x, b.min.y, c.z)); p.scale.setScalar(k); this.h = z.y * k; this.w = Math.max(z.x, z.z * .8) * k; this.k = k; this.s.add(p);
    this.bones = new Map(); g.traverse((o) => { if (o.isBone && !this.bones.has(key(o.name))) this.bones.set(key(o.name), o); }); // FBXLoader long xuong trung ten: phai lay cai ngoai cung
    this.skeleton(this.showSkel); this.wire(this.showWire);
    this.rest = new Map(); g.traverse((o) => this.rest.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone()]));
  }
  skeleton(on) { this.showSkel = !!on; if (this.skel) { this.s.remove(this.skel); this.skel.dispose(); this.skel = null; } if (on && this.model) { this.skel = new THREE.SkeletonHelper(this.model); this.skel.material.depthTest = false; this.s.add(this.skel); } }
  wire(on) { this.showWire = !!on; this.model?.traverse((o) => { for (const m of [o.material].flat()) if (m?.isMeshStandardMaterial) m.wireframe = !!on; }); }
  async clip(file, { cross = false, loop = true, rig = null, take = -1 } = {}) { // cross: clip cua rig nguoi chung, dat len nhan vat khac
    const n = ++this.cseq || (this.cseq = 1); const ck = (file.key || file) + '#' + take; let e = clipCache.get(ck);
    if (!e) { this.busy('Đang tải clip'); try { e = await loadClip(file, ck, take); } catch (x) { console.error(x); this.busy(null); return { error: 'Không tải được clip, kiểm tra mạng rồi thử lại' }; } }
    const R = cross && rig ? await loadRig(rig) : null;
    if (n !== this.cseq || this.dead) return { stale: true }; this.busy(null); if (!e.a) return { error: 'File này không có chuyển động' }; if (!this.model) return { error: 'Chưa có model' };
    let tr = [], miss = 0; const hit = new Set();
    const G = cross ? pose(this.model, this.rest) : null, F = R && fits(e.sk, R), sl = F ? R.ll / unit(e.sk, R) : e.sk.ll, hk = G?.ll && sl ? G.ll / sl : 0; // hk: ti le chan, chieu cao hong trong file clip la cua pose luc xuat nen khong dung lam moc duoc
    if (R && F && !(sameRest(R, G) && sameRoot(e.sk, R))) tr = retarget(e, R, G) || [];
    if (!tr.length) for (const t of cross ? e.a.tracks.concat(e.st) : e.a.tracks) { const i = t.name.lastIndexOf('.'), nm = t.name.slice(0, i), pr = t.name.slice(i + 1), bone = this.bones.get(key(nm)) || cross && this.bones.get('bind' + key(nm)) || null; let o = bone;
      if (!o) { if (cross || e.names.has(nm)) { miss++; continue; } o = this.model.getObjectByName(nm); if (!o) { miss++; continue; } if (o.isMesh === false && !o.isGroup && !o.isObject3D) continue; }
      if (bone) hit.add(key(nm).replace(/^bind/, '')); if (cross && pr === 'scale') continue; if (cross && pr === 'position') { if (!/hips|pelvis/i.test(nm)) continue; const h = this.rest.get(o)?.[0].length() || 0, r = hk || (e.hip && h ? h / e.hip : 1); if (Math.abs(r - 1) > .01) { const c = t.clone(); c.values = c.values.map((v) => v * r); c.name = o.uuid + '.' + pr; tr.push(c); continue; } }
      const c = t.clone(); c.name = o.uuid + '.' + pr; tr.push(c); }
    if (tr.length < 3 || (cross && miss > tr.length * 2 && !['hips', 'spine', 'head', 'leftarm', 'rightarm', 'leftupleg', 'rightupleg', 'leftleg', 'rightleg'].every((k) => hit.has(k)))) return { error: 'Clip này dùng bộ xương khác model đang chọn' };
    return this.run(tr, e.a.name, loop, e);
  }
  run(tr, name, loop = true, e = {}) { // tr: track theo uuid cua xuong trong model nay
    this.stop(); for (const [o, [p, q, s]] of this.rest) if (o !== this.model) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); }
    const c = new THREE.AnimationClip(name, -1, tr); this.mix = new THREE.AnimationMixer(this.model); this.action = this.mix.clipAction(c); this.loop = loop; this.action.setLoop(THREE.LoopRepeat); this.action.play(); this.dur = c.duration; this.playing = true; this.mix.update(0); this.keys = keyMap(c); this.onclip?.(); return { dur: c.duration, takes: e.takes, ti: e.ti };
  }
  bind() { this.cseq = (this.cseq || 0) + 1; this.stop(); if (this.model) for (const [o, [p, q, s]] of this.rest) if (o !== this.model) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); } this.keys = []; this.onclip?.(); } // ve dang goc
  seek(t) { if (!this.action) return; this.action.time = Math.max(0, Math.min(this.dur - 1e-4, t)); this.mix.update(0); }
  toggle() { if (!this.action) return; if (!this.playing && !this.loop && this.action.time >= this.dur - 2e-3) this.action.time = 0; this.playing = !this.playing; this.onstate?.(); }
}
export class Viewer extends Actor {
  constructor(host) {
    super(new THREE.Scene()); this.host = host; this.el = el('<div class="gl"></div>'); host.append(this.el);
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; this.el.append(r.domElement);
    const s = this.s, pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .5; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(30, 1, .05, 80); this.cam.position.set(1.5, 1.7, 6.2);
    const k = new THREE.DirectionalLight(0xffffff, 1.55); k.position.set(2.6, 5, 4); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 14 }); k.shadow.normalBias = .03; k.shadow.radius = 4; s.add(k);
    const rim = new THREE.DirectionalLight(0xff6672, 1.5); rim.position.set(-4, 3, -4); s.add(rim);
    const f = this.floor = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.ShadowMaterial({ opacity: .42 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
    this.rings = new THREE.Group(); s.add(this.rings);
    const ring = (R, c, o, seg = 128, dash = 0) => { const p = []; for (let i = 0; i < seg; i++) { if (dash && i % dash >= dash - 1) continue; for (const j of [i, i + 1]) { const a = j / seg * Math.PI * 2; p.push(Math.cos(a) * R, .002, Math.sin(a) * R); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o })); this.rings.add(l); return l; };
    this.r1 = ring(1.25, 0xff4655, .95, 120, 5); ring(1.32, 0xece8e1, .25); this.r2 = ring(1.6, 0xece8e1, .4, 72, 2); ring(2.3, 0xece8e1, .12);
    const c = this.c = new OrbitControls(this.cam, r.domElement); c.enableDamping = true; c.target.set(0, 1, 0); c.minDistance = 1.2; c.maxDistance = 14; c.maxPolarAngle = Math.PI * .54; c.autoRotateSpeed = 1.6;
    this.t = new THREE.Timer();
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.el); this.size();
    this.tick = () => { this.raf = requestAnimationFrame(this.tick); if (document.hidden) return; this.t.update(); const dt = Math.min(.05, this.t.getDelta()); if (this.mix && this.playing) { const d = dt * this.speed; if (!this.loop && this.action.time + d >= this.dur - 1e-3) { this.seek(this.dur); this.playing = false; this.onstate?.(); } else this.mix.update(d); } this.r1.rotation.y += dt * .25; this.r2.rotation.y -= dt * .12; this.c.update(); r.render(s, this.cam); this.onframe?.(this.action ? this.action.time : 0, this.dur || 0); }; this.tick();
  }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.setViewOffset(w, h, 0, Math.round(h * .045), w, h); }
  busy(t) { $('.ld', this.el)?.remove(); if (t) this.el.append(el(`<div class="ld">${t}${/^Đang/.test(t) ? '<i></i>' : ''}</div>`)); }
  view(inst) { const y = Math.max(.45, this.h / 2), d = inst ? 1.1 : .6; gsap.to(this.c.target, { x: 0, y, z: 0, duration: d, ease: 'power3.out' }); gsap.to(this.cam.position, { x: 1.7, y: y + .75, z: 5.6, duration: d, ease: 'power3.out' }); }
  shown(keepCam) { if (!keepCam) this.view(true); gsap.fromTo(this.pivot.rotation, { y: -1.1 }, { y: 0, duration: .9, ease: 'power3.out' }); gsap.fromTo(this.rings.scale, { x: .5, z: .5 }, { x: 1, z: 1, duration: .8, ease: 'expo.out' }); }
  dispose() { this.dead = true; this.seq++; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.clear(); this.c.dispose(); this.s.environment?.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.el.remove(); }
}
// file nhieu doan: tu the xuong luu trong file la cua doan dang mo luc xuat, tim doan nao co khung hinh trung tu the do
function guess(g, takes) {
  if (takes.length < 2) return null; const rest = new Map(); g.traverse((o) => { if (o.isBone && !rest.has(o.name)) rest.set(o.name, o.quaternion.clone()); }); const r = [], q = new THREE.Quaternion();
  for (const a of takes) { const tr = a.tracks.filter((t) => t.name.endsWith('.quaternion') && !/point|_end/i.test(t.name) && rest.has(t.name.slice(0, -11))).map((t) => [rest.get(t.name.slice(0, -11)), t.createInterpolant(new Float32Array(4))]); if (tr.length < 8) continue; const N = Math.min(400, Math.ceil(a.duration * 30)); let m = 1e9; for (let i = 0; i <= N; i++) { let e = 0; for (const [b, it] of tr) { e += b.angleTo(q.fromArray(it.evaluate(i / N * a.duration))); if (e / tr.length > m) break; } m = Math.min(m, e / tr.length); } r.push([m, a]); }
  const nm = (x) => x[1].name.replace(/^.*\|/, ''), chung = (x) => /^@|^BaseLayer/i.test(nm(x)), so = (x) => +(nm(x).match(/\.(\d+)$/)?.[1] || 0), l = r.filter((x) => x[0] < .052); // duoi 3 do; doan ten chung co o moi file nen xep sau, con lai lay doan lam sau cung
  l.sort((a, b) => chung(a) - chung(b) || Math.round(a[0] * 190) - Math.round(b[0] * 190) || so(b) - so(a)); return l[0]?.[1] || null;
}
const build = (j) => { const o = j.b ? new THREE.Bone() : new THREE.Group(); o.name = j.n; o.position.fromArray(j.p); o.quaternion.fromArray(j.q); o.scale.fromArray(j.s); for (const c of j.c || []) o.add(build(c)); return o; };
async function loadRig(file) { // tu the goc cua rig lam anim (Jinu, Baby...)
  if (!rigCache.has(file)) rigCache.set(file, fetch(file).then((r) => r.json()).then((j) => pose(build(j))).catch((e) => { console.error(e); return null; })); return rigCache.get(file);
}
function keyMap(c) { // do dong nhieu it cua tung khung -> ve len timeline
  const N = 160, a = new Float32Array(N); for (const t of c.tracks) { if (!t.name.endsWith('quaternion')) continue; const it = t.createInterpolant(new Float32Array(4)); let p = null; for (let i = 0; i <= N; i++) { const v = Array.from(it.evaluate(i / N * c.duration)); if (p) { const d = Math.min(1, Math.abs(v[0] * p[0] + v[1] * p[1] + v[2] * p[2] + v[3] * p[3])); a[i - 1] += Math.acos(d); } p = v; } } const m = Math.max(...a, 1e-6); return a.map((v) => v / m);
}
