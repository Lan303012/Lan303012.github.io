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
Object.assign(ART, {
  security: art('<path d="M60 8l38 13v26c0 24-16 39-38 47-22-8-38-23-38-47V21z" fill="#15161c"/><path d="M60 19l28 10v18c0 18-11 29-28 36z" fill="#2b4df0"/><circle cx="60" cy="46" r="10" fill="#ffc93c"/><path d="M60 50v16" stroke="#ffc93c" stroke-width="8" stroke-linecap="round"/>'),
  ba: art('<rect x="42" y="10" width="38" height="24" rx="7" fill="#15161c"/><rect x="10" y="62" width="38" height="24" rx="7" fill="#fff"/><rect x="74" y="62" width="38" height="24" rx="7" fill="#2b4df0"/><path d="M61 34v14M29 62V48h64v14" fill="none" stroke="#15161c" stroke-width="5" stroke-linejoin="round"/><path d="M52 22h18" stroke="#ffc93c" stroke-width="5" stroke-linecap="round"/><path d="M20 74h18" stroke="#c9cede" stroke-width="5" stroke-linecap="round"/><path d="M84 74h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'),
  pm: art('<rect x="10" y="14" width="98" height="78" rx="10" fill="#fff"/><rect x="18" y="24" width="24" height="24" rx="5" fill="#2b4df0"/><rect x="18" y="54" width="24" height="16" rx="5" fill="#ffc93c"/><rect x="47" y="24" width="24" height="16" rx="5" fill="#15161c"/><rect x="47" y="46" width="24" height="30" rx="5" fill="#8fe3c4"/><rect x="76" y="24" width="24" height="36" rx="5" fill="#ff9b7d"/>')
});
ART.all = art('<rect x="30" y="40" width="32" height="32" rx="9" fill="#ffc93c"/><rect x="68" y="40" width="32" height="32" rx="9" fill="#8fe3c4"/><rect x="30" y="78" width="32" height="32" rx="9" fill="#ff9b7d"/><rect x="68" y="78" width="32" height="32" rx="9" fill="#a8dbff"/>');

/* 状态 */
const wide = matchMedia('(min-width:1000px)');
let undo, sel = '', at = 0, F = { q: '', sort: 'fit' };
let D = null, M = null, MY = [], BY = {}, CATS = [], MCATS = [], hops = 0, evt = null, noteT, toastT;
let marks = load('wd.marks', {});
const set = Object.assign({ km: 20, zh: false }, load('wd.settings', {}));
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
const catName = id => id === 'all' ? '全部类型' : [...MCATS, ...CATS].find(c => c.id === id)?.name || '其他';

/* 全马来西亚：不看距离 */
const REG = { remote: '在家工作', kl: '吉隆坡', selangor: '雪兰莪', penang: '槟城', johor: '柔佛', south: '马六甲、森美兰', north: '霹雳、吉打、玻璃市', east: '彭亨、登嘉楼、吉兰丹', borneo: '砂拉越、沙巴', other: '没写明地区' };
const regOf = j => j.region || (j.mode === 'remote' ? 'remote' : /Kuala Lumpur|KLCC|KL /.test(j.area) ? 'kl' : 'selangor');
const mscore = j => (j.mode === 'remote' ? 30 : j.mode === 'hybrid' ? 12 : 0) + (j.zh === 'strong' ? 25 : j.zh === 'medium' ? 8 : 0) + (j.salMin ? 5 + 25 * Math.max(0, Math.min(1, ((j.salMin + j.salMax) / 2 - 2500) / 4500)) : 6) + (j.fresh === 'welcome' ? 20 : j.fresh === 'mixed' ? 12 : 8) - (old(j) ? 8 : 0);
const mpool = (cat, reg) => MY.filter(j => open(j) && j.fresh !== 'stretch' && (!set.zh || j.zh === 'strong') && (cat === 'all' || j.cat === cat) && (!reg || reg === 'any' || regOf(j) === reg)).sort((a, b) => mscore(b) - mscore(a));
const seg = on => `<div class="seg"><a href="#home"${on ? '' : ' aria-current="page"'}>离家近和远程</a><a href="#my"${on ? ' aria-current="page"' : ''}>全马来西亚</a></div>`;
const zhBtn = () => `<button class="sw" data-zh role="switch" aria-checked="${set.zh}"><span><b>只看一定要会中文的</b><small>广告写明必须会华语</small></span><i></i></button>`;

