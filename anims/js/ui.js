import { gsap } from 'gsap';
export { gsap };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = new URL('../ic/', import.meta.url).href; // dung chung cho ca trang nhan vat nen phai la duong dan day du
export const ic = (n) => `<i class="ic" style="--i:url(${IC}${n}.svg)"></i>`;
export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
export const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm) gsap.globalTimeline.timeScale(30);
export const mb = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.round(n / 1e3) + ' KB';
export const sec = (n) => n.toFixed(2).replace('.', ',') + ' giây';
export function toast(t) { const d = el(`<div>${esc(t)}</div>`), b = $('#toast'); b.append(d); while (b.children.length > 3) b.firstChild.remove(); gsap.from(d, { y: -16, opacity: 0, duration: .25 }); setTimeout(() => gsap.to(d, { opacity: 0, duration: .25, onComplete: () => d.remove() }), 3400); }
