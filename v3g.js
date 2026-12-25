// Ca luoi nhan vat cua trang chinh thanh 3D (nut "Xem tat ca 3D")
import { Actor } from './anims/js/viewer.js';
import { grid3d } from './anims/js/grid3d.js';
import { src, models, playClip, idleOf } from './anims/js/char3d.js';
const J = (f) => fetch(f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
const [K, AN] = await Promise.all([J('c3d/data.json'), J('anims/data.json')]), basic = AN.groups.find((g) => g.n === 'Basic').c.map((i) => AN.clips[i]), TEX = 512; // the nho nen texture khong can to
function shrink(a) { const seen = new Set(); a.model.traverse((o) => { for (const m of [o.material].flat()) { const t = m?.map, i = t?.image; if (!i || seen.has(t)) continue; seen.add(t); const w = i.naturalWidth || i.width, h = i.naturalHeight || i.height, k = TEX / Math.max(w, h); if (!(k < 1)) continue; const c = document.createElement('canvas'); c.width = Math.max(1, w * k); c.height = Math.max(1, h * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; } }); }
export const create = ({ grid, paused, calm }) => grid3d({ grid, paused, calm, id: (c) => +c.dataset.no, has: (n) => !!K[n], async load(no, s, giu) {
  const a = new Actor(s); giu(a); const k = K[no], f = models(k)[0], q = src(no, k, f); if (!await a.load(q, { tex: q.fb })) throw new Error('khong nap duoc'); a.pivot.visible = false; shrink(a);
  const id = idleOf(k, f); let c = id && await playClip(a, no, k, id, basic); if (!c || c.error) c = await playClip(a, no, k, basic[0].p, basic); if (c.error) a.bind(); return a; } });
