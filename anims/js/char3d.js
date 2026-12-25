// Nap nhan vat vao Viewer: dung chung cho trang chinh (v3d.js) va trang demo. Du lieu: c3d/data.json do mkchar3d.py tao
const B = new URL('../../', import.meta.url).href, no3 = (n) => String(n).padStart(3, '0'), JINU = B + 'anims/rig/jinu.json';
// FBX nam trong pack/NNN.zip (khong nen): chi tai dung doan byte cua no. f.u: file rieng trong c3d/NNN/
const part = async (no, f) => { const r = f.u ? await fetch(`${B}c3d/${no3(no)}/${encodeURIComponent(f.u)}`) : await fetch(`${B}pack/${no3(no)}.zip`, { headers: { range: `bytes=${f.o}-${f.o + f.z - 1}` } }); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(); return f.u || r.status === 206 ? b : b.slice(f.o, f.o + f.z); };
export const src = (no, k, f) => {
  const d = `${B}c3d/${no3(no)}/`, L = Object.keys(k.t);
  return { key: no + '/' + f.n, get: () => part(no, f), fb: d + k.d,
    mat: (n) => { const w = n.toLowerCase().replace(/\.\d{3}$/, ''), h = L.find((x) => x.length > 2 && (w.includes(x) || x.includes(w))); return h && d + k.t[h]; },
    tex: (u) => { let n = u.split(/[\\/]/).pop().toLowerCase().replace(/\.\w+$/, ''); try { n = decodeURIComponent(n); } catch {} return d + (k.t[n] || k.t[n.replace(/\.\d{3}$/, '')] || k.d); } };
};
const far = (v) => { v.pivot.updateMatrixWorld(true); for (const b of v.bones.values()) { const e = b.matrixWorld.elements; if (Math.hypot(e[12], e[13], e[14]) > 6) return true; } return false; }; // clip xuat khac don vi voi model: bay ra xa
export const models = (k) => k.f.filter((f) => !f.a), owns = (k) => k.f.filter((f) => f.a);
export const clipName = (s) => s.replace(/^@(Loop|Once)?[ _]*/i, '').replace(/_/g, ' ');
// id: 'o0','o1'... la clip rieng cua con do; con lai la duong dan clip Basic
export async function playClip(v, no, k, id, basic) {
  if (!/^o\d+$/.test(id)) return v.clip(`${B}anims/${id}`, { cross: true, loop: !!basic.find((b) => b.p === id)?.l, rig: JINU });
  const f = owns(k)[+id.slice(1)], loop = !/@once/i.test(f.n), r = await v.clip(src(no, k, f), { loop });
  return !r.error && !r.stale && far(v) ? v.clip(src(no, k, f), { cross: true, loop, rig: JINU }) : r;
}
const low = (s) => s.toLowerCase();
export function idleOf(k, f) { const o = owns(k), one = models(k).length < 2, i = o.findIndex((x) => /idle/i.test(x.n) && (one || low(x.n).includes(low(f.n)))); return i < 0 ? null : 'o' + i; } // dung yen cua chinh con do, khong co thi null
