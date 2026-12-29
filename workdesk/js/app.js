/* 工作台：选类型 → 选上班方式 → 一次看一个职位。
   职位在 data/jobs.json；标记、备注、设置只存在这台手机。 */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const ic = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  back: ic('<path d="M15 5l-7 7 7 7"/>'), next: ic('<path d="M9 5l7 7-7 7"/>'),
  home: ic('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>'),
  pin: ic('<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  pay: ic('<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.5"/>'),
  cap: ic('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c3 2.500 9 2.500 12 0v-4.500"/>'),
  chat: ic('<path d="M4 5h16v11H10l-5 4v-4H4z"/>'), out: ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>')
};
/* 每一类一张小插图 */
const art = b => `<svg class="art" viewBox="0 0 120 100" aria-hidden="true">${b}</svg>`;
const ART = {
  fullstack: art('<rect x="8" y="14" width="86" height="66" rx="9" fill="#fff"/><path d="M8 23a9 9 0 0 1 9-9h68a9 9 0 0 1 9 9v7H8z" fill="#15161c"/><circle cx="18" cy="22" r="2.600" fill="#ff9b7d"/><circle cx="26" cy="22" r="2.600" fill="#ffc93c"/><circle cx="34" cy="22" r="2.600" fill="#8fe3c4"/><rect x="17" y="39" width="30" height="30" rx="5" fill="#ffc93c"/><rect x="54" y="39" width="31" height="6" rx="3" fill="#c9cede"/><rect x="54" y="50" width="22" height="6" rx="3" fill="#c9cede"/><rect x="74" y="44" width="36" height="52" rx="8" fill="#15161c"/><rect x="78" y="50" width="28" height="40" rx="3" fill="#ff9b7d"/><rect x="83" y="77" width="18" height="7" rx="3.500" fill="#fff"/>'),
  ai: art('<path d="M60 26V13" stroke="#15161c" stroke-width="5"/><circle cx="60" cy="11" r="6" fill="#ff7a59"/><rect x="24" y="26" width="72" height="56" rx="18" fill="#15161c"/><rect x="33" y="37" width="54" height="29" rx="12" fill="#fff"/><circle cx="48" cy="51" r="6" fill="#2b4df0"/><circle cx="72" cy="51" r="6" fill="#2b4df0"/><rect x="13" y="44" width="8" height="20" rx="4" fill="#ff7a59"/><rect x="99" y="44" width="8" height="20" rx="4" fill="#ff7a59"/>'),
  ops: art('<rect x="20" y="12" width="78" height="25" rx="7" fill="#15161c"/><rect x="20" y="41" width="78" height="25" rx="7" fill="#fff"/><rect x="20" y="70" width="78" height="25" rx="7" fill="#15161c"/><circle cx="33" cy="24.500" r="4" fill="#8fe3c4"/><circle cx="46" cy="24.500" r="4" fill="#ffc93c"/><circle cx="33" cy="53.500" r="4" fill="#2b4df0"/><circle cx="46" cy="53.500" r="4" fill="#ff7a59"/><circle cx="33" cy="82.500" r="4" fill="#8fe3c4"/><path d="M64 24.500h22M64 82.500h22" stroke="#6a6e80" stroke-width="5" stroke-linecap="round"/><path d="M64 53.500h22" stroke="#c9cede" stroke-width="5" stroke-linecap="round"/>'),
  data: art('<rect x="18" y="56" width="19" height="38" rx="5" fill="#fff"/><rect x="43" y="38" width="19" height="56" rx="5" fill="#15161c"/><rect x="68" y="48" width="19" height="46" rx="5" fill="#fff"/><rect x="93" y="22" width="19" height="72" rx="5" fill="#15161c"/><path d="M26 40l26-19 26 10 24-20" fill="none" stroke="#2b4df0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
  software: art('<rect x="16" y="16" width="90" height="62" rx="9" fill="#15161c"/><path d="M42 36L30 47l12 11M80 36l12 11-12 11M66 32L56 62" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 80h110l-7 12H13z" fill="#2b4df0"/>'),
  qa: art('<rect x="20" y="10" width="62" height="82" rx="9" fill="#fff"/><path d="M31 29l5 5 9-10M31 50l5 5 9-10" fill="none" stroke="#2b4df0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M53 30h18M53 51h12" stroke="#c9cede" stroke-width="6" stroke-linecap="round"/><path d="M91 80l14 14" stroke="#15161c" stroke-width="10" stroke-linecap="round"/><circle cx="79" cy="67" r="18" fill="#ffc93c" stroke="#15161c" stroke-width="7"/>')
};
ART.all = art('<rect x="30" y="40" width="32" height="32" rx="9" fill="#ffc93c"/><rect x="68" y="40" width="32" height="32" rx="9" fill="#8fe3c4"/><rect x="30" y="78" width="32" height="32" rx="9" fill="#ff9b7d"/><rect x="68" y="78" width="32" height="32" rx="9" fill="#a8dbff"/>');

/* 状态 */
let D = null, CATS = [], hops = 0, evt = null, noteT, toastT;
let marks = load('wd.marks', {});
const set = Object.assign({ km: 20 }, load('wd.settings', {}));
const ST = { saved: '想投', applied: '已投', interview: '面试中', offer: 'Offer', rejected: '没下文', nope: '不考虑' };
const st = id => marks[id]?.status || '';
function mark(id, p) {
  const m = { status: '', note: '', at: 0, ...marks[id], ...p };
  if (!m.status && !m.note) delete marks[id]; else marks[id] = m;
  save('wd.marks', marks);
}
/* 排序：距离 > 上班方式 > 华语 > 薪资 > 评价 */
function score(j) {
  const r = j.mode === 'remote', n = j.reviews || 0;
  return Math.round(35 * (r || j.km <= 10 ? 1 : 1 - .6 * Math.min(1, (j.km - 10) / Math.max(1, set.km - 10)))
    + 25 * (r ? 1 : j.mode === 'hybrid' ? .6 : 0)
    + 20 * ({ strong: 1, medium: .6, weak: .1 }[j.zh] ?? .3)
    + 12 * (j.salMin ? Math.max(0, Math.min(1, ((j.salMin + j.salMax) / 2 - 2500) / 4500)) : .35)
    + 8 * (((j.rating || 0) * n + 16.5) / (n + 5) / 5));
}
const MODES = {
  remote: ['在家工作', '全远程，不用通勤', I.home, j => j.mode === 'remote'],
  near: ['离家近', () => `${set.km} 公里内，要到公司`, I.pin, j => j.mode !== 'remote' && j.km <= set.km],
  far: ['远一点也可以', () => `超过 ${set.km} 公里，多数在 Puchong、Subang`, I.pin, j => j.mode !== 'remote' && j.km > set.km]
};
const open = j => ['', 'saved'].includes(st(j.id));
const pool = (cat, m) => D.jobs.filter(j => open(j) && (cat === 'all' || j.cat === cat) && (!m || m === 'any' || MODES[m][3](j))).sort((a, b) => score(b) - score(a));
const catName = id => id === 'all' ? '全部类型' : CATS.find(c => c.id === id)?.name || '其他';

/* 文字 */
const co = s => s.replace(/\s*(Sdn\.?\s*Bhd\.?|Berhad|Pte\.?\s*Ltd\.?|Limited|Inc\.)/gi, '').trim();
const pay = j => j.salMin ? `RM ${j.salMin.toLocaleString()}${j.salMax > j.salMin ? '–' + j.salMax.toLocaleString() : ''}` : j.salNote && j.salNote !== '没写' ? j.salNote.split('，')[0] : '薪水没写';
const way = j => j.mode === 'remote' ? '在家工作' : (j.mode === 'hybrid' ? 'Hybrid，' : '') + `离家约 ${j.km} 公里`;
const exp = j => j.fitShort || { welcome: '收应届生', none: '没写要经验', mixed: '欢迎应届生', stretch: '可以试投' }[j.fresh];
const fit = j => { const s = score(j); return s >= 70 ? '很适合你' : s >= 50 ? '还不错' : '可以考虑'; };
const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const md = d => `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
const old = j => (Date.now() - date(j.posted)) / 864e5 > 21;
const head = (t = '') => `<div class="head"><button class="round" data-back aria-label="返回">${I.back}</button><b>${t}</b><span style="width:44px"></span></div>`;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), 1500); }

/* 1 选类型 */
function home() {
  const doing = D.jobs.filter(j => ['saved', 'applied', 'interview', 'offer'].includes(st(j.id)));
  return `<div class="home"><h1>想找哪一类工作？</h1><p class="lead">选一个，我带你看最适合的。</p>
    <div class="tiles">${CATS.map(c => `<a class="tile ${c.id}" href="#pick/${c.id}"><b>${esc(c.name)}</b><span>${pool(c.id).length} 个职位</span>${ART[c.id] || ''}</a>`).join('')}<a class="tile all" href="#pick/all"><b>还没想好</b><span>全部一起看</span>${ART.all}</a></div>
    ${doing.length ? `<a class="resume" href="#track"><span>继续上次的投递<small>${doing.length} 个职位在进行</small></span>${I.next}</a>` : ''}</div>`;
}
/* 2 选上班方式 */
function pick(cat) {
  const opt = (k, t, s, icon, n) => n ? `<a class="opt" href="#see/${cat}/${k}">${icon}<span><b>${t}</b><small>${s}</small></span><em>${n}</em></a>`
    : `<div class="opt off">${icon}<span><b>${t}</b><small>目前没有</small></span></div>`;
  return head() + `<div class="banner ${cat}"><b>${esc(catName(cat))}</b>${ART[cat] || ''}</div><h1 class="ask">想怎么上班？</h1>
    <div class="opts">${Object.entries(MODES).map(([k, [t, s, i]]) => opt(k, t, typeof s === 'function' ? s() : s, i, pool(cat, k).length)).join('')}</div>
    ${pool(cat).length ? `<a class="txt" href="#see/${cat}/any">都可以，全部看</a>` : ''}`;
}
/* 3 一次一个 */
function see(cat, m) {
  const list = pool(cat, m);
  if (!list.length) return head() + '<div class="state">这里的职位都看完了。</div><a class="btn pri" href="#home">选别的类型</a>';
  return head(`<span id="pos">1 / ${list.length}</span>`) + `<div class="bar" id="bar">${list.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
  <div class="deck" id="deck" tabindex="0" aria-label="左右滑动看职位">${list.map(j => `<article class="jc ${j.cat}">
    <div class="top"><span class="fit">${fit(j)}</span>${ART[j.cat] || ''}</div>
    <div class="in"><h2>${esc(j.title)}</h2><p class="co">${esc(co(j.company))}</p>
    <ul class="f"><li>${j.mode === 'remote' ? I.home : I.pin}<span>${esc(way(j))}</span></li><li>${I.pay}<span>${esc(pay(j))}</span></li>
      <li>${I.cap}<span class="${j.fresh === 'stretch' ? 'warn' : 'good'}">${esc(exp(j))}</span></li>
      ${['strong', 'medium'].includes(j.zh) ? `<li>${I.chat}<span>${j.zh === 'strong' ? '工作要用华语' : '华人或华资公司'}</span></li>` : ''}</ul>
    <p class="why">${esc(j.why)}。</p>
    <div class="acts"><a class="btn pri wide" href="#job/${encodeURIComponent(j.id)}">看详情</a>
      <button class="btn" data-m="nope" data-id="${esc(j.id)}" aria-pressed="false">不考虑</button><button class="btn" data-m="saved" data-id="${esc(j.id)}" aria-pressed="${st(j.id) === 'saved'}">想投</button></div></div></article>`).join('')}
    <article class="jc done"><h2>这一组看完了</h2><p>标了"想投"的都放在"我的投递"。</p><a class="btn pri" href="#track">看我想投的</a><a class="btn" href="#home">选别的类型</a></article></div>`;
}
/* 详情 */
function job(id) {
  const j = D.jobs.find(x => x.id === id);
  if (!j) return head() + '<div class="state">这个职位已经不在清单里，可能下架了。</div>';
  const b = (k, t) => `<button class="btn" data-m="${k}" data-id="${esc(id)}" aria-pressed="${st(id) === k}">${t}</button>`;
  return head() + `<div class="dt"><div class="banner ${j.cat}"><span class="fit">${fit(j)}</span>${ART[j.cat] || ''}</div>
    <h1>${esc(j.title)}</h1><p class="co">${esc(j.company)}</p>
    <div class="trio"><div><small>上班</small><b>${esc(way(j))}</b></div><div><small>薪水</small><b>${esc(pay(j))}</b></div><div><small>经验</small><b>${esc(exp(j))}</b></div></div>
    <h3>为什么适合你</h3><p>${esc(j.why)}。</p>
    <div class="risk"><h3>先留意</h3><p>${esc(j.risk)}。</p></div>
    <details><summary>更多资料${I.next}</summary><dl><dt>地点</dt><dd>${esc(j.area)}</dd><dt>经验要求</dt><dd>${esc(j.freshNote)}</dd>
      <dt>华语</dt><dd>${esc(j.zhNote || '广告没提到')}</dd><dt>公司评分</dt><dd>${j.rating ? `${j.rating.toFixed(1)} / 5，JobStreet ${j.reviews} 条评价` : 'JobStreet 没有足够评价'}</dd>
      <dt>会用到</dt><dd>${esc((j.stack || []).join('、') || '没写')}</dd><dt>刊登</dt><dd>${md(date(j.posted))}${old(j) ? '，超过 3 周，可能快截止' : ''}</dd><dt>匹配分数</dt><dd>${score(j)} / 100</dd></dl></details>
    <h3>我的进度</h3><div class="steps">${b('saved', '想投')}${b('applied', '已投')}${b('interview', '面试')}${b('offer', 'Offer')}</div><div class="minor">${b('rejected', '没下文')}${b('nope', '不考虑')}</div>
    <h3><label for="note">备注</label></h3><textarea id="note" data-id="${esc(id)}" placeholder="例如：1 月 5 日投了，下周跟进">${esc(marks[id]?.note)}</textarea></div>
    <div class="cta"><a class="btn pri" href="${esc(j.url)}" target="_blank" rel="noopener">去 ${esc(j.source)} 申请${I.out}</a></div>`;
}
/* 我的投递 */
function track() {
  const g = Object.entries({ interview: '面试中', offer: '拿到 Offer', applied: '已投，等回复', saved: '想投，还没投', rejected: '没下文', nope: '不考虑' }).map(([k, t]) => [t, D.jobs.filter(j => st(j.id) === k)]).filter(x => x[1].length);
  return `<div class="page"><h1>我的投递</h1>${g.length ? g.map(([t, l]) => `<h2>${t}</h2>${l.map(j => `<a class="r" href="#job/${encodeURIComponent(j.id)}"><i class="sq ${j.cat}">${ART[j.cat] || ''}</i><span><b>${esc(j.title)}</b><small>${esc(co(j.company))}${marks[j.id].at ? '，' + md(new Date(marks[j.id].at)) : ''}</small></span>${I.next}</a>`).join('')}`).join('')
    : '<div class="empty"><h3>还没有职位</h3><p>看职位时按"想投"，就会放在这里，之后一路记录到面试和 Offer。</p><a class="btn pri" href="#home">去找工作</a></div>'}</div>`;
}
/* 设置 */
function settings() {
  const inst = matchMedia('(display-mode: standalone)').matches;
  return `<div class="page"><h1>设置</h1><h2><label for="km">离家近：<span id="kmv">${set.km}</span> 公里内</label></h2><input id="km" type="range" min="10" max="35" value="${set.km}">
    ${inst ? '' : `<h2>装到手机</h2>${evt ? '<button class="btn pri" id="inst">安装</button>' : '<p class="lead">用 Chrome 打开，按右上角 ⋮，选"安装应用"或"加到主屏幕"。</p>'}`}
    <h2>职位资料</h2><p class="lead">${md(date(D.updated))}更新，共 ${D.jobs.length} 个。想更新就跟 Claude 说"更新职位"。</p>
    <details><summary>看过但没放进来的 ${D.excluded.length} 个${I.next}</summary>${D.excluded.map(x => `<a class="r" href="${esc(x.url)}" target="_blank" rel="noopener"><span><b>${esc(x.title)}</b><small>${esc(x.company)}：${esc(x.reason)}</small></span></a>`).join('')}</details>
    <details><summary>备份标记和备注${I.next}</summary><p class="lead">资料只存在这台手机，换手机前先复制。</p><div class="two"><button class="btn" id="exp">复制备份</button><button class="btn" id="imp">还原</button></div><textarea id="bk" style="margin:12px 0" aria-label="备份内容" placeholder="还原时把备份贴在这里"></textarea></details>
    <details><summary>怎么排序${I.next}</summary><p class="lead" style="padding-bottom:18px">照你给的顺序：离家距离 35 分，远程或 hybrid 25 分，华语环境 20 分，薪水 12 分，公司评价 8 分。远程的距离算满分。</p></details></div>`;
}

/* 路由 */
const parts = () => decodeURIComponent(location.hash.slice(1) || 'home').split('/');
const pos = {};
function route() {
  if (!D) return;
  const [p, a, b] = parts(), cat = a === 'all' || CATS.some(c => c.id === a) ? a : 'all';
  $('view').innerHTML = p === 'pick' ? pick(cat) : p === 'see' ? see(cat, MODES[b] ? b : 'any') : p === 'job' ? job(a) : p === 'track' ? track() : p === 'settings' ? settings() : home();
  document.body.classList.toggle('focus', ['pick', 'see', 'job'].includes(p));
  document.querySelectorAll('[data-nav]').forEach(x => x.classList.toggle('on', x.dataset.nav === (['track', 'settings'].includes(p) ? p : 'home')));
  scrollTo(0, 0);
  const deck = $('deck');
  if (deck) {
    const key = location.hash, cards = [...deck.children], n = cards.length - 1;
    const upd = () => {
      const i = cards.reduce((m, c, k) => Math.abs(c.offsetLeft - deck.scrollLeft - 20) < Math.abs(cards[m].offsetLeft - deck.scrollLeft - 20) ? k : m, 0);
      pos[key] = i; $('pos').textContent = i < n ? `${i + 1} / ${n}` : '看完了';
      [...$('bar').children].forEach((x, k) => x.classList.toggle('on', k <= i));
    };
    deck.addEventListener('scroll', upd, { passive: true });
    if (pos[key]) { deck.scrollLeft = cards[Math.min(pos[key], n)].offsetLeft - 20; upd(); }
  }
}
addEventListener('hashchange', () => { hops++; route(); });
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if ('back' in t.dataset) { if (hops > 0) { hops -= 2; history.back(); } else location.hash = parts()[0] === 'see' ? '#pick/' + parts()[1] : '#home'; return; }
  if (t.dataset.m) {
    const { m, id } = t.dataset, v = st(id) === m ? '' : m;
    mark(id, { status: v, at: v ? Date.now() : 0 });
    document.querySelectorAll('[data-m]').forEach(x => { if (x.dataset.id === id) x.setAttribute('aria-pressed', x.dataset.m === v); });
    toast(v ? '已标记：' + ST[v] : '已取消');
    const c = t.closest('.jc');
    if (c && v) setTimeout(() => c.nextElementSibling && $('deck')?.scrollTo({ left: c.nextElementSibling.offsetLeft - 20, behavior: 'smooth' }), 350);
    return;
  }
  if (t.id === 'inst' && evt) { evt.prompt(); evt.userChoice.finally(() => { evt = null; route(); }); }
  if (t.id === 'exp') { const s = JSON.stringify({ app: 'workdesk', v: 1, marks, settings: set }); $('bk').value = s; navigator.clipboard?.writeText(s).then(() => toast('备份已复制'), () => toast('请手动复制下面的内容')); }
  if (t.id === 'imp') { try { const o = JSON.parse($('bk').value); if (o.app !== 'workdesk' || !o.marks) throw 0; marks = o.marks; save('wd.marks', marks); if (o.settings?.km) { set.km = o.settings.km; save('wd.settings', set); } route(); toast('已还原'); } catch (x) { toast('备份内容不对'); } }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'km') { set.km = +t.value; $('kmv').textContent = set.km; save('wd.settings', set); }
  if (t.id === 'note') { const id = t.dataset.id, v = t.value; clearTimeout(noteT); noteT = setTimeout(() => mark(id, { note: v }), 300); }
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); evt = e; });
fetch('data/jobs.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { D = d; CATS = d.categories; route(); })
  .catch(() => { $('view').innerHTML = '<div class="state">读取不到资料，请连上网络后重新打开。</div>'; });
})();