/* 文字 */
const co = s => s.replace(/\s*(Sdn\.?\s*Bhd\.?|Berhad|Pte\.?\s*Ltd\.?|Limited|Inc\.)/gi, '').trim();
const pay = j => j.salMin ? `RM ${j.salMin.toLocaleString()}${j.salMax > j.salMin ? '–' + j.salMax.toLocaleString() : ''}` : j.salNote && j.salNote !== '没写' ? j.salNote.split('，')[0] : '薪水没写';
const way = j => j.mode === 'remote' ? '在家工作' : j.km == null ? (j.mode === 'hybrid' ? 'Hybrid，' : '') + j.area : (j.mode === 'hybrid' ? 'Hybrid，' : '') + `离家约 ${j.km} 公里`;
const exp = j => j.fitShort || { welcome: '收应届生', none: '没写要经验', mixed: '欢迎应届生', stretch: '可以试投' }[j.fresh];
const fit = j => { if (j.km == null && j.mode !== 'remote' || j.my) return REG[j.region]; const s = score(j); return s >= 70 ? '很适合你' : s >= 50 ? '还不错' : '可以考虑'; };
const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const md = d => `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
const old = j => (Date.now() - date(j.posted)) / 864e5 > 21;
const head = (t = '') => `<div class="head"><button class="round" data-back aria-label="返回">${I.back}</button><b>${t}</b><span style="width:44px"></span></div>`;
function toast(t, u) { undo = u; $('toast').innerHTML = esc(t) + (u ? '<button data-undo>撤销</button>' : ''); $('toast').classList.toggle('act', !!u); $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), u ? 5000 : 1500); }

/* 1 选类型 */
function home() {
  const doing = MY.filter(j => ['saved', 'applied', 'interview', 'offer'].includes(st(j.id)));
  return `<div class="home">${seg(0)}<h1>想找哪一类工作？</h1><p class="lead">选一个，我带你看最适合的。</p>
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
function see(cat, m, n = -1) {
  const all = n < 0 ? pool(cat, m) : mpool(cat, m), list = n < 0 ? all : all.slice(n * 10, n * 10 + 10), rest = n < 0 ? 0 : all.length - n * 10 - 10;
  if (!list.length) return head() + '<div class="state">这里的职位都看完了。</div><a class="btn pri" href="' + (n < 0 ? '#home' : '#my') + '">选别的类型</a>';
  return head(`<span id="pos">1 / ${list.length}</span>`) + `<div class="bar" id="bar">${list.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
  <div class="deck" id="deck" tabindex="0" aria-label="左右滑动看职位">${list.map(j => `<article class="jc ${j.cat}">
    <div class="top"><span class="fit">${fit(j)}</span>${ART[j.cat] || ''}</div>
    <div class="in"><h2>${esc(j.title)}</h2><p class="co">${esc(co(j.company))}</p>
    <ul class="f"><li>${j.mode === 'remote' ? I.home : I.pin}<span>${esc(way(j))}</span></li><li>${I.pay}<span>${esc(pay(j))}</span></li>
      <li>${I.cap}<span class="${j.fresh === 'stretch' ? 'warn' : 'good'}">${esc(exp(j))}</span></li>
      ${['strong', 'medium'].includes(j.zh) ? `<li>${I.chat}<span>${j.zh === 'strong' ? '必须会华语' : j.my ? '会华语加分' : '华人或华资公司'}</span></li>` : ''}</ul>
    ${j.why ? `<p class="why">${esc(j.why)}。</p>` : j.stack?.length ? `<p class="why">会用到 ${esc(j.stack.join('、'))}</p>` : ''}
    <div class="acts"><a class="btn pri wide" href="#job/${encodeURIComponent(j.id)}">看详情</a>
      <button class="btn" data-m="nope" data-id="${esc(j.id)}" aria-pressed="false">不考虑</button><button class="btn" data-m="saved" data-id="${esc(j.id)}" aria-pressed="${st(j.id) === 'saved'}">想投</button></div></div></article>`).join('')}
    <article class="jc done"><h2>${rest > 0 ? `还有 ${rest} 个` : '这一组看完了'}</h2><p>标了"想投"的都放在"我的投递"。</p>${rest > 0 ? `<a class="btn pri" href="#mysee/${cat}/${m}/${n + 1}">再看下一组</a><a class="btn" href="#track">看我想投的</a>` : '<a class="btn pri" href="#track">看我想投的</a>'}<a class="btn" href="${n < 0 ? '#home' : '#my'}">选别的类型</a></article></div>`;
}
/* 全马：选类型 → 选地区 → 一次一个，每组 10 个 */
function my() {
  const n = mpool('all').length;
  return `<div class="home">${seg(1)}<h1>${n} 个应届生能投</h1><p class="lead">全马的 IT 职位，不看距离，只留欢迎应届生，或没要求工作经验的。</p>${zhBtn()}
    <div class="tiles even">${MCATS.map(c => { const k = mpool(c.id).length; return k ? `<a class="tile ${c.id}" href="#mypick/${c.id}"><b>${esc(c.name)}</b><span>${k} 个职位</span>${ART[c.id] || ''}</a>` : `<div class="tile off"><b>${esc(c.name)}</b><span>目前没有</span></div>`; }).join('')}<a class="tile all" href="#mypick/all"><b>还没想好</b><span>全部一起看</span>${ART.all}</a></div>
    <a class="resume" href="#market"><span>全马 IT 市场有多大？<small>各类工作的总数，和要中文的数量</small></span>${I.next}</a></div>`;
}
function mypick(cat) {
  return head() + `<div class="banner ${cat}"><b>${esc(catName(cat))}</b>${ART[cat] || ''}</div><h1 class="ask">想在哪里工作？</h1>${zhBtn()}
    <div class="opts two">${Object.entries(REG).map(([k, t]) => { const n = mpool(cat, k).length; return n ? `<a class="opt" href="#mysee/${cat}/${k}"><span><b>${t}</b></span><em>${n}</em></a>` : `<div class="opt off"><span><b>${t}</b></span><em>0</em></div>`; }).join('')}</div>
    ${mpool(cat).length ? `<a class="txt" href="#mysee/${cat}/any">都可以，全部看</a>` : ''}`;
}
function market() {
  const top = Math.max(...M.market.map(x => x.total));
  return head() + `<div class="page"><h1>全马有 ${M.total.toLocaleString()} 个 IT 职位</h1><p class="lead">JobStreet 上所有年资的 IT 职位，${md(date(M.updated))}的数量。其中 ${M.zhTotal} 个广告提到华语。</p>
    <div class="mk">${[...M.market].sort((a, b) => b.total - a.total).map(x => `<div><b>${esc(x.name)}</b><em>${x.total}</em><span><i style="width:${x.total / top * 100}%"></i><i class="z" style="width:${x.zh / top * 100}%"></i></span><small>${x.zh ? `${x.zh} 个提到华语` : '没有提到华语的'}</small></div>`).join('')}</div>
    <h2 class="ask">应届生能投的，在哪些地区</h2>${(r => { const t = Math.max(...r.map(x => x[1])); return `<div class="mk">${r.map(([n, k, z]) => `<div><b>${n}</b><em>${k}</em><span><i style="width:${k / t * 100}%"></i><i class="z" style="width:${z / t * 100}%"></i></span><small>${z ? `${z} 个必须会华语` : '没有必须会华语的'}</small></div>`).join('')}</div>`; })(Object.entries(REG).map(([k, n]) => { const l = MY.filter(j => j.fresh !== 'stretch' && regOf(j) === k); return [n, l.length, l.filter(j => j.zh === 'strong').length]; }).sort((a, b) => b[1] - a[1]))}
    <p class="lead">上面的总数里，提到华语包括必须会和只是加分。大部分职位要工作经验。</p></div>`;
}

