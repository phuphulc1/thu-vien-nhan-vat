// Gom nhieu file thanh 1 .zip ngay tren trinh duyet (khong nen: FBX da nen san ben trong)
const TB = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n; });
const crc = (u) => { let c = -1; for (let i = 0; i < u.length; i++) c = TB[(c ^ u[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
// files: [{ name, url, size }]; on(so byte da tai, so file xong)
export async function zip(files, on, signal) {
  const got = new Array(files.length); let at = 0, bytes = 0, done = 0;
  const one = async (i) => { for (let k = 0; ; k++) { let n = 0; try {
    const r = await fetch(files[i].url, { signal }); if (!r.ok) throw new Error(r.status); const rd = r.body.getReader(), ps = []; for (;;) { const { done: d, value } = await rd.read(); if (d) break; ps.push(value); n += value.length; bytes += value.length; on(bytes, done); }
    const u = new Uint8Array(n); let o = 0; for (const p of ps) { u.set(p, o); o += p.length; } if (files[i].size && n !== files[i].size) throw new Error('thieu byte'); got[i] = { b: new Blob([u]), n, c: crc(u) }; on(bytes, ++done); return;
  } catch (e) { bytes -= n; if (signal.aborted || k >= 2) throw e; await new Promise((r) => setTimeout(r, 600 * (k + 1))); } } };
  await Promise.all(Array.from({ length: 5 }, async () => { while (at < files.length) await one(at++); }));
  return build(files.map((f, i) => ({ name: f.name, ...got[i] })));
}
// files: [{ name, b: Blob, n: so byte, c: crc }]
export function build(files) {
  const te = new TextEncoder(), out = [], dir = [], d = new Date(), tm = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dt = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate(); let off = 0, ds = 0;
  files.forEach((g) => { const nm = te.encode(g.name), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true);
    for (const [v, s] of [[h, 4], [c, 6]]) { v.setUint16(s, 20, true); v.setUint16(s + 2, 0x800, true); v.setUint16(s + 6, tm, true); v.setUint16(s + 8, dt, true); v.setUint32(s + 10, g.c, true); v.setUint32(s + 14, g.n, true); v.setUint32(s + 18, g.n, true); v.setUint16(s + 22, nm.length, true); }
    c.setUint32(42, off, true); out.push(h, nm, g.b); dir.push(c, nm); off += 30 + nm.length + g.n; ds += 46 + nm.length; });
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, ds, true); e.setUint32(16, off, true); return new Blob([...out, ...dir, e], { type: 'application/zip' });
}
// doc 1 zip khong nen: tra ve [{ name, b, n, c }], khong copy du lieu
export async function open(blob) {
  const tail = new DataView(await blob.slice(Math.max(0, blob.size - 65557)).arrayBuffer()); let e = tail.byteLength - 22; while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip hong');
  const n = tail.getUint16(e + 10, true), sz = tail.getUint32(e + 12, true), at = tail.getUint32(e + 16, true), d = new DataView(await blob.slice(at, at + sz).arrayBuffer()), out = []; let p = 0;
  for (let i = 0; i < n; i++) { const f = d.getUint16(p + 8, true), len = d.getUint32(p + 24, true), nl = d.getUint16(p + 28, true), o = d.getUint32(p + 42, true); if (d.getUint16(p + 10, true)) throw new Error('zip co nen'); const h = new DataView(await blob.slice(o, o + 30).arrayBuffer()), s = o + 30 + h.getUint16(26, true) + h.getUint16(28, true); out.push({ name: new TextDecoder(f & 0x800 ? 'utf-8' : 'windows-1252').decode(new Uint8Array(d.buffer, p + 46, nl)), b: blob.slice(s, s + len), n: len, c: d.getUint32(p + 16, true) }); p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true); }
  return out.filter((x) => !x.name.endsWith('/'));
}
