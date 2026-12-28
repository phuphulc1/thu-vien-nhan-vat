import { gsap, $, $$, el, esc, ic, fold, mb, sec, toast, calm } from './ui.js';
import { zip } from './zip.js';
const D = await fetch('data.json', { cache: 'no-cache' }).then((r) => r.json()), C = D.clips, G = D.groups, url = (p) => p.split('/').map(encodeURIComponent).join('/');
for (const id in C) C[id].id = id; for (const g of G) { g.key = fold(g.n); g.sz = g.c.reduce((a, i) => a + C[i].z, 0); }
const NAME = { all: 'Anims tổng hợp', style: 'Anims Style' }, fileOf = (c) => c.p.split('/').pop(), get = (k, d) => { try { return localStorage[k] ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage[k] = v; } catch {} };
let tab = 'all', q = '', kind = '', cur = null, ci = -1, last = null, model = get('model', '1') === '1', actor = D.chars.find((c) => c.id === +get('actor', 33)) || D.chars[0], v = null, seq = 0; const open = new Set([G.find((g) => g.g === 'style').id]), pick = new Set();
const T = $('.tree'), R = $('.r-r'), A = $('#as'), DK = $('.dock');

// ---- o hinh chuyen dong: chi 1 dong ho 10 khung/giay, o ngoai man hinh thi khong ve ----
const spr = (c, cls = '') => `<i class="spv ${cls}" data-sp="${c.id}">${c.s ? '' : ic('person-standing')}</i>`, live = new Set(); let tick = 0;
const paint = (e) => { const c = C[e.dataset.sp], n = c?.s; if (!n) return; if (!e._k) { e._k = 1; e.style.backgroundImage = `url("spr/${c.id}.webp?${c.t}")`; e.style.backgroundSize = `${n * 100}% 100%`; } e.style.backgroundPosition = `${n > 1 ? tick % n / (n - 1) * 100 : 0}% 0`; };
const io = new IntersectionObserver((l) => { for (const e of l) e.isIntersecting ? (live.add(e.target), paint(e.target)) : live.delete(e.target); }, { rootMargin: '80px' }), mount = (r) => { for (const e of $$('.spv', r)) io.observe(e); };
if (!calm) setInterval(() => { if (document.hidden) return; tick++; for (const e of live) e.isConnected ? paint(e) : (live.delete(e), io.unobserve(e)); }, 100);

