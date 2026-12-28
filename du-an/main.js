const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), sec = (n) => n.toFixed(1).replace('.', ',') + ' giây', day = (t) => new Date(t * 1000).toLocaleDateString('vi-VN'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const get = (k, d) => { try { return localStorage[k] ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage[k] = v; } catch {} };
import { pack, info, file } from './tai.js';
const J = (f) => fetch(f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
let D, CH; try { [D, CH] = await Promise.all([J('data.json'), J('../anims/data.json').then((d) => d.chars)]); } catch (e) { $('#lead').textContent = 'Không tải được danh sách, kiểm tra mạng rồi mở lại trang.'; throw e; }
const rank = (n) => { const i = ['idle', 'walk', 'run'].findIndex((x) => n.toLowerCase().startsWith(x)); return i < 0 ? 9 : i; };
const ROOT = $('#drv').href, H = $('#home'), G = $('#grid'), L = $('#line'), Q = $('#q'), V3 = $('#v3');
let P = null, tab = 'pet', zone = '', clip = '', view = get('duan_view', '3d'), who = +get('duan_who', 33), g3 = null, ln = null, spin = false, job = 0, box = null, y0 = 0;
if (!CH.some((c) => c.id === who)) who = CH[0].id; if (!['3d', 'line', '2d'].includes(view)) view = '3d';
let tt = 0; const toast = (t) => { const o = $('#toast'); o.textContent = t; o.style.display = 'flex'; clearTimeout(tt); tt = setTimeout(() => { o.style.display = 'none'; }, 2600); };
const src = (p, u) => `av/${p.i}/${u.i}${u.s ? '.shot' : ''}.webp`, words = () => fold(Q.value).split(/\s+/).filter(Boolean), hit = (t, w) => w.every((x) => t.includes(x));
const isPet = () => tab === 'pet', items = () => { const w = words(); return (isPet() ? P.u : P.q).filter((u) => (!zone || (u.g || 'Khác') === zone) && hit(u.f ??= fold(`${u.n} ${u.g} ${u.i}`), w)); };
const mod = (f) => import(f).catch((e) => { console.error(e); toast('Máy này không mở được 3D, chuyển sang ảnh'); return null; });

const ic = (k) => `<svg class="i" aria-hidden="true"><use href="#i-${k}"/></svg>`, mb = (z) => z >= 1e7 ? Math.round(z / 1e6) + ' MB' : (z / 1e6).toFixed(1).replace('.', ',') + ' MB', durl = (p) => p?.d ? 'https://drive.google.com/drive/folders/' + p.d : ROOT;
const MOVE = [['idle', /idle|sit|stand|watch/i], ['walk', /walk|crawl|limp|waddle|patrol|move/i], ['run', /run/i], ['jump', /jump(?!scare)|hop|climb/i], ['wing', /fly|float|swim/i], ['star', /appear|evolve|emerge/i], ['fall', /death|die|dizzy|pinned|hitreact/i], ['zzz', /sleep/i], ['hit', /attack|bite|lunge|stomp|shoot|smash|pounce|sting|beam|headbutt|peck|grab|throw|kick/i]], mic = (n) => ic(MOVE.find(([, r]) => r.test(n))?.[0] || 'play');
// ---- danh sach du an ----
function home() {
  const w = words(), l = D.map((p) => ({ p, m: w.length ? p.u.filter((u) => hit(u.f ??= fold(`${u.n} ${u.g} ${u.i}`), w)).length : 0 })).filter(({ p, m }) => !w.length || m || hit(fold(p.n), w));
  H.innerHTML = l.map(({ p, m }, i) => { const pets = p.u.filter((u) => u.g !== 'Súng'), n = Math.min(4, pets.length), im = n ? [...Array(n)].map((_, k) => src(p, pets[Math.floor((k + .5) * pets.length / n)])) : ['../thumbs/' + String(CH[(i * 5 + 1) % CH.length].id).padStart(3, '0') + '.webp']; const na = p.u.reduce((s, u) => s + (u.v ? 0 : u.c.length), 0), vao = !p.u.length ? 'Xem anim' : na || p.q.length ? 'Xem model và anim' : 'Xem model', c = (p.u.length ? `<span>${ic('paw')}${p.u.length} con</span>` : '') + (na ? `<span>${ic('play')}${na} anim</span>` : '') + (p.q.length ? `<span>${ic('run')}${p.q.length} anim người</span>` : '');
    return `<div class="pjw"><a class="pj" href="#${p.i}" style="--i:${i}"><span class="dt">${day(p.m)}</span><div class="cv n${im.length}">${im.map((s, k) => `<img src="${s}" alt="" loading="lazy" style="--k:${k}">`).join('')}</div><div class="tx"><b>${esc(p.n)}</b><small>${c}${m ? `<span class="ok">${m} con khớp</span>` : ''}</small><span class="vao">${ic('cube')}${vao}${ic('next')}</span></div></a><button class="pdl" type="button" data-dl="${p.i}" title="Tải cả dự án ${esc(p.n)}" aria-label="Tải cả dự án ${esc(p.n)}">${ic('dl')}Tải${p.z ? ' ' + mb(p.z) : ''}</button></div>`; }).join('') || '<div class="empty">Không có dự án hay con nào khớp.</div>';
}
// ---- trong 1 du an ----
const chip = (a, t, on, n, i = '') => `<button class="chip" type="button" ${a} aria-pressed="${!!on}">${i}${esc(t)}${n ? `<span>${n}</span>` : ''}</button>`;
function bars() {
  $('#tab').innerHTML = `<button type="button" data-t="pet" aria-pressed="${isPet()}">${ic('paw')}Các con<span>${P.u.length}</span></button><button type="button" data-t="q" aria-pressed="${!isPet()}">${ic('run')}Anim người<span>${P.q.length}</span></button>`; $('#tab').hidden = !P.u.length || !P.q.length;
  $$('#view button').forEach((b) => { b.hidden = b.dataset.v === 'line' && !isPet(); b.setAttribute('aria-pressed', b.dataset.v === (isPet() || view !== 'line' ? view : '3d')); }); $('#whob').hidden = isPet();
  const a = isPet() ? P.u : P.q, z = new Map(); for (const u of a) z.set(u.g || 'Khác', (z.get(u.g || 'Khác') || 0) + 1); $('#zones').innerHTML = z.size > 1 ? `<span class="lb">${ic('pin')}${isPet() ? 'Khu vực' : 'Nhóm'}</span><div class="cs">` + chip('data-z=""', 'Tất cả', !zone, a.length) + [...z].map(([n, c]) => chip(`data-z="${esc(n)}"`, n, zone === n, c)).join('') + '</div>' : '';
  const k = new Map(); if (isPet()) for (const u of P.u) for (const n of new Set(u.c.map((c) => c[0]))) k.set(n, (k.get(n) || 0) + 1); const min = P.u.length > 12 ? 3 : P.u.length > 3 ? 2 : 1, top = [...k].filter(([, c]) => c >= min).sort((x, y) => y[1] - x[1]).slice(0, 14).sort((x, y) => rank(x[0]) - rank(y[0]) || y[1] - x[1]); if (clip && !top.some(([n]) => n === clip)) clip = '';
  $('#runs').innerHTML = view !== '2d' && top.length > 1 ? `<span class="lb" title="Bấm để mọi con cùng chạy một động tác">${ic('play')}Động tác</span><div class="cs">` + top.map(([n, c]) => chip(`data-r="${esc(n)}"`, n, clip ? clip === n : n === (top.find(([x]) => /idle/i.test(x)) || top[0])[0], c < P.u.length ? c : 0, mic(n))).join('') + '</div>' : '';
}
function cards() {
  const l = items(), c = CH.find((x) => x.id === who); const ck = (u) => `<button class="ck" type="button" data-a="sel" aria-pressed="false" title="Chọn" aria-label="Chọn ${esc(u.n)}"></button>`, th = (u, im, sg, sub, ac) => `<div class="card" role="button" tabindex="0" data-id="${esc(u.i)}" aria-label="Xem ${esc(u.n)}">${ck(u)}<div class="ph"><img src="${im}" alt="" loading="lazy">${sg}</div><div class="nm">${esc(u.n)}</div><div class="sub">${sub}</div><div class="ac">${ac}</div></div>`;
  G.innerHTML = l.map((u) => isPet() ? th(u, src(P, u), u.c.length ? `<span class="sg">${ic('play')}${u.v ? 'Xem thử' : u.c.length + ' anim'}</span>` : '', `<span>${esc(u.g || P.n)}</span>${u.y ? `<span>${mb(u.y)}</span>` : ''}`, `<button type="button" data-a="copy" title="Copy ảnh">${ic('copy')}</button><button type="button" data-a="img" title="Tải ảnh PNG">${ic('img')}</button><button type="button" data-a="zip" title="Tải cả con: FBX, anim, texture, ảnh">${ic('dl')}<span>Tải</span></button>`)
    : th(u, c.a, `<span class="sg">${ic(u.l ? 'rot' : 'play')}${u.l ? 'Lặp' : '1 lần'}</span>`, `<span>${esc(u.g)}</span><span>${sec(u.d)}</span>`, `<button type="button" data-a="zip" title="Tải FBX">${ic('dl')}<span>Tải FBX</span></button>`)).join('') || `<div class="empty">Không có gì khớp với "${esc(Q.value)}".</div>`; dock();
}
function stop() { job++; g3?.stop(); g3 = null; ln?.stop(); ln = null; L.replaceChildren(); }
async function show(fresh = true) { // ve lai phan than theo tab, khu, o tim, cach xem
  const line = isPet() && view === 'line'; G.hidden = line; L.hidden = !line; $('#szb').hidden = line; if (line) { G.replaceChildren(); boChon(); } else cards(); if (!fresh && g3 && !line) return g3.sync(); stop(); const n = job;
  if (view === '2d') return; if (line) { const l = items(); if (!l.length) return void (L.innerHTML = '<div class="ld">Không có con nào khớp</div>'); const m = await mod('./line.js'); if (n !== job) return; if (!m) return setView('2d');
    await document.fonts?.load('600 50px Fredoka').catch(() => 0); if (n !== job) return; try { ln = m.lineup(L, { p: P, list: l, clip, calm, paused: () => !!box?.on, onpick: async (u) => { if (document.fullscreenElement) await document.exitFullscreen().catch(() => 0); open(u); } }); } catch (e) { console.error(e); toast('Máy này không mở được 3D, chuyển sang ảnh'); return setView('2d'); } ln.spin(spin);
    L.insertAdjacentHTML('beforeend', `<p class="ht">Kéo để xoay, lăn chuột để phóng to, bấm vào con nào để mở con đó</p><div class="tl"><button class="btn" type="button" data-l="spin" aria-pressed="${spin}">${ic('rot')}Tự xoay</button><button class="btn" type="button" data-l="fit">${ic('fit')}Xem hết</button><button class="btn" type="button" data-l="full">${ic('full')}<span>Toàn màn hình</span></button></div>`); return; }
  const [g, o] = await Promise.all([mod('../anims/js/grid3d.js'), mod('./load.js')]); if (n !== job) return; if (!g || !o) return setView('2d'); const p = P, by = new Map((isPet() ? p.u : p.q).map((u) => [u.i, u])), pet = isPet(), w = who;
  try { g3 = g.grid3d({ grid: G, calm, par: 4, paused: () => !!box?.on, has: (i) => by.has(i), async load(i, s, giu) { const a = new o.Actor(s), u = by.get(i); giu(a); if (pet) { if (!await o.pet(a, p, u)) throw new Error('khong nap duoc'); o.run(a, o.find(u, clip)); } else { if (!await o.human(a, w)) throw new Error('khong nap duoc'); a.pivot.visible = false; const r = await o.act(a, u); if (r.error) throw new Error(r.error); } return a; } }); g3.run = () => { for (const [i, e] of g3.all) if (e.ok) o.run(e.a, o.find(by.get(i), clip)); }; }
  catch (e) { console.error(e); toast('Máy này không mở được 3D, chuyển sang ảnh'); setView('2d'); }
}
function setView(v) { view = v; put('duan_view', v); bars(); show(); if (v === 'line') { const y = $('.bar').offsetTop; if (scrollY < y) scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); } }
document.addEventListener('fullscreenchange', () => { const b = $('[data-l=full] span', L); if (b) b.textContent = document.fullscreenElement ? 'Thu nhỏ' : 'Toàn màn hình'; setTimeout(() => ln?.fit(), 120); });
function route() {
  const [a, b, c] = decodeURIComponent(location.hash.slice(1)).split('/'), p = D.find((x) => x.i === a) || null, same = p === P && P; if (box?.on) box.close(true);
  const t = p && (b === 'nguoi' || !p.u.length) && p.q.length ? 'q' : 'pet';
  if (!same || t !== tab) { if (!P && p) y0 = scrollY; stop(); const had = P; P = p; tab = t; sel.clear(); last = cq = null; DK.hidden = true; zone = clip = ''; if (!p) Q.value = ''; else if (!p.u.some((u) => hit(u.f ??= fold(`${u.n} ${u.g} ${u.i}`), words()))) Q.value = '';
    H.hidden = !!p; $('#back').hidden = !p; for (const s of ['#tab', '#view', '#szb', '#whob', '#zones', '#runs', '#dl']) $(s).hidden = !p; G.hidden = L.hidden = true; $('#h1').textContent = p ? p.n : 'Dự án'; $('#ttl').classList.toggle('home', !p); document.title = p ? p.n + ' · Các dự án' : 'Các dự án'; $('#drv').href = durl(p); $('#dlz').textContent = p?.z ? mb(p.z) : ''; Q.placeholder = p ? 'Tìm trong dự án' : 'Tìm dự án, tên con';
    $('#lead').textContent = p ? [p.u.length ? p.u.length + ' con' : '', p.q.length ? p.q.length + ' anim người' : '', day(p.m)].filter(Boolean).join(' · ') : '';
    if (p) { bars(); show(); scrollTo(0, 0); } else { home(); scrollTo(0, had ? y0 : 0); } }
  const id = b === 'nguoi' ? c : b; if (p && id) { const u = (t === 'pet' ? p.u : p.q).find((x) => x.i === id); if (u) open(u); }
}
const base = () => '#' + P.i + (isPet() || !P.u.length ? '' : '/nguoi');
// ---- khung xem 1 con ----
const link = (u) => base() + (isPet() ? '/' : P.u.length ? '/' : '/nguoi/') + u.i;
async function open(u) { if (!box) box = viewer(); box.open(u); }
function viewer() {
  const q = (s) => $(s, V3), stage = q('.v3s'), pv = q('.v3p'), side = q('.v3c'), bar = q('.v3t'), sk = q('.v3t input'), pl = q('[data-k=play]'), tm = q('.v3f'), back = $$('body>header,body>.bar,body>main'); let v = null, o = null, cur = null, ci = -1, n = 0, from = null, rot = false, bone = false, sp = 1;
  const self = { on: false, open: start, close, get v() { return v; }, get cur() { return cur; }, get ci() { return ci; } };
  const mark = () => { $$('[data-cl]', side).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.cl === ci)); $$('[data-q]', side).forEach((b) => b.setAttribute('aria-pressed', b.dataset.q === cur.i)); }, state = () => { pl.textContent = v?.playing ? 'Dừng' : 'Phát'; bar.classList.toggle('off', !v?.action); };
  function info() { const p = isPet(); q('.v3n').textContent = cur.n; q('.v3i').textContent = `${P.n}${cur.g ? ' · ' + cur.g : ''}${p ? '' : ` · ${cur.l ? 'lặp' : '1 lần'} · ${sec(cur.d)}`}`; $('#v3drv').href = durl(P); q('[data-k=copy]').hidden = !p;
    side.innerHTML = (cur.w ? `<p class="warn">${esc(cur.w)}</p>` : '') + (cur.v ? '<p class="warn">Con này chưa có anim riêng. Anim dưới đây mượn để xem thử, không có trong file tải.</p>' : '') + (p ? cur.c.length ? `<h3>Anim của con này <span>(${cur.c.length})</span></h3><div class="v3l">${cur.c.map((c, i) => [c, i]).sort((a, b) => rank(a[0][0]) - rank(b[0][0]) || a[1] - b[1]).map(([c, i]) => chip(`data-cl="${i}"`, c[0] + (c[1] ? '' : ' (1 lần)'), i === ci, 0, mic(c[0]))).join('')}${chip('data-cl="-1"', 'Dáng gốc', ci < 0)}</div>` : '<p>Con này chỉ có model, chưa có anim.</p>'
      : `<h3>Xem trên nhân vật</h3><div class="who">${CH.map((c) => `<button type="button" data-w="${c.id}" title="${esc(c.n)}" aria-label="${esc(c.n)}" aria-pressed="${c.id === who}"><img src="${c.a}" alt="" loading="lazy"></button>`).join('')}</div><h3>Anim người trong dự án</h3><div class="v3l">${P.q.map((x) => chip(`data-q="${esc(x.i)}"`, x.n, x === cur)).join('')}</div>`); }
  async function load() {
    const m = ++n, u = cur, p = isPet(); pv.src = p ? src(P, u) : CH.find((c) => c.id === who).a; pv.classList.remove('off'); ci = p ? (o ? o.find(u, clip) : -1) : 0; info(); bar.classList.add('off'); history.replaceState(null, '', link(u));
    try { const [l, w] = await Promise.all([import('./load.js'), import('../anims/js/viewer.js')]); if (m !== n || !self.on) return; o = l; if (!v) { v = new w.Viewer(stage); v.onclip = v.onstate = state; v.speed = sp; v.c.autoRotate = rot; v.showSkel = bone; v.onframe = (t, d) => { if (!d) return; if (document.activeElement !== sk || v.playing) sk.value = t / d * 1000; const s = `${t.toFixed(1).replace('.', ',')} / ${sec(d)}`; if (tm.textContent !== s) tm.textContent = s; }; } const x = v;
      if (p) { if (!await o.pet(x, P, u, { keepCam: !!x.file }) || m !== n || x !== v) return; pv.classList.add('off'); ci = o.find(u, clip); o.run(x, ci); } else { if (x.file !== 'ch' + who) { if (!await o.human(x, who, { keepCam: !!x.file }) || m !== n || x !== v) return; } pv.classList.add('off'); const r = await o.act(x, u); if (m !== n || r.stale) return; if (r.error) toast(r.error); } mark(); state(); }
    catch (e) { console.error(e); if (m !== n) return; v?.dispose(); v = null; toast('Không mở được 3D, thử lại sau'); }
  }
  function start(u) { cur = u; if (!self.on) { self.on = true; from = document.activeElement; const w = innerWidth - document.documentElement.clientWidth; document.documentElement.style.overflow = 'hidden'; document.body.style.paddingRight = w ? w + 'px' : ''; back.forEach((e) => { e.inert = true; }); V3.classList.add('show'); V3.focus({ preventScroll: true }); } load(); }
  function close(quiet) { if (!self.on) return; self.on = false; n++; v?.dispose(); v = null; V3.classList.remove('show'); document.documentElement.style.overflow = document.body.style.paddingRight = ''; back.forEach((e) => { e.inert = false; }); if (quiet !== true) history.replaceState(null, '', base()); from?.focus?.({ preventScroll: true }); }
  const step = (d) => { let l = items(); if (!l.includes(cur)) l = isPet() ? P.u : P.q; const i = l.indexOf(cur); cur = l[(i + d + l.length) % l.length]; load(); };
  sk.addEventListener('input', () => { if (!v?.action) return; v.playing = false; v.seek(sk.value / 1000 * v.dur); state(); });
  V3.addEventListener('click', async (e) => {
    if (e.target === V3) return close(); const b = e.target.closest('button'); if (!b) return; const on = (x) => b.setAttribute('aria-pressed', x);
    if (b.dataset.cl !== undefined) { if (!v?.model || !o) return; ci = +b.dataset.cl; o.run(v, ci); mark(); return state(); } if (b.dataset.q) { cur = P.q.find((x) => x.i === b.dataset.q); return load(); } if (b.dataset.w) return pick(+b.dataset.w);
    if (b.dataset.sp) { sp = +b.dataset.sp; if (v) v.speed = sp; $$('[data-sp]', V3).forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
    switch (b.dataset.k) { case 'x': close(); break; case 'prev': step(-1); break; case 'next': step(1); break; case 'play': v?.toggle(); break; case 'rot': rot = !rot; if (v) v.c.autoRotate = rot; on(rot); break; case 'skel': bone = !bone; v?.skeleton(bone); on(bone); break; case 'cam': v?.view(); break; case 'zip': taiCon([cur]); break; case 'copy': copy1(cur); break;
      case 'link': try { await navigator.clipboard.writeText(location.href.split('#')[0] + link(cur)); toast('Đã copy link'); } catch { toast('Trình duyệt chặn copy, lấy link trên thanh địa chỉ'); } } });
  addEventListener('keydown', (e) => { if (!self.on) return; const k = e.key, inp = e.target.tagName === 'INPUT'; if (k === 'Escape') close(); else if (/^Arrow(Left|Right)$/.test(k) && !inp) step(k === 'ArrowLeft' ? -1 : 1); else if (k === ' ' && e.target.tagName !== 'BUTTON') v?.toggle(); else return; e.preventDefault(); }, true);
  return self;
}
function pick(id) { who = id; put('duan_who', id); $('#who').value = id; if (!isPet() && P) show(); if (box?.on) box.open(box.cur); }
// ---- tai: gom thanh ZIP ngay tren trang, thanh tien do o duoi, van xem tiep duoc ----
const DJ = $('#dj'); let tj = null;
const dj = (st, t, s, w) => { DJ.hidden = false; DJ.dataset.st = st; $('b', DJ).textContent = t; $('small', DJ).textContent = s; if (w != null) $('i', DJ).style.transform = `scaleX(${w})`; };
const luu = (b, n) => { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
// lam(tien do, tin hieu huy) -> [Blob, ten file]
async function tai(p, ten, lam) {
  if (tj) { dj('run', tj.ten, 'Đang tải mục này, xong mới tải tiếp được'); return; }
  const me = tj = { ten, a: new AbortController() }; $('#djd').href = durl(p); $('#djr').onclick = () => tai(p, ten, lam); dj('run', ten, 'Đang chuẩn bị', 0);
  try {
    const [b, n] = await lam((n, t) => { if (tj === me) dj('run', ten, `${Math.floor(n / t * 100)}% · ${mb(n)} / ${mb(t)}`, n / t); }, me.a.signal); if (tj !== me) return;
    luu(b, n); dj('ok', n, 'Xong, file nằm trong thư mục Tải xuống', 1); setTimeout(() => { if (!tj && DJ.dataset.st === 'ok') DJ.hidden = true; }, 6000);
  } catch (e) { if (!me.a.signal.aborted) { console.warn(e); dj('err', ten, 'Tải bị lỗi'); } }
  if (tj === me) tj = null;
}
$('#djx').onclick = () => { tj?.a.abort(); tj = null; DJ.hidden = true; };
addEventListener('beforeunload', (e) => { if (tj) e.preventDefault(); });
const getAll = (p) => tai(p, p.n, async (on, s) => [await pack(p.n, (await info(p)).f.map((r) => [r, r[0]]), on, s), p.n + '.zip']);
$('#dl').onclick = () => getAll(P); H.addEventListener('click', (e) => { const b = e.target.closest('[data-dl]'); if (b) getAll(D.find((p) => p.i === b.dataset.dl)); });
// ---- tung con: tai ca con (y thu muc tren Drive), tai anh, copy anh; chon nhieu con ----
const sel = new Set(), DK = $('#dk'); let last = null, cq = null;
const chon = () => { const p = isPet() ? P.u : P.q; return p.filter((u) => sel.has(u.i)); }, dem = (l) => l.length === 1 ? l[0].n : `${l.length} ${isPet() ? 'con' : 'anim'}`;
function taiCon(l) { if (!l.length) return; const p = P, pet = isPet(); tai(p, l.length === 1 ? l[0].n : `${p.n}: ${dem(l)}`, async (on, s) => {
  const m = await info(p); if (!pet) { if (l.length === 1) { const r = m.f[m.q[l[0].i]], b = await file(r); return [b, r[0].split('/').pop()]; } return [await pack(p.n + ' Anim', l.map((q) => m.f[m.q[q.i]]).map((r) => [r, r[0].split('/').pop()]), on, s), `${p.n} ${l.length} anim.zip`]; }
  const U = l.map((u) => m.u[u.i]); if (U.length === 1) return [await pack(U[0].k, U[0].f.map(([i, n]) => [m.f[i], n]), on, s), U[0].k + '.zip'];
  const co = new Set(); return [await pack(p.n, U.flatMap((u, x) => { let k = u.k; if (co.has(k)) k += ' ' + (l[x].g || x).replace(/[\\/:*?"<>|]/g, ' '); while (co.has(k)) k += '_'; co.add(k); return u.f.map(([i, n]) => [m.f[i], k + '/' + n]); }), on, s), `${p.n} ${l.length} con.zip`]; }); }
const duoi = (f) => f.split('.').pop().toLowerCase(), anh = async (p, u) => { try { const m = await info(p), r = m.f[m.u[u.i].a]; if (r && /^(png|jpe?g|webp)$/.test(duoi(r[0]))) return await file(r, 'image/' + duoi(r[0]).replace('jpg', 'jpeg')); } catch (e) { console.warn(e); } const r = await fetch(src(p, u)); if (!r.ok) throw new Error(r.status); return r.blob(); };
const png = async (b) => { if (b.type === 'image/png') return b; const i = await createImageBitmap(b), c = new OffscreenCanvas(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c.convertToBlob({ type: 'image/png' }); };
function taiAnh(l) { if (!l.length) return; const p = P; tai(p, `Ảnh ${dem(l)}`, async (on, s) => { const m = await info(p); if (l.length === 1) return [await png(await anh(p, l[0])), (m.u[l[0].i].a != null ? m.f[m.u[l[0].i].a][0].split('/').pop().replace(/\.\w+$/, '') : 'AVT_' + m.u[l[0].i].k) + '.png'];
  const co = l.map((u) => m.f[m.u[u.i].a]).filter(Boolean); if (!co.length) throw new Error('khong co anh'); const t = new Set(); return [await pack(p.n + ' Avatar', co.map((r) => { let n = r[0].split('/').pop(); while (t.has(n)) n = '_' + n; t.add(n); return [r, n]; }), on, s), `${p.n} ${co.length} ảnh.zip`]; }); }
async function ghep(p, l) { const B = await Promise.all(l.map(async (u) => createImageBitmap(await anh(p, u)))), T = l.length > 30 ? 256 : 512, n = Math.ceil(Math.sqrt(l.length)), c = new OffscreenCanvas(n * T, Math.ceil(l.length / n) * T), g = c.getContext('2d'); B.forEach((b, i) => { const k = Math.min(T / b.width, T / b.height) * .94, w = b.width * k, h = b.height * k; g.drawImage(b, i % n * T + (T - w) / 2, Math.floor(i / n) * T + (T - h) / 2, w, h); }); return c.convertToBlob({ type: 'image/png' }); }
const ghi = async (b, t) => { if (!navigator.clipboard || !window.ClipboardItem) { toast('Trình duyệt này không copy được ảnh, dùng Tải ảnh'); return false; } toast('Đang copy ảnh'); try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); toast(t); return true; } catch (e) { console.warn(e); toast('Không copy được ảnh, thử lại hoặc dùng Tải ảnh'); return false; } };
const copy1 = (u) => ghi(anh(P, u).then(png), `Đã copy ảnh ${u.n}, dán bằng Ctrl+V`), copyGhep = (l) => ghi(ghep(P, l), `Đã copy ${l.length} ảnh ghép 1 tấm, dán bằng Ctrl+V`);
async function copyTiep() { const c = cq; if (!c) return; if (await copy1(c.l[c.i]) && cq === c) { c.i++; if (c.i >= c.l.length) cq = null; } dock(); }
function copyAnh(e) { if (cq) return copyTiep(); const l = chon(); if (l.length < 2) return l[0] && copy1(l[0]); const r = e.currentTarget.getBoundingClientRect(); menu(r.left, r.top - 104, [['copy', `Ghép ${l.length} ảnh vào 1 tấm`, () => copyGhep(l)], ['img', 'Từng ảnh một', () => { cq = { l, i: 0 }; copyTiep(); }]]); }
function dock() { const l = chon(); DK.hidden = !l.length || H.hidden === false; if (!l.length) cq = null; $('b', DK).textContent = 'Đã chọn ' + dem(l); $$('[data-pet]', DK).forEach((b) => { b.hidden = !isPet(); }); $('#dkc span').textContent = cq ? `Copy ảnh ${cq.i + 1}/${cq.l.length}` : 'Copy ảnh'; const z = l.reduce((s, u) => s + (u.y || 0), 0); $('#dkz').textContent = z ? mb(z) : ''; for (const c of $$('.card', G)) { const on = sel.has(c.dataset.id); c.classList.toggle('on', on); $('.ck', c)?.setAttribute('aria-pressed', on); } }
function bam(id, e) { cq = null; const l = items().map((u) => u.i); if (e.shiftKey && last && l.includes(last)) { const [a, b] = [l.indexOf(last), l.indexOf(id)].sort((x, y) => x - y); l.slice(a, b + 1).forEach((i) => sel.add(i)); } else if (!sel.delete(id)) sel.add(id); last = id; dock(); }
const boChon = () => { sel.clear(); last = cq = null; dock(); };
const MN = $('#cmenu'); function menu(x, y, l) { MN.innerHTML = l.map(([k, t]) => `<button type="button" role="menuitem">${ic(k)}${esc(t)}</button>`).join(''); [...MN.children].forEach((b, i) => { b.onclick = () => { MN.classList.remove('show'); l[i][2](); }; }); MN.classList.add('show'); const r = MN.getBoundingClientRect(); MN.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + 'px'; MN.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + 'px'; }
addEventListener('pointerdown', (e) => { if (!e.target.closest('#cmenu')) MN.classList.remove('show'); }); addEventListener('scroll', () => MN.classList.remove('show'), true);
$('#dkt').onclick = () => taiCon(chon()); $('#dka').onclick = () => taiAnh(chon()); $('#dkc').onclick = copyAnh; $('#dkx').onclick = boChon; $('#dkl').onclick = () => { items().forEach((u) => sel.add(u.i)); dock(); };
G.addEventListener('contextmenu', (e) => { const c = e.target.closest('.card'); if (!c) return; e.preventDefault(); const u = tim(c.dataset.id), l = sel.has(u.i) && sel.size > 1 ? chon() : [u], n = l.length > 1 ? ` ${dem(l)}` : ''; menu(e.clientX, e.clientY, [['cube', 'Xem 3D', () => open(u)], ...(isPet() ? [['copy', l.length > 1 ? `Copy ${l.length} ảnh, ghép 1 tấm` : 'Copy ảnh', () => l.length > 1 ? copyGhep(l) : copy1(u)], ['img', 'Tải ảnh' + n, () => taiAnh(l)], ['dl', 'Tải' + (n || ' cả con'), () => taiCon(l)]] : [['dl', 'Tải FBX' + n, () => taiCon(l)]])]); });
addEventListener('keydown', (e) => { if (!P || box?.on || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) || $('dialog[open]')) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && isPet() && sel.size && !String(getSelection())) { e.preventDefault(); const l = chon(); cq ? copyTiep() : l.length > 1 ? copyGhep(l) : copy1(l[0]); } else if (e.key === 'Escape' && sel.size) boChon(); });
const tim = (id) => (isPet() ? P.u : P.q).find((u) => u.i === id);
// ---- thao tac ----
const HD = $('#hd'); $('#hb').onclick = () => HD.showModal(); HD.onclick = (e) => { if (e.target === HD || e.target.closest('.v3x')) HD.close(); };
$('#who').innerHTML = CH.map((c) => `<option value="${c.id}">${esc(c.n)}</option>`).join(''); $('#who').value = who; $('#who').onchange = (e) => pick(+e.target.value);
$('#tab').onclick = (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (t && t !== tab) location.hash = P.i + (t === 'q' ? '/nguoi' : ''); };
$('#view').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b && b.dataset.v !== view) setView(b.dataset.v); };
$('#zones').onclick = (e) => { const b = e.target.closest('[data-z]'); if (!b) return; zone = b.dataset.z; bars(); show(false); };
$('#runs').onclick = (e) => { const b = e.target.closest('[data-r]'); if (!b) return; clip = b.dataset.r; $$('#runs .chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); g3?.run?.(); ln?.clip(clip); };
G.onclick = (e) => { const c = e.target.closest('.card'); if (!c) return; const u = tim(c.dataset.id), k = e.target.closest('[data-a]')?.dataset.a; if (k === 'sel' || !k && (e.ctrlKey || e.metaKey || e.shiftKey)) bam(u.i, e); else if (k === 'zip') taiCon([u]); else if (k === 'copy') copy1(u); else if (k === 'img') taiAnh([u]); else open(u); };
G.onkeydown = (e) => { if (e.target.classList.contains('card') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.key === ' ' ? bam(e.target.dataset.id, e) : open(tim(e.target.dataset.id)); } };
L.addEventListener('grab', () => { if (spin) { spin = false; $('[data-l=spin]', L)?.setAttribute('aria-pressed', false); } }); L.onclick = (e) => { const b = e.target.closest('[data-l]'); if (!b || !ln) return; if (b.dataset.l === 'fit') ln.fit(); else if (b.dataset.l === 'full') document.fullscreenElement ? document.exitFullscreen() : L.requestFullscreen?.().catch(() => toast('Trình duyệt không cho mở toàn màn hình')); else { spin = !spin; ln.spin(spin); b.setAttribute('aria-pressed', spin); } };
let qt = 0; Q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => P ? show(false) : home(), 140); };
const S = $('#sz'), size = () => G.style.setProperty('--s', S.value + 'px'); S.value = get('duan_sz', 200); size(); S.oninput = () => { size(); put('duan_sz', S.value); };
addEventListener('hashchange', route); route();
window.__d = { D, get g3() { return g3; }, get ln() { return ln; }, get box() { return box; }, get P() { return P; } };