/* 详情 */
function job(id, pane) {
  const j = BY[id];
  if (!j) return head() + '<div class="state">这个职位已经不在清单里，可能下架了。</div>';
  const b = (k, t) => `<button class="btn" data-m="${k}" data-id="${esc(id)}" aria-pressed="${st(id) === k}">${t}</button>`;
  const prog = `<h3>我的进度</h3><div class="steps">${b('saved', '想投')}${b('applied', '已投')}${b('interview', '面试')}${b('offer', 'Offer')}</div><div class="minor">${b('rejected', '没下文')}${b('nope', '不考虑')}</div>`;
  return (pane ? '' : head()) + `<div class="dt"><div class="banner ${j.cat}"><span class="fit">${fit(j)}</span>${ART[j.cat] || ''}</div>
    <h1>${esc(j.title)}</h1><p class="co">${esc(j.company)}</p>
    <div class="trio"><div><small>上班</small><b>${esc(way(j))}</b></div><div><small>薪水</small><b>${esc(pay(j))}</b></div><div><small>经验</small><b>${esc(exp(j))}</b></div></div>
    ${pane ? prog : ''}${j.why ? `<h3>为什么适合你</h3><p>${esc(j.why)}。</p>` : j.stack?.length ? `<h3>会用到</h3><p>${esc(j.stack.join('、'))}</p>` : ''}
    ${j.risk ? `<div class="risk"><h3>先留意</h3><p>${esc(j.risk)}。</p></div>` : ''}
    <details${j.my || pane ? ' open' : ''}><summary>更多资料${I.next}</summary><dl><dt>地点</dt><dd>${esc(j.area)}</dd><dt>经验要求</dt><dd>${esc(j.freshNote)}</dd>
      <dt>华语</dt><dd>${esc(j.zhNote || '广告没提到')}</dd><dt>公司评分</dt><dd>${j.rating ? `${j.rating.toFixed(1)} / 5，JobStreet ${j.reviews} 条评价` : j.my ? '还没查' : 'JobStreet 没有足够评价'}</dd>
      <dt>会用到</dt><dd>${esc((j.stack || []).join('、') || '没写')}</dd><dt>刊登</dt><dd>${md(date(j.posted))}${old(j) ? '，超过 3 周，可能快截止' : ''}</dd>${j.my ? '' : `<dt>匹配分数</dt><dd>${score(j)} / 100</dd>`}</dl></details>
    ${pane ? '' : prog}
    <h3><label for="note">备注</label></h3><textarea id="note" data-id="${esc(id)}" placeholder="例如：1 月 5 日投了，下周跟进">${esc(marks[id]?.note)}</textarea></div>
    <div class="cta"><a class="btn pri" href="${esc(j.url)}" target="_blank" rel="noopener">去 ${esc(j.source)} 申请${I.out}</a></div>`;
}
/* 我的投递 */
function track() {
  const g = Object.entries({ interview: '面试中', offer: '拿到 Offer', applied: '已投，等回复', saved: '想投，还没投', rejected: '没下文', nope: '不考虑' }).map(([k, t]) => [t, MY.filter(j => st(j.id) === k)]).filter(x => x[1].length);
  return `<div class="page"><h1>我的投递</h1>${g.length ? g.map(([t, l]) => `<h2>${t}</h2>${l.map(j => `<a class="r" href="#job/${encodeURIComponent(j.id)}"><i class="sq ${j.cat}">${ART[j.cat] || ''}</i><span><b>${esc(j.title)}</b><small>${esc(co(j.company))}${marks[j.id].at ? '，' + md(new Date(marks[j.id].at)) : ''}</small></span>${I.next}</a>`).join('')}`).join('')
    : '<div class="empty"><h3>还没有职位</h3><p>看职位时按"想投"，就会放在这里，之后一路记录到面试和 Offer。</p><a class="btn pri" href="#home">去找工作</a></div>'}</div>`;
}
/* 设置 */
function settings() {
  const inst = matchMedia('(display-mode: standalone)').matches;
  return `<div class="page"><h1>设置</h1><h2><label for="km">离家近：<span id="kmv">${set.km}</span> 公里内</label></h2><input id="km" type="range" min="10" max="35" value="${set.km}">
    ${inst ? '' : `<h2>装到手机</h2>${evt ? '<button class="btn pri" id="inst">安装</button>' : '<p class="lead">用 Chrome 打开，按右上角 ⋮，选"安装应用"或"加到主屏幕"。</p>'}`}
    <h2>职位资料</h2><p class="lead">${md(date(D.updated))}更新，离家近和远程 ${D.jobs.length} 个，全马 ${MY.length} 个。想更新就跟 Claude 说"更新职位"。</p>
    <details><summary>看过但没放进来的 ${D.excluded.length} 个${I.next}</summary>${D.excluded.map(x => `<a class="r" href="${esc(x.url)}" target="_blank" rel="noopener"><span><b>${esc(x.title)}</b><small>${esc(x.company)}：${esc(x.reason)}</small></span></a>`).join('')}</details>
    <details><summary>备份标记和备注${I.next}</summary><p class="lead">标记只存在这个浏览器，手机和电脑不会自动同步。要搬过去，就在这边复制，到另一边还原。</p><div class="two"><button class="btn" id="exp">复制备份</button><button class="btn" id="imp">还原</button></div><textarea id="bk" style="margin:12px 0" aria-label="备份内容" placeholder="还原时把备份贴在这里"></textarea></details>
    <details><summary>怎么排序${I.next}</summary><p class="lead" style="padding-bottom:18px">照你给的顺序：离家距离 35 分，远程或 hybrid 25 分，华语环境 20 分，薪水 12 分，公司评价 8 分。远程的距离算满分。</p></details></div>`;
}