// ---- danh sach ----
const words = () => q.split(' ').filter(Boolean), okC = (g, c) => (!kind || c.l === +kind) && words().every((w) => g.key.includes(w) || (c.f ??= fold(c.n + ' ' + fileOf(c))).includes(w)), shown = (g) => g.c.filter((i) => okC(g, C[i]));
const tiles = (g) => shown(g).map((i) => { const c = C[i]; return `<div class="cd ${g === cur && g.c[ci] === i ? 'on' : ''} ${pick.has(i) ? 'ck' : ''}" data-c="${i}"><button class="pl" title="${esc(c.n)}">${spr(c)}<span class="t">${esc(c.n)}</span></button><button class="bx" aria-pressed="${pick.has(i)}" aria-label="Chọn ${esc(c.n)}">${ic('check')}</button>${c.l ? '' : '<u>1 lần</u>'}</div>`; }).join('');
const face = (g) => C[g.c.find((i) => /idle/i.test(C[i].n)) || g.c[0]], some = (g) => shown(g).length;
function draw() {
  const by = (s) => G.filter((g) => g.g === s && some(g)), cnt = (s) => by(s).reduce((a, g) => a + some(g), 0); if (!cnt(tab) && (q || kind)) { const o = tab === 'all' ? 'style' : 'all'; if (cnt(o)) tab = o; }
  $('.tabs').innerHTML = ['all', 'style'].map((s) => `<button role="tab" aria-selected="${s === tab}" data-t="${s}">${spr(face(G.find((g) => g.g === s)))}<span><b>${NAME[s]}</b><small>${s === 'style' ? by(s).length + ' style, ' : ''}${cnt(s)} clip</small></span></button>`).join('');
  T.innerHTML = by(tab).map((g) => { const all = shown(g).every((i) => pick.has(i)); if (tab === 'all') return `<section data-g="${g.id}"><div class="gh"><button class="lk" data-all>${all ? 'Bỏ chọn cả gói' : 'Chọn hết'}</button><button class="lk" data-dl>${ic('download')}Tải gói ${mb(g.sz)}</button></div><div class="gd">${tiles(g)}</div></section>`;
    const on = open.has(g.id) || !!q; return `<section class="st ${on ? 'on' : ''}" data-g="${g.id}"><div class="hd"><button class="ex" aria-expanded="${on}">${spr(face(g))}<span><b>${esc(g.n)}</b><small>${some(g)} clip, ${mb(g.sz)}</small></span>${ic('chevron-down')}</button><button class="tb" data-dl title="Tải gói ${esc(g.n)}" aria-label="Tải gói ${esc(g.n)}">${ic('download')}</button></div>${on ? `<div class="gd">${tiles(g)}</div><div class="gh in"><button class="lk" data-all>${all ? 'Bỏ chọn cả gói' : 'Chọn hết'}</button></div>` : ''}</section>`; }).join('') || `<div class="none">Không có anim nào khớp.<button class="lk" data-clr>Xoá bộ lọc</button></div>`;
  mount(T); mount($('.tabs'));
}
const keep = () => { const y = T.scrollTop; draw(); T.scrollTop = y; }, marks = () => { for (const d of $$('.cd', T)) { const g = d.closest('[data-g]').dataset.g, on = pick.has(d.dataset.c); d.classList.toggle('ck', on); $('.bx', d).setAttribute('aria-pressed', on); d.classList.toggle('on', cur?.id === g && cur.c[ci] === d.dataset.c); } for (const b of $$('[data-all]', T)) b.textContent = shown(G.find((g) => g.id === b.closest('[data-g]').dataset.g)).every((i) => pick.has(i)) ? 'Bỏ chọn cả gói' : 'Chọn hết'; dock(); };
const toggle = (i, on = !pick.has(i)) => { on ? pick.add(i) : pick.delete(i); };
T.onclick = (e) => {
  if (e.target.closest('[data-clr]')) { q = kind = ''; $('.r-l input').value = ''; $$('#kind .chip').forEach((b) => b.classList.toggle('on', !b.dataset.k)); return draw(); }
  const g = G.find((x) => x.id === e.target.closest('[data-g]')?.dataset.g); if (!g) return; if (e.target.closest('[data-dl]')) return pack(g);
  if (e.target.closest('[data-all]')) { const l = shown(g), on = !l.every((i) => pick.has(i)); l.forEach((i) => toggle(i, on)); return marks(); }
  if (e.target.closest('.ex')) { open.has(g.id) ? open.delete(g.id) : open.add(g.id); if (open.has(g.id) && cur !== g) play(g, g.c.indexOf(face(g).id)); return keep(); }
  const d = e.target.closest('.cd'); if (!d) return; const i = d.dataset.c;
  if (e.shiftKey && last?.g === g) { const l = shown(g), a = l.indexOf(last.i), b = l.indexOf(i); if (a >= 0) { l.slice(Math.min(a, b), Math.max(a, b) + 1).forEach((x) => toggle(x, true)); getSelection()?.removeAllRanges(); return marks(); } }
  last = { g, i }; if (e.target.closest('.bx') || e.ctrlKey || e.metaKey || e.shiftKey) { toggle(i); marks(); if (cur?.c[ci] === i) info(); return; } play(g, g.c.indexOf(i));
};
$('.tabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b || b.dataset.t === tab) return; tab = b.dataset.t; draw(); T.scrollTop = 0; gsap.from([...T.children].slice(0, 12), { x: -16, opacity: 0, duration: .25, stagger: .015, clearProps: 'all' }); };
$('.r-l input').oninput = (e) => { q = fold(e.target.value).trim(); draw(); T.scrollTop = 0; };
$('#kind').onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; kind = b.dataset.k; $$('#kind .chip').forEach((x) => x.classList.toggle('on', x === b)); draw(); T.scrollTop = 0; };
$('#wide').onclick = (e) => { const on = document.body.classList.toggle('wide'); e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.title = on ? 'Thu gọn danh sách' : 'Mở rộng danh sách'; };

