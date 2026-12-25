// Khung xem 3D cua trang Thu vien nhan vat, chi tai ve khi bam nut 3D lan dau
import { Viewer } from './anims/js/viewer.js';
import { src, models, owns, clipName, playClip, idleOf } from './anims/js/char3d.js';
const J = (f) => fetch(f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
const [K, AN] = await Promise.all([J('c3d/data.json'), J('anims/data.json')]), basic = AN.groups.find((g) => g.n === 'Basic').c.map((i) => AN.clips[i]);
const nice = (s) => s.replace(/_/g, ' '), sec = (n) => n.toFixed(1).replace('.', ',');
export function create({ box, list, find, esc, get, copy, toast }) {
  const q = (s) => box.querySelector(s), stage = q('.v3s'), pv = q('.v3p'), side = q('.v3c'), bar = q('.v3t'), sk = q('.v3t input'), pl = q('[data-k=play]'), tm = q('.v3f');
  const back = document.querySelectorAll('body>header,body>.help,body>.bar,body>main,#dock'); let v = null, cur = null, vi = 0, clip = null, n = 0, from = null, rot = false, bone = false;
  const mark = () => side.querySelectorAll('[data-cl]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cl === clip));
  const state = () => { pl.textContent = v?.playing ? 'Dừng' : 'Phát'; bar.classList.toggle('off', !v?.action); };
  function info() {
    const c = cur, k = K[c.no], V = k ? models(k) : [], chip = (a, t, on) => `<button class="chip" type="button" ${a} aria-pressed="${!!on}">${esc(t)}</button>`;
    q('.v3n').textContent = nice(c.name); q('.v3i').textContent = `#${c.no} · Bộ ${c.col}`;
    side.innerHTML = k ? (V.length > 1 ? `<h3>Model trong gói</h3><div class="v3l">${V.map((f, i) => chip(`data-v="${i}"`, nice(f.n), i === vi)).join('')}</div>` : '') + `<h3>Thử anim</h3><div class="v3l">${chip('data-cl=""', 'Dáng gốc')}${owns(k).map((f, i) => chip(`data-cl="o${i}"`, clipName(f.n))).join('')}${basic.map((b) => chip(`data-cl="${esc(b.p)}"`, b.n)).join('')}</div>` : '<p>Con này chưa có bản 3D trên web.</p>';
    q('[data-k=avt]').hidden = q('[data-k=copy]').hidden = !c.ap; mark();
  }
  async function load() {
    const m = ++n, c = cur, k = K[c.no]; clip = null; pv.src = c.ap || c.th || ''; pv.alt = nice(c.name); pv.classList.remove('off'); info(); bar.classList.add('off');
    if (!k) { v?.dispose(); v = null; return; }
    try {
      if (!v) { v = new Viewer(stage); v.onclip = v.onstate = state; v.onframe = (t, D) => { if (!D) return; if (document.activeElement !== sk || v.playing) sk.value = t / D * 1000; const s = `${sec(t)} / ${sec(D)} giây`; if (tm.textContent !== s) tm.textContent = s; }; v.c.autoRotate = rot; v.skeleton(bone); }
      const f = models(k)[vi], w = v, ok = await w.load(src(c.no, k, f), { tex: src(c.no, k, f).fb, keepCam: !!w.file }); if (m !== n || w !== v) return; if (!ok) return;
      pv.classList.add('off'); const id = idleOf(k, f); if (id && await play(id, true) || m !== n) return; await play(basic[0].p, true);
    } catch (e) { console.error(e); if (m !== n) return; v?.dispose(); v = null; toast('Máy này không mở được 3D'); }
  }
  async function play(id, quiet) {
    if (!v?.model) return false; const c = cur, w = v; if (!id) { v.bind(); clip = ''; mark(); state(); return true; }
    const r = await playClip(v, c.no, K[c.no], id, basic); if (r.stale || c !== cur || w !== v) return true;
    if (r.error) { if (quiet) { v.bind(); clip = ''; } else toast(/bộ xương/.test(r.error) ? 'Con này dùng bộ xương riêng, không chạy được anim này' : r.error); } else clip = id; mark(); state(); return !r.error;
  }
  const step = (d) => { const L = list(), i = L.findIndex((c) => c.no === cur.no); if (!L.length) return; cur = L[i < 0 ? 0 : (i + d + L.length) % L.length]; vi = 0; load(); };
  function open(no) { from = document.activeElement; cur = find(no); vi = 0; const w = innerWidth - document.documentElement.clientWidth; document.documentElement.style.overflow = 'hidden'; document.body.style.paddingRight = w ? w + 'px' : ''; back.forEach((e) => { e.inert = true; }); box.classList.add('show'); box.focus({ preventScroll: true }); load(); }
  function close() { n++; v?.dispose(); v = null; box.classList.remove('show'); document.documentElement.style.overflow = document.body.style.paddingRight = ''; back.forEach((e) => { e.inert = false; }); from?.focus?.({ preventScroll: true }); }
  sk.addEventListener('input', () => { if (!v?.action) return; v.playing = false; v.seek(sk.value / 1000 * v.dur); state(); });
  box.addEventListener('click', (e) => {
    if (e.target === box) return close(); const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v) { vi = +b.dataset.v; load(); } else if (b.dataset.cl !== undefined) play(b.dataset.cl);
    const on = (x) => b.setAttribute('aria-pressed', x);
    switch (b.dataset.k) { case 'x': close(); break; case 'prev': step(-1); break; case 'next': step(1); break; case 'play': v?.toggle(); break; case 'fbx': get([cur.no], 'fbx'); break; case 'avt': get([cur.no], 'avt'); break; case 'copy': copy([cur.no]); break;
      case 'rot': rot = !rot; if (v) v.c.autoRotate = rot; on(rot); break; case 'skel': bone = !bone; v?.skeleton(bone); on(bone); break; case 'cam': v?.view(); break; }
  });
  addEventListener('keydown', (e) => { // chay truoc phim tat cua trang ben duoi
    if (!box.classList.contains('show')) return; const k = e.key, inp = e.target.tagName === 'INPUT';
    if (k === 'Escape') close(); else if (/^Arrow(Left|Right)$/.test(k) && !inp) step(k === 'ArrowLeft' ? -1 : 1); else if (k === ' ' && e.target.tagName !== 'BUTTON') v?.toggle(); else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'c' && !getSelection().toString()) copy([cur.no]); else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  return { open, close, get v() { return v; }, get cur() { return cur; }, get clip() { return clip; } };
}
