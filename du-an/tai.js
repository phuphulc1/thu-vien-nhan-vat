// Tai ca du an thanh 1 file ZIP ngay tren trinh duyet. File goc nam o kho rieng du-an-files (cung ten mien github.io), tao bang mkfiles.py
const BASE = '../../du-an-files/';
const te = new TextEncoder();
// l: [duong dan, md5, da nen deflate?, byte goc, byte luu, crc32]
function build(root, l, got) {
  const out = [], dir = [], d = new Date(), tm = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dt = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate(); let off = 0, ds = 0;
  for (const [f, h, m, n, z, c] of l) {
    const nm = te.encode(root + '/' + f), a = new DataView(new ArrayBuffer(30)), b = new DataView(new ArrayBuffer(46));
    a.setUint32(0, 0x04034b50, true); b.setUint32(0, 0x02014b50, true); b.setUint16(4, 20, true);
    for (const [v, s] of [[a, 4], [b, 6]]) { v.setUint16(s, 20, true); v.setUint16(s + 2, 0x800, true); v.setUint16(s + 4, m ? 8 : 0, true); v.setUint16(s + 6, tm, true); v.setUint16(s + 8, dt, true); v.setUint32(s + 10, c, true); v.setUint32(s + 14, z, true); v.setUint32(s + 18, n, true); v.setUint16(s + 22, nm.length, true); }
    b.setUint32(42, off, true); out.push(a, nm, got.get(h)); dir.push(b, nm); off += 30 + nm.length + z; ds += 46 + nm.length;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, l.length, true); e.setUint16(10, l.length, true); e.setUint32(12, ds, true); e.setUint32(16, off, true);
  return new Blob([...out, ...dir, e], { type: 'application/zip' });
}
// ban ke cua 1 du an: f = moi file, u = tung con { k: ten thu muc, a: avatar, f: [[stt, ten]] }, q = clip nguoi
const memo = new Map();
export async function info(p) { if (!memo.has(p.i)) { const r = await fetch(`${BASE}m/${p.i}.json`, { cache: 'no-cache' }); if (!r.ok) throw new Error('m ' + r.status); memo.set(p.i, await r.json()); } return memo.get(p.i); }
const url = (h) => `${BASE}f/${h.slice(0, 2)}/${h}`;
// 1 file, tra ve dung noi dung goc
export async function file([f, h, m], type = 'application/octet-stream') { const r = await fetch(url(h)); if (!r.ok) throw new Error('f ' + r.status); return new Blob([await (m ? new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))) : r).arrayBuffer()], { type }); }
// l: [[dong trong f, duong dan trong ZIP]]; on(byte da tai, tong byte); file trung noi dung chi tai 1 lan
export async function pack(root, l, on, signal) {
  l = l.map(([r, n]) => [n, ...r.slice(1)]); const q = [...new Map(l.map((x) => [x[1], x[4]]))], tot = q.reduce((s, x) => s + x[1], 0), got = new Map(), stop = new AbortController(), sg = AbortSignal.any([signal, stop.signal]); let at = 0, n = 0; on(0, tot);
  const one = async ([h, z]) => { for (let k = 0; ; k++) { let my = 0; try {
    const r = await fetch(url(h), { signal: sg }); if (!r.ok) throw new Error('f ' + r.status); const rd = r.body.getReader(), ps = [];
    for (;;) { const { done, value } = await rd.read(); if (done) break; ps.push(value); my += value.length; n += value.length; on(n, tot); }
    if (my !== z) throw new Error('thieu byte ' + h); got.set(h, new Blob(ps)); return;
  } catch (e) { n -= my; if (sg.aborted || k >= 3) throw e; await new Promise((s) => setTimeout(s, 800 * 2 ** k)); } } };
  try { await Promise.all(Array.from({ length: 8 }, async () => { while (at < q.length) await one(q[at++]); })); } catch (e) { stop.abort(); throw e; }
  return build(root, l, got);
}