// ---- khung ben phai ----
function info() {
  const g = cur, c = C[g.c[ci]], on = pick.has(c.id); R.innerHTML = `<div class="tag">${ic(c.l ? 'repeat' : 'play')}${c.l ? 'Clip lặp' : 'Clip một lần'}</div><h2 class="${c.n.length > 22 ? 's' : c.n.length > 12 ? 'm' : ''}">${esc(c.n)}</h2>
  <div class="acts"><a class="btn pri" href="${url(c.p)}" download="${esc(fileOf(c))}">${ic('download')}Tải FBX<small>${mb(c.z)}</small></a><button class="btn" data-a="pick">${ic(on ? 'x' : 'check')}${on ? 'Bỏ chọn' : 'Chọn'}</button><button class="btn sq" data-a="link" title="Copy link clip này" aria-label="Copy link clip này">${ic('link')}</button></div>
  <div class="fill"><dl class="kv"><dt>Nhóm</dt><dd>${esc(g.n)}</dd><dt>File</dt><dd title="${esc(fileOf(c))}">${esc(fileOf(c))}</dd>${c.d ? `<dt>Độ dài</dt><dd>${sec(c.d)}, ${Math.round(c.d * 30)} khung</dd>` : ''}<dt>Dung lượng</dt><dd>${mb(c.z)}</dd><dt>Xuất ngày</dt><dd>${new Date(c.t).toLocaleDateString('vi-VN')}</dd></dl>
  ${c.b ? '<p class="warn">Clip làm cho rig Baby (đầu to, tay chân ngắn). Trong Unity phải dùng avatar của Baby, không dùng avatar Jinu.</p>' : ''}
  <button class="row" data-a="pack"><span class="th">${ic('package')}</span><span><b>Tải cả gói ${esc(g.n)}</b><small>${g.c.length} clip, ${mb(g.sz)}</small></span>${ic('download')}</button>
  <h3>Xem trên nhân vật</h3><button class="row" data-a="act"><span class="th"><img src="${actor.a}" alt=""></span><span><b>${esc(actor.n)}</b><small>Bấm để đổi</small></span>${ic('chevron-right')}</button>
  ${c.tk ? `<h3>File có ${c.tk.length} đoạn anim</h3><div class="chips">${c.tk.map(([n, d], i) => `<button class="chip ${i === (c.take ?? c.ti) ? 'on' : ''}" data-tk="${i}">${esc(n)}</button>`).join('')}</div>` : ''}
  <h3 class="kb">Phím tắt</h3><dl class="kv kb"><dt>Phát, dừng</dt><dd><kbd>Space</kbd></dd><dt>Từng khung</dt><dd><kbd>,</kbd> <kbd>.</kbd></dd><dt>Clip trước, sau</dt><dd><kbd>↑</kbd> <kbd>↓</kbd></dd><dt>Chọn nhiều</dt><dd><kbd>Ctrl</kbd> <kbd>Shift</kbd> + bấm</dd></dl></div>`; }
R.onclick = async (e) => { const c = C[cur?.c[ci]], tk = e.target.closest('[data-tk]'); if (tk) { c.take = +tk.dataset.tk; return play(cur, ci); } const a = e.target.closest('[data-a]')?.dataset.a;
  if (a === 'pick') { toggle(c.id); marks(); info(); } if (a === 'pack') pack(cur); if (a === 'act') chars(); if (a === 'link') { const u = location.href.split('#')[0] + '#' + c.id; try { await navigator.clipboard.writeText(u); toast('Đã copy link clip'); } catch { toast(u); } } };
