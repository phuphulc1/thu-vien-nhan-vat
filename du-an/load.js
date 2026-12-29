// Nap pet / nhan vat / clip nguoi tu file .bin da nen (mkduan.mjs tao)
import * as THREE from 'three';
import { unpack } from '../anims/js/pack3d.js';
import { Actor } from '../anims/js/viewer.js';
import { fit3 } from '../anims/js/fit.js';
const B = new URL('./', import.meta.url).href, bin = (f) => fetch(B + f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status + ' ' + f); return r.arrayBuffer(); }), tx = new Map();
const tex = (id) => { if (!tx.has(id)) tx.set(id, new THREE.TextureLoader().loadAsync(`${B}tx/${id}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.keep = true; return t; }).catch((e) => { tx.delete(id); throw e; })); return tx.get(id); };
export { Actor };
export const avt = (p, u) => `av/${p.i}/${u.i}${u.s ? '.shot' : ''}.webp`;
export async function pet(a, p, u, o = {}) { let c; const ok = await a.put(async () => { const r = await unpack(await bin(`p/${p.i}/${u.i}.bin`), tex); c = r.clips; return r.root; }, { ...o, key: p.i + '/' + u.i }); if (ok) a.clips = c; return ok; }
const NO = [/idle/i, /stand|hover/i, /waddle/i, /walk|crawl/i, /flop|float|glide/i, /fly|swim|move|gallop|hop/i, /run/i];
// clip cung ten; con nao khong co thi dung yen (Idle), khong co nua thi clip dau
const CUNG = [['run', 'move', 'fly', 'walk'], ['shoot', 'attack']]; // con khong co dong tac dang chon thi chay dong tac cung loai (xe: Move, may bay: Fly...)
export const find = (u, n) => { const L = (x) => x.toLowerCase(), w = n && L(n); let i = w ? u.c.findIndex((c) => L(c[0]) === w) : -1; if (i < 0 && w) i = u.c.findIndex((c) => L(c[0]).startsWith(w)); if (i < 0 && w) for (const x of CUNG.find((l) => l.includes(w)) || []) if (i < 0) i = u.c.findIndex((c) => L(c[0]) === x); if (i < 0) for (const r of NO) if (i < 0) i = u.c.findIndex((c) => r.test(c[0])); if (i < 0) i = u.c.findIndex((c) => c[1]); return i < 0 && u.c.length ? 0 : i; };
export function run(a, i) { a.cseq = (a.cseq || 0) + 1; const c = a.clips?.[i]; a.box = c?.b; if (!c) { a.bind(); return false; } a.run(c.tracks, c.n, !!c.l); return true; }
export const human = (a, ch, o = {}) => a.put(async () => (await unpack(await bin(`ch/${ch}.bin`), tex)).root, { ...o, key: 'ch' + ch });
// khung bao clip nguoi do theo xuong (khong co san trong file), chua cho dau va tay
function reach(a) { const e = new THREE.Vector3(), P = [], y = a.pivot.rotation.y; a.pivot.rotation.y = 0; for (let i = 0; i < 8; i++) { a.seek(a.dur * i / 8); a.pivot.updateMatrixWorld(true); for (const [n, o] of a.bones) { e.setFromMatrixPosition(o.matrixWorld).sub(a.pivot.position); const r = n === 'head' ? .3 : .1; P.push(e.x - r, e.y, e.z, e.x + r, e.y, e.z, e.x, e.y + (n === 'head' ? .5 : r), e.z, e.x, Math.max(0, e.y - r), e.z + r); } } a.seek(0); a.pivot.rotation.y = y; return fit3(P); }
export const act = async (a, q) => { const r = await a.clip({ key: 'q/' + q.i, group: async () => { const r = await unpack(await bin(`q/${q.i}.bin`), tex, { byName: true }), c = r.clips[0]; r.root.animations = [new THREE.AnimationClip(c.n, -1, c.tracks)]; return r.root; } }, { cross: true, loop: !!q.l, rig: `${B}../anims/rig/${q.b ? 'baby' : 'jinu'}.json` }); if (!r.error && !r.stale) a.box = reach(a); return r; };
