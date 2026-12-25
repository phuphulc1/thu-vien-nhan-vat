// San khau giua man hinh, lay tu app Phu Ngo Studio: anh nhan vat, chu nen chay, vong dat, doi sang 3D
import { gsap, el, esc, ic, $, $$, calm } from '../anims/js/ui.js';
const RING = `<svg viewBox="0 0 840 200"><g fill="none"><ellipse cx="420" cy="100" rx="400" ry="86" stroke="rgba(236,232,225,.16)"/><ellipse class="s1" cx="420" cy="100" rx="350" ry="73" stroke="rgba(236,232,225,.5)" stroke-dasharray="2 14" stroke-width="7"/><ellipse class="s2" cx="420" cy="100" rx="290" ry="59" stroke="#ff4655" stroke-width="3" stroke-dasharray="150 26 40 26"/><ellipse cx="420" cy="100" rx="225" ry="44" stroke="rgba(236,232,225,.3)"/></g><ellipse cx="420" cy="100" rx="225" ry="44" fill="rgba(8,13,19,.4)"/></svg>`;
const pre = new Set(); export const preload = (f) => { if (f && !pre.has(f)) { pre.add(f); new Image().src = f; } };
const tones = new Map(); async function toneOf(f) { // mau nen theo anh
  if (tones.has(f)) return tones.get(f); const im = new Image(); im.src = f; try { await im.decode(); } catch { return '#1b2c3a'; }
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data, bin = new Float32Array(24);
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), s = M - m; if (s < .12) continue; let h = M === r ? ((g - b) / s + 6) % 6 : M === g ? (b - r) / s + 2 : (r - g) / s + 4; h *= 60; bin[h / 15 | 0] += s * s * (h > 12 && h < 40 ? .3 : 1); }
  let k = bin.indexOf(Math.max(...bin)); const top = bin[k]; if (k >= 1 && k <= 4) { let b = -1; bin.forEach((v, i) => { if ((i < 1 || i > 4) && v > top * .16 && (b < 0 || v > bin[b])) b = i; }); k = b < 0 ? 23 : b; }
  const t = top > .6 ? `hsl(${k * 15 + 7} 42% 23%)` : '#1b2c3a'; tones.set(f, t); return t;
}
export class Stage {
  constructor(host, { onPrev, onNext }) {
    this.el = el(`<div class="stage"><div class="ghost"><div></div></div><div class="pad">${RING}</div><div class="art"></div><button class="nx l" title="Con trước (←)" aria-label="Con trước">${ic('chevron-left')}</button><button class="nx r" title="Con sau (→)" aria-label="Con sau">${ic('chevron-right')}</button></div>`); host.append(this.el);
    $('.nx.l', this.el).onclick = onPrev; $('.nx.r', this.el).onclick = onNext; this.art = $('.art', this.el); this.gh = $('.ghost div', this.el); this.n = 0; gsap.set(this.gh, { x: 0, xPercent: -50 });
    if (!calm) { gsap.to($('.s1', this.el), { strokeDashoffset: -160, duration: 9, ease: 'none', repeat: -1 }); gsap.to($('.s2', this.el), { strokeDashoffset: 484, duration: 14, ease: 'none', repeat: -1 }); gsap.to(this.gh, { yPercent: -28.57, duration: 34, ease: 'none', repeat: -1 });
      const qx = gsap.quickTo(this.art, 'x', { duration: .9, ease: 'power3' }), qy = gsap.quickTo(this.art, 'y', { duration: .9, ease: 'power3' }), gx = gsap.quickTo($('.ghost', this.el), 'x', { duration: 1.3, ease: 'power3' }); if (matchMedia('(hover:hover)').matches) addEventListener('mousemove', (e) => { const a = e.clientX / innerWidth - .5, b = e.clientY / innerHeight - .5; qx(a * -26); qy(b * -12); gx(a * 44); }); }
  }
  async show(file, th, name, dir = 1) {
    const n = ++this.n, w = esc(name.length > 16 ? name.split(' ').slice(0, 2).join(' ') : name);
    gsap.to(this.gh, { opacity: 0, duration: .12, onComplete: () => { this.gh.innerHTML = `<b>${w}</b>`.repeat(7); gsap.to(this.gh, { opacity: 1, duration: .5 }); } });
    toneOf(th).then((t) => n === this.n && document.documentElement.style.setProperty('--tone', t));
    for (const o of $$('img', this.art)) gsap.to(o, { x: -110 * dir, opacity: 0, duration: .22, ease: 'power2.in', overwrite: true, onComplete: () => o.remove() });
    const im = new Image(); im.src = file; im.alt = name; im.draggable = false; try { await im.decode(); } catch { return; } if (n !== this.n) return;
    this.art.append(im); gsap.fromTo(im, { x: 170 * dir, opacity: 0, scale: 1.05 }, { x: 0, opacity: 1, scale: 1, duration: .62, ease: 'expo.out' });
    if (!calm) gsap.fromTo($('.pad svg', this.el), { scale: .82, opacity: .2 }, { scale: 1, opacity: 1, duration: .7, ease: 'expo.out', transformOrigin: '50% 50%' });
  }
  async open3d(src) { // src: { key, get, tex, fb }
    if (!this.v) { this.mk ??= Promise.all([import('../anims/js/viewer.js'), import('../anims/js/timeline.js')]); const [{ Viewer }, { timeline }] = await this.mk; if (!this.v) { this.v = new Viewer(this.el); this.tl = timeline(this.el, this.v); } }
    this.el.classList.add('d3'); return await this.v.load(src, { tex: src.fb, keepCam: !!this.v.file }) ? this.v : null;
  }
  close3d() { this.el.classList.remove('d3'); if (!this.v) return; this.tl.off(); this.v.dispose(); this.v = null; }
}