// ---- xem 3D ----
let three = null; const ensure = () => three ??= (async () => { try { const [{ Viewer }, { timeline }] = await Promise.all([import('./viewer.js'), import('./timeline.js')]); v = new Viewer(A); timeline(A, v); return v; } catch (e) { console.error(e); A.append(el('<div class="no3d">Máy này không mở được phần xem 3D. Các ô hình bên cạnh vẫn xem trước được và vẫn tải bình thường.</div>')); return null; } })();
async function play(g, i, first) { const n = ++seq; cur = g; ci = i; const c = C[g.c[i]]; info(); marks(); if (!first) history.replaceState(null, '', '#' + c.id);
  const w = await ensure(); if (!w || n !== seq) return; const f = `ch/${actor.id}.fbx`; if (w.file !== f) { if (!await w.load(f, { keepCam: !!w.file, tex: `ch/${actor.id}.webp` }) || n !== seq) return; }
  const r = await w.clip(c.p, { cross: true, loop: !!c.l, rig: c.b ? 'rig/baby.json' : 'rig/jinu.json', take: c.take ?? -1 }); if (n !== seq || r.stale) return; if (r.error) toast(r.error); }
const dlg = $('#dlg'), show = (t, h) => { dlg.innerHTML = `<header><h2>${t}</h2><button class="tb" data-x aria-label="Đóng">${ic('x')}</button></header><div class="b">${h}</div>`; dlg.showModal(); };
dlg.onclick = (e) => { if (e.target === dlg || e.target.closest('[data-x]')) return dlg.close(); const b = e.target.closest('[data-ch]'); if (b) { actor = D.chars.find((c) => c.id === +b.dataset.ch); put('actor', actor.id); dlg.close(); play(cur, ci); } };
const chars = () => show('Xem anim trên nhân vật', `<div class="skins">${D.chars.map((c) => `<button data-ch="${c.id}" class="${c === actor ? 'on' : ''}"><img src="${c.a}" alt="" loading="lazy"><span>${esc(c.n)}</span></button>`).join('')}</div>`);
$('[data-help]').onclick = () => show('Hướng dẫn sử dụng', `<h3>Tải</h3><ul><li><b>Một clip:</b> bấm vào clip rồi bấm Tải FBX.</li><li><b>Cả gói:</b> bấm nút tải ở từng style, hoặc Tải gói ở mục Anims tổng hợp.</li><li><b>Tự chọn:</b> tick ô vuông trên từng clip (hoặc giữ Ctrl, Shift rồi bấm), xong bấm Tải ZIP.</li></ul><h3>Đưa vào Unity</h3><ul><li>Model Jinu: Rig, Animation Type chọn Humanoid, Avatar Definition chọn Create From This Model.</li><li>Từng file anim: Humanoid, Avatar Definition chọn Copy From Other Avatar, trỏ tới avatar của Jinu rồi Apply.</li><li>Bộ Baby làm trên rig Baby nên phải dùng avatar của Baby.</li><li>File có <b>@Loop</b> thì bật Loop Time, file có <b>@Once</b> thì tắt.</li></ul><p class="dim">Khi tải ZIP có thể kèm sẵn model Jinu.</p>`);

