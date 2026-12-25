// Tinh cho dat may vua khit ca clip. fit3(diem [x,y,z,...]) -> [do cao nhin, khoang cach khi dung chinh dien (quay toi +-0,6), khoang cach khi quay het vong]
const TAN = Math.tan(13 * Math.PI / 180), FILL = .91; // may 26 do, con vat chiem toi da 91% o
const need = (P, y, g) => { const c = Math.cos(g), s = Math.sin(g); let d = 0; for (let i = 0; i < P.length; i += 3) { const x = P[i] * c + P[i + 2] * s, z = P[i + 2] * c - P[i] * s, h = P[i + 1] - y; d = Math.max(d, Math.max(Math.abs(x), Math.abs(h - .1 * z)) / TAN / FILL + z + Math.max(0, .1 * h)); } return d; };
export function fit3(P, angs = [-.6, -.3, 0, .3, .6]) {
  let lo = 1e9, hi = -1e9; for (let i = 1; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); }
  const m = (y, l) => Math.max(...l.map((g) => need(P, y, g))); let y = (lo + hi) / 2, d = m(y, angs);
  for (let i = 0; i < 3; i++) { y = Math.max((lo + hi) / 2, lo + d * TAN * .72); d = m(y, angs); } // con thap thi dung gan mep duoi, khong lo lung giua o
  return [y, d, Math.max(d, m(y, [-3, -2.4, -1.8, -1.2, 1.2, 1.8, 2.4, 3]))].map((v) => +v.toFixed(3));
}