/* 电脑版：筛选、清单、详情在同一个画面 */
const TS = { any: '全部', interview: '面试中', offer: 'Offer', applied: '已投', saved: '想投', rejected: '没下文', nope: '不考虑' };
const tpool = k => MY.filter(j => k === 'any' ? st(j.id) && st(j.id) !== 'nope' : st(j.id) === k).sort((a, b) => (marks[b.id].at || 0) - (marks[a.id].at || 0));
const scope = () => { const [p, a, b] = parts(), s = p === 'track' ? 'track' : p.startsWith('my') ? 'my' : 'near';
  return s === 'track' ? { s, area: TS[a] ? a : 'any' } : { s, cat: (s === 'my' ? MCATS : CATS).some(c => c.id === a) ? a : 'all', area: (s === 'my' ? REG : MODES)[b] ? b : 'any' }; };
const dpool = ({ s, cat, area }) => s === 'track' ? tpool(area) : s === 'my' ? mpool(cat, area) : pool(cat, area);
function dlist() {
  const q = F.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const l = dpool(scope()).filter(j => { const t = [j.title, j.company, j.area, ...(j.stack || [])].join(' ').toLowerCase(); return q.every(w => t.includes(w)); });
  return F.sort === 'pay' ? l.sort((a, b) => (b.salMax || 0) - (a.salMax || 0)) : F.sort === 'new' ? l.sort((a, b) => b.posted.localeCompare(a.posted)) : l;
}
function desk() {
  const c = scope(), base = c.s === 'my' ? '#mysee/' : '#see/';
  const row = (href, t, n, on, dot = '') => `<a data-go href="${href}"${on ? ' aria-current="true"' : ''}${n ? '' : ' class="nil"'}>${dot}<span>${esc(t)}</span><em>${n}</em></a>`;
  const n = (cat, area) => dpool({ s: c.s, cat, area }).length;
  const areas = c.s === 'my' ? Object.entries(REG) : Object.entries(MODES).map(([k, [t]]) => [k, k === 'near' ? `${set.km} 公里内` : k === 'far' ? `超过 ${set.km} 公里` : t]);
  return `<div class="desk"><aside id="flt" aria-label="筛选">${c.s === 'track' ? `<h1>我的投递</h1><h2>进度</h2>${Object.entries(TS).map(([k, t]) => row('#track/' + k, t, tpool(k).length, k === c.area)).join('')}`
    : `<div class="seg"><a data-go href="#see/${CATS.some(x => x.id === c.cat) ? c.cat : 'all'}/any"${c.s === 'near' ? ' aria-current="page"' : ''}>近和远程</a><a data-go href="#mysee/${c.cat}/any"${c.s === 'my' ? ' aria-current="page"' : ''}>全马</a></div>
    ${c.s === 'my' ? zhBtn() : ''}<h2>类型</h2>${row(`${base}all/${c.area}`, '全部', n('all', c.area), c.cat === 'all', '<i class="dot all"></i>')}${(c.s === 'my' ? MCATS : CATS).map(x => row(`${base}${x.id}/${c.area}`, x.name, n(x.id, c.area), x.id === c.cat, `<i class="dot ${x.id}"></i>`)).join('')}
    <h2>${c.s === 'my' ? '地区' : '上班方式'}</h2>${row(`${base}${c.cat}/any`, '全部', n(c.cat, 'any'), c.area === 'any')}${areas.map(([k, t]) => row(`${base}${c.cat}/${k}`, t, n(c.cat, k), k === c.area)).join('')}`}</aside>
  <section class="mid" aria-label="职位清单"><div class="tools"><input id="q" type="search" value="${esc(F.q)}" placeholder="搜职位、公司或技术" aria-label="搜职位、公司或技术">
    <div class="line"><b id="cnt" role="status"></b><select id="sort" aria-label="排序">${Object.entries({ fit: c.s === 'track' ? '最近更新' : '最适合', pay: '薪水高到低', new: '最新刊登' }).map(([k, t]) => `<option value="${k}"${F.sort === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <div id="dl"></div></section><section id="dd" aria-label="职位详情"></section></div>`;
}
function paint(focus) {
  const l = dlist(), box = $('dl'), y = box.scrollTop, track = scope().s === 'track';
  let i = l.findIndex(j => j.id === sel);
  if (i < 0) i = Math.min(at, l.length - 1);
  at = Math.max(0, i); const was = $('dd').dataset.id; sel = l[i]?.id || '';
  $('cnt').textContent = `${l.length} 个职位`;
  box.innerHTML = l.map(j => `<button class="it ${j.cat}" data-sel="${esc(j.id)}"${j.id === sel ? ' aria-current="true"' : ''}><i></i><span><b>${esc(j.title)}</b><small>${esc(co(j.company))}</small><small>${esc(way(j))}</small>
    <span class="pay"><strong${j.salMin ? '' : ' class="no"'}>${esc(pay(j))}</strong>${track || st(j.id) ? `<u class="k">${ST[st(j.id)]}</u>` : ''}${j.zh === 'strong' ? '<u>要会华语</u>' : ''}</span></span></button>`).join('')
    || `<div class="state">${F.q ? '找不到，换个词试试。' : track ? '这里还没有职位。看职位时按"想投"，就会放进来。' : '没有符合的职位，换个条件看看。'}</div>`;
  box.scrollTop = y;
  $('dd').innerHTML = sel ? job(sel, true) : ''; $('dd').dataset.id = sel;
  if (was !== sel) $('dd').scrollTop = 0;
  const cur = box.querySelector('[aria-current]');
  if (cur) { const a = cur.offsetTop - box.offsetTop; if (a < box.scrollTop) box.scrollTop = a - 8; else if (a + cur.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = a + cur.offsetHeight - box.clientHeight + 8; if (focus) cur.focus({ preventScroll: true }); }
}
function setMark(id, m) {
  const old = marks[id] && { ...marks[id] }, v = st(id) === m ? '' : m;
  mark(id, { status: v, at: v ? Date.now() : 0 });
  toast(v ? '已标记：' + ST[v] : '已取消', wide.matches && (() => { if (old) marks[id] = old; else delete marks[id]; save('wd.marks', marks); sel = id; route(); }));
  return v;
}

/* 路由 */
const parts = () => decodeURIComponent(location.hash.slice(1) || 'home').split('/');
const pos = {};
function route() {
  if (!D) return;
  const [p, a, b, g] = parts(), cat = a === 'all' || [...CATS, ...MCATS].some(c => c.id === a) ? a : 'all';
  document.body.classList.remove('still');
  const isDesk = wide.matches && ['pick', 'see', 'mypick', 'mysee', 'track'].includes(p);
  document.body.classList.toggle('desktop', isDesk);
  if (isDesk) {
    const y = $('flt')?.scrollTop || 0, key = scope().s + scope().cat + scope().area;
    if (F.key !== key) { if (F.key) sel = ''; F.key = key; at = 0; if ($('dl')) $('dl').scrollTop = 0; }
    document.body.classList.toggle('still', !!$('flt')); document.body.classList.remove('focus');
    const ly = $('dl')?.scrollTop || 0;
    $('view').innerHTML = desk(); paint(); $('flt').scrollTop = y; if (ly) $('dl').scrollTop = ly;
    document.querySelectorAll('[data-nav]').forEach(x => x.classList.toggle('on', x.dataset.nav === (p === 'track' ? p : 'home')));
    return;
  }
  $('view').innerHTML = p === 'my' ? my() : p === 'market' ? market() : p === 'mypick' ? mypick(cat) : p === 'mysee' ? see(cat, REG[b] ? b : 'any', +g || 0) : p === 'pick' ? pick(cat) : p === 'see' ? see(cat, MODES[b] ? b : 'any') : p === 'job' ? job(a) : p === 'track' ? track() : p === 'settings' ? settings() : home();
  document.body.classList.toggle('focus', ['pick', 'see', 'job', 'mypick', 'mysee', 'market'].includes(p));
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
wide.addEventListener('change', route);
document.addEventListener('keydown', e => {
  if (!$('dl') || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('textarea,select')) return;
  const inQ = e.target.id === 'q', d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (d) { const l = dlist(), i = Math.max(0, Math.min(l.length - 1, l.findIndex(j => j.id === sel) + d)); if (!l.length) return; e.preventDefault(); sel = l[i].id; paint(!inQ); }
  else if (!inQ && e.key === '/') { e.preventDefault(); $('q').focus(); }
});
document.addEventListener('click', e => {
  const go = e.target.closest('a[data-go]');
  if (go && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); const h = go.getAttribute('href'); if (location.hash !== h) { hops--; location.replace(h); } return; }
  const t = e.target.closest('button'); if (!t) return;
  if ('undo' in t.dataset) { const u = undo; $('toast').classList.remove('show'); u?.(); return; }
  if (t.dataset.sel) { sel = t.dataset.sel; paint(true); return; }
  if ('back' in t.dataset) { if (hops > 0) { hops -= 2; history.back(); } else { const [p, a] = parts(); location.hash = p === 'see' ? '#pick/' + a : p === 'mysee' ? '#mypick/' + a : ['mypick', 'market'].includes(p) ? '#my' : '#home'; } return; }
  if ('zh' in t.dataset) { set.zh = !set.zh; save('wd.settings', set); const y = scrollY; route(); document.body.classList.add('still'); scrollTo(0, y); document.querySelector('[data-zh]')?.focus({ preventScroll: true }); return; }
  if (t.dataset.m) {
    const { m, id } = t.dataset, nt = $('note');
    if (nt?.dataset.id === id) { clearTimeout(noteT); mark(id, { note: nt.value }); }
    const v = setMark(id, m);
    if ($('dl')) { route(); document.querySelector(`#dd [data-m="${m}"]`)?.focus({ preventScroll: true }); return; }
    document.querySelectorAll('[data-m]').forEach(x => { if (x.dataset.id === id) x.setAttribute('aria-pressed', x.dataset.m === v); });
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
  if (t.id === 'q') { F.q = t.value; at = 0; paint(); }
  if (t.id === 'sort') { F.sort = t.value; sel = ''; at = 0; $('dl').scrollTop = 0; paint(); }
  if (t.id === 'km') { set.km = +t.value; $('kmv').textContent = set.km; save('wd.settings', set); }
  if (t.id === 'note') { const id = t.dataset.id, v = t.value; clearTimeout(noteT); noteT = setTimeout(() => mark(id, { note: v }), 300); }
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); evt = e; });
const get = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); });
Promise.all([get('data/jobs.json'), get('data/my.json')]).then(([d, m]) => {
  D = d; M = m; CATS = d.categories; MCATS = m.categories;
  const has = new Set(d.jobs.map(j => j.id));
  MY = [...d.jobs, ...m.jobs.filter(j => !has.has(j.id)).map(j => ({ ...j, my: true }))];
  BY = Object.fromEntries(MY.map(j => [j.id, j])); route();
}).catch(() => { $('view').innerHTML = '<div class="state">读取不到资料，请连上网络后重新打开。</div>'; });
})();