// ---- tai ZIP ----
let job = null;  const sum = (l) => l.reduce((a, i) => a + C[i].z, 0), mz = D.model.reduce((a, m) => a + m.z, 0);
function dock() { const n = pick.size, l = [...pick]; if (job) return; DK.hidden = !n; if (!n) return; DK.innerHTML = `<div class="r1"><b>${n} clip đã chọn</b><span class="dim">${mb(sum(l) + (model ? mz : 0))}</span><button class="lk" data-d="clr">Bỏ chọn</button></div><div class="r1"><label><input type="checkbox" ${model ? 'checked' : ''}>Kèm model Jinu</label><button class="btn sm pri" data-d="go">${ic('download')}Tải ZIP</button></div>`; }
DK.onclick = (e) => { const d = e.target.closest('[data-d]')?.dataset.d; if (d === 'clr') { pick.clear(); marks(); if (cur) info(); } if (d === 'go') send([...pick].map((i) => [C[i].p.replace(/^fbx\//, ''), i]), `Anims_${pick.size}_clip`, G.filter((g) => g.h && g.c.some((i) => pick.has(i)))); if (d === 'stop') job?.abort(); };
DK.onchange = (e) => { model = e.target.checked; put('model', model ? '1' : '0'); dock(); };
const pack = (g) => send(g.c.map((i) => [fileOf(C[i]), i]), 'Anims_' + g.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^\w-]+/g, '_'), g.h ? [g] : []);
$('#all').innerHTML = `${ic('download')}<span>Tải tất cả ${Object.keys(C).length} clip</span><small>${mb(sum(Object.keys(C)))}</small>`; $('#all').title = 'Tải tất cả'; $('#all').onclick = () => send(Object.values(C).map((c) => [c.p.replace(/^fbx\//, ''), c.id]), 'Anims_tat_ca', G.filter((g) => g.h));
async function send(list, name, hs) {
  if (job) return toast('Đang gói một file ZIP khác, chờ xong đã'); job = new AbortController(); const f = list.map(([n, i]) => ({ name: `${name}/${n}`, url: url(C[i].p), size: C[i].z }));
  if (model && !(hs.length === 1 && /baby/i.test(hs[0].n) && list.every(([, i]) => C[i].b))) for (const m of D.model) f.push({ name: `${name}/Model/${m.p.split('/').pop()}`, url: url(m.p), size: m.z }); for (const g of hs) f.push({ name: `${name}/${g.h.split('/').pop()}`, url: url(g.h) });
  const tot = f.reduce((a, x) => a + (x.size || 0), 0); DK.hidden = false; DK.innerHTML = `<div class="r1"><b id="pt">Đang tải 0 / ${f.length} file</b><button class="lk" data-d="stop">Huỷ</button></div><div class="pr"><i></i></div>`; const bar = $('.pr i', DK), pt = $('#pt', DK);
  try { const b = await zip(f, (n, d) => { bar.style.transform = `scaleX(${Math.min(1, n / tot)})`; pt.textContent = `Đang tải ${d} / ${f.length} file, ${mb(n)}`; }, job.signal), a = el(`<a download="${name}.zip"></a>`); a.href = URL.createObjectURL(b); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); toast(`Xong ${name}.zip, ${mb(b.size)}`); }
  catch (e) { toast(job.signal.aborted ? 'Đã huỷ' : 'Tải bị lỗi giữa chừng, kiểm tra mạng rồi bấm lại'); if (!job.signal.aborted) console.error(e); } job = null; dock();
}
addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'checkbox' || dlg.open || !cur) return; const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = shown(cur).length ? shown(cur) : cur.c, i = l.indexOf(cur.c[ci]); play(cur, cur.c.indexOf(l[(i + d + l.length) % l.length])); $('.cd.on', T)?.scrollIntoView({ block: 'nearest' }); });
const jump = () => { const id = decodeURIComponent(location.hash.slice(1)), g = C[id] && G.find((x) => x.c.includes(id)); if (g) { tab = g.g; open.add(g.id); draw(); play(g, g.c.indexOf(id), true); $('.cd.on', T)?.scrollIntoView({ block: 'center' }); return true; } }; addEventListener('hashchange', jump);
if (!jump()) { draw(); play(G[0], G[0].c.indexOf(face(G[0]).id), true); }
window.__t = { D, get v() { return v; }, play, send, actorTo(i) { actor = D.chars[i]; } };
