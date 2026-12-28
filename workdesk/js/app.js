/* 工作台：求职模块
   资料在 data/jobs.json（由 Claude 更新）；你的标记、备注和设置只存在这台手机的浏览器里。 */
(() => {
'use strict';

/* ---------- 工具 ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const ICON = {
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-6 8 6v8H4z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></svg>',
  hybrid: '<svg viewBox="0 0 24 24"><path d="M3 12h7M14 12h7M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  gig: '<svg viewBox="0 0 24 24"><path d="M4 7h16v12H4z"/><path d="M8 11h8M8 15h5"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/></svg>'
};

/* ---------- 状态 ---------- */
const S = {
  data: null,
  marks: load('wd.marks', {}),           // { jobId: {status, note, at} }
  set: Object.assign({ km: 20 }, load('wd.settings', {})),
  f: Object.assign({ q: '', fs: false, rem: false, zh: false }, load('wd.filters', {})),
  track: 'active',
  installEvt: null
};
const saveMarks = () => save('wd.marks', S.marks);
const saveSet = () => save('wd.settings', S.set);
const saveF = () => save('wd.filters', { fs: S.f.fs, rem: S.f.rem, zh: S.f.zh });

const STATUS = [
  ['saved', '想投'], ['applied', '已投'], ['interview', '面试中'],
  ['offer', '拿到 Offer'], ['rejected', '没下文 / 被拒'], ['nope', '不考虑']
];
const STATUS_NAME = Object.fromEntries(STATUS);
const OPEN_ST = ['', 'saved'];            // 还在职位列表里的状态
const st = id => S.marks[id]?.status || '';

/* ---------- 评分 ---------- */
const W = { loc: 35, mode: 25, zh: 20, sal: 12, rate: 8 };
const WL = { loc: '离家距离', mode: '上班方式', zh: '华语环境', sal: '薪资', rate: '公司评价' };
const ZH = { strong: '强', medium: '中', weak: '弱', unknown: '未知' };
const ZHS = { strong: 1, medium: .6, weak: .1, unknown: .3 };

function score(j) {
  const max = S.set.km, p = {};
  p.loc = j.mode === 'remote' ? 1 : (j.km <= 10 ? 1 : 1 - .6 * Math.min(1, (j.km - 10) / Math.max(1, max - 10)));
  p.mode = j.mode === 'remote' ? 1 : j.mode === 'hybrid' ? .6 : 0;
  p.zh = ZHS[j.zh] ?? .3;
  p.sal = j.salMin ? Math.max(0, Math.min(1, ((j.salMin + j.salMax) / 2 - 2500) / 4500)) : .35;
  const n = j.reviews || 0;
  p.rate = ((j.rating || 0) * n + 3.3 * 5) / (n + 5) / 5;
  const pts = {}; let t = 0;
  for (const k in W) { pts[k] = p[k] * W[k]; t += pts[k]; }
  return { t: Math.round(t), pts };
}
const inRange = j => j.mode === 'remote' || j.km <= S.set.km;

/* ---------- 显示用的文字 ---------- */
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysSince = s => Math.round((today() - parseD(s)) / 864e5);
const fmtD = s => { const d = parseD(s); return `${d.getMonth() + 1} 月 ${d.getDate()} 日`; };
const agoText = n => n <= 0 ? '今天' : n === 1 ? '昨天' : n < 7 ? `${n} 天前` : n < 30 ? `${Math.floor(n / 7)} 周前` : `${Math.floor(n / 30)} 个月前`;
const k = n => (n % 1000 === 0 ? n / 1000 : (n / 1000).toFixed(1)) + 'k';
const salShort = j => j.salMin ? `RM${k(j.salMin)}–${k(j.salMax)}` : (j.salNote && j.salNote !== '没写' ? j.salNote.split('，')[0] : '');
const salFull = j => j.salMin ? `RM${j.salMin.toLocaleString()} – ${j.salMax.toLocaleString()}` : (j.salNote && j.salNote !== '没写' ? j.salNote : '广告没写');

function fit(j) {
  const map = { welcome: ['收应届生', 'good'], none: ['没写年资', 'good'], mixed: ['欢迎应届生', 'good'], stretch: ['可以试投', 'warn'] };
  const [label, cls] = map[j.fresh] || ['', ''];
  return { label: j.fitShort || label, cls };
}
function mode(j) {
  if (j.mode === 'remote') return { label: '远程', cls: 'good', icon: ICON.home };
  if (j.mode === 'hybrid') return { label: `Hybrid · ${j.km} 公里`, cls: 'pri', icon: ICON.hybrid };
  return { label: `到公司 · ${j.km} 公里`, cls: '', icon: ICON.pin };
}
const scoreCls = t => t >= 70 ? 'hi' : t >= 50 ? 'mid' : '';

/* ---------- 共用片段 ---------- */
function jobCard(j) {
  const s = score(j), f = fit(j), m = mode(j), sal = salShort(j), age = daysSince(j.posted), status = st(j.id);
  const sub = [
    `华语 ${ZH[j.zh]}`,
    j.rating ? `评分 ${j.rating.toFixed(1)}` : '没有评分',
    j.fullstack ? '全栈' : (j.role !== 'dev' ? '相关岗' : ''),
    age > 21 ? `<span class="old">${agoText(age)}刊登</span>` : `${agoText(age)}刊登`,
    j.isNew ? '<span class="new">新</span>' : '',
    status ? `<span class="st">${STATUS_NAME[status]}</span>` : ''
  ].filter(Boolean).join('<span aria-hidden="true">·</span>');
  return `<a class="job" href="#job/${encodeURIComponent(j.id)}">
    <div class="job-top">
      <div><h3>${esc(j.title)}</h3><div class="co">${esc(j.company)}</div></div>
      <div class="score ${scoreCls(s.t)}" aria-label="匹配分数 ${s.t}">${s.t}</div>
    </div>
    <div class="keys">
      <span class="key ${f.cls}">${f.cls === 'warn' ? ICON.alert : ICON.check}${esc(f.label)}</span>
      <span class="key ${m.cls}">${m.icon}${esc(m.label)}</span>
      ${sal ? `<span class="key money">${esc(sal)}</span>` : '<span class="key">薪水没写</span>'}
    </div>
    <div class="sub">${sub}</div>
  </a>`;
}
function setBar(title, meta = '', back = false) {
  $('title').textContent = title;
  $('meta').textContent = meta;
  $('back').hidden = !back;
}
let toastT;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- 页面：概览 ---------- */
function viewHome() {
  const jobs = S.data.jobs;
  const open = jobs.filter(j => inRange(j) && OPEN_ST.includes(st(j.id))).sort((a, b) => score(b).t - score(a).t);
  const fresh = open.filter(j => j.isNew && !st(j.id));
  const saved = jobs.filter(j => st(j.id) === 'saved');
  const applied = jobs.filter(j => ['applied', 'interview'].includes(st(j.id)));
  const stale = jobs.filter(j => st(j.id) === 'applied' && S.marks[j.id].at && (Date.now() - S.marks[j.id].at) / 864e5 >= 7);
  const dataAge = daysSince(S.data.updated);
  const h = new Date().getHours();
  const hi = h < 12 ? '早安' : h < 18 ? '午安' : '晚上好';
  const todo = [];
  if (fresh.length) todo.push(['#jobs', 'pri', ICON.spark, `${fresh.length} 个新职位`, '这次更新新加入的，先看看']);
  if (saved.length) todo.push(['#track', 'good', ICON.check, `${saved.length} 个标了想投，还没投`, '点进去按"已投"记录日期']);
  if (stale.length) todo.push(['#track', 'warn', ICON.clock, `${stale.length} 个已投超过一周`, '可以发邮件跟进，或标成没下文']);
  if (dataAge >= 5) todo.push(['#settings', 'warn', ICON.refresh, `资料已经 ${dataAge} 天没更新`, '跟 Claude 说"更新职位"']);
  const top = open.filter(j => !st(j.id)).slice(0, 3);
  setBar('工作台', `更新于 ${fmtD(S.data.updated)}`);
  return `
    <p class="hello">${hi}</p>
    <p>${open.length ? `有 ${open.length} 个职位符合你的条件，其中 ${open.filter(j => j.mode === 'remote').length} 个远程。` : '目前没有符合条件的职位。'}</p>
    <div class="kpis">
      <a class="kpi pri" href="#jobs"><b>${open.length}</b><span>推荐职位</span></a>
      <a class="kpi" href="#track"><b>${applied.length}</b><span>已投 / 面试中</span></a>
      <a class="kpi" href="#track"><b>${jobs.filter(j => st(j.id) === 'offer').length}</b><span>Offer</span></a>
    </div>
    ${todo.length ? `<div class="sec"><h2>下一步</h2></div>
    <div class="panel">${todo.map(([href, cls, ic, b, s]) => `<a class="todo" href="${href}"><span class="ic ${cls}">${ic}</span><span><b>${esc(b)}</b><small>${esc(s)}</small></span>${ICON.arrow}</a>`).join('')}</div>` : ''}
    <div class="sec"><h2>最推荐</h2><a href="#jobs">全部职位</a></div>
    <div class="list">${top.map(jobCard).join('') || '<div class="empty">推荐的职位都处理完了。</div>'}</div>
    <div class="sec"><h2>模块</h2></div>
    <div class="modules">
      <a class="module" href="#jobs"><span class="ic">${ICON.bag}</span><b>求职</b><small>${jobs.length} 个职位 · ${applied.length} 个在进行</small></a>
      <div class="module soon"><span class="ic">${ICON.gig}</span><b>接单 / 兼职</b><small>规划中，想加时跟 Claude 说</small></div>
    </div>`;
}

/* ---------- 页面：职位 ---------- */
function jobsResults() {
  const q = S.f.q.trim().toLowerCase();
  const all = S.data.jobs.filter(j => OPEN_ST.includes(st(j.id)));
  const near = all.filter(inRange);
  const shown = near
    .filter(j => (!S.f.fs || j.fullstack) && (!S.f.rem || j.mode === 'remote') && (!S.f.zh || j.zh === 'strong' || j.zh === 'medium'))
    .filter(j => !q || [j.title, j.company, j.area, ...(j.stack || [])].join(' ').toLowerCase().includes(q))
    .map(j => ({ j, t: score(j).t })).sort((a, b) => b.t - a.t);
  const groups = [
    ['先投这些', '分数 70 以上：条件最符合', x => x.t >= 70],
    ['值得一投', '分数 50–69', x => x.t >= 50 && x.t < 70],
    ['后备', '分数 50 以下：要到公司上班或资料不全', x => x.t < 50]
  ];
  const farN = all.length - near.length, exN = S.data.excluded.length;
  $('meta').textContent = `${shown.length} 个`;
  return (shown.length ? groups.map(([h, hint, fn]) => {
      const g = shown.filter(fn);
      return g.length ? `<div class="sec"><h2>${h}</h2><span>${g.length} 个</span></div><p class="hint">${hint}</p><div class="list">${g.map(x => jobCard(x.j)).join('')}</div>` : '';
    }).join('') : '<div class="empty" style="margin-top:16px">没有符合的职位。试试关掉筛选，或在设置里把距离调远。</div>') +
    `<a class="more" href="#excluded"><span>另外 ${farN + exN} 个没放进来：${farN} 个超过 ${S.set.km} 公里，其余要经验或不对口</span>${ICON.arrow}</a>`;
}
function viewJobs() {
  setBar('职位');
  return `
    <div class="search">${ICON.search}<input id="q" type="search" inputmode="search" placeholder="搜职位、公司或技术，例如 React" value="${esc(S.f.q)}" aria-label="搜索职位"></div>
    <div class="chips">
      <a class="chip km" href="#settings">${ICON.pin}${S.set.km} 公里内</a>
      <button class="chip" data-f="fs" aria-pressed="${S.f.fs}">只看全栈</button>
      <button class="chip" data-f="rem" aria-pressed="${S.f.rem}">只看远程</button>
      <button class="chip" data-f="zh" aria-pressed="${S.f.zh}">有华语环境</button>
    </div>
    <div id="jobres">${jobsResults()}</div>`;
}

/* ---------- 页面：职位详情 ---------- */
function viewJob(id) {
  const j = S.data.jobs.find(x => x.id === id);
  if (!j) { setBar('找不到职位', '', true); return '<div class="empty">这个职位已经从清单拿掉了，可能已经下架。</div>'; }
  const s = score(j), f = fit(j), m = mark(id);
  setBar('职位详情', j.source, true);
  const facts = [
    ['能不能投', f.label, f.cls, j.freshNote],
    ['上班方式', j.mode === 'remote' ? '远程' : j.mode === 'hybrid' ? 'Hybrid' : '到公司上班', j.mode === 'remote' ? 'good' : '', j.area],
    ['薪水', salFull(j), '', ''],
    ['离家', j.mode === 'remote' ? '不用通勤' : `约 ${j.km} 公里`, j.mode === 'remote' ? 'good' : (j.km > S.set.km ? 'warn' : ''), j.mode === 'remote' ? '' : '开车的大约距离'],
    ['华语环境', ZH[j.zh], j.zh === 'strong' ? 'good' : '', j.zhNote],
    ['公司评价', j.rating ? `${j.rating.toFixed(1)} 分` : '没有评分', '', j.rating ? `JobStreet ${j.reviews} 条评价` : '在 JobStreet 查不到']
  ];
  return `
    <div class="d-head">
      <div><h2>${esc(j.title)}</h2><p>${esc(j.company)}</p></div>
      <div class="score ${scoreCls(s.t)}" aria-label="匹配分数 ${s.t}">${s.t}</div>
    </div>
    <div class="facts">${facts.map(([a, b, c, e]) => `<div class="fact"><small>${a}</small><b class="${c}">${esc(b)}</b>${e ? `<em>${esc(e)}</em>` : ''}</div>`).join('')}</div>
    <div class="block"><h4>为什么推荐</h4><p>${esc(j.why)}。</p></div>
    <div class="block warn"><h4>要留意</h4><p>${esc(j.risk)}。</p></div>
    ${j.stack?.length ? `<div class="block"><h4>技术栈</h4><div class="stack">${j.stack.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>` : ''}
    <div class="block"><h4>我的进度</h4><div class="status" id="status">${STATUS.map(([k2, n]) => `<button type="button" data-st="${k2}" aria-pressed="${m.status === k2}">${n}</button>`).join('')}</div>
      <p class="hint" style="margin:8px 0 0" id="st-hint">${m.status && m.at ? `${STATUS_NAME[m.status]}，记录于 ${new Date(m.at).getMonth() + 1} 月 ${new Date(m.at).getDate()} 日` : '还没标记'}</p></div>
    <div class="block note"><h4><label for="note">备注</label></h4><textarea id="note" placeholder="例如：1 月 5 日投了，HR 叫 Amy，下周跟进">${esc(m.note)}</textarea><p class="hint" style="margin:6px 0 0">自动保存在这台手机。</p></div>
    <div class="block"><h4>分数明细（满分 100）</h4><div class="bk">${Object.keys(W).map(x => `<span>${WL[x]}</span><span class="tr"><i style="width:${(s.pts[x] / W[x] * 100).toFixed(0)}%"></i></span><em>${s.pts[x].toFixed(1)}/${W[x]}</em>`).join('')}</div></div>
    <p class="hint" style="margin-top:14px">${fmtD(j.posted)}刊登（${agoText(daysSince(j.posted))}）· 来源 ${esc(j.source)}</p>
    <div class="spacer"></div>
    <div class="cta"><a href="${esc(j.url)}" target="_blank" rel="noopener">在 ${esc(j.source)} 打开招聘广告${ICON.out}</a></div>`;
}
const mark = id => S.marks[id] || { status: '', note: '', at: 0 };
function setMark(id, patch) {
  const m = { ...mark(id), ...patch };
  if (!m.status && !m.note) delete S.marks[id]; else S.marks[id] = m;
  saveMarks();
}

/* ---------- 页面：投递追踪 ---------- */
function viewTrack() {
  const segs = [
    ['active', '进行中', ['saved', 'applied', 'interview', 'offer']],
    ['saved', '想投', ['saved']], ['applied', '已投', ['applied']], ['interview', '面试中', ['interview']],
    ['offer', 'Offer', ['offer']], ['closed', '已结束', ['rejected', 'nope']]
  ];
  const cur = segs.find(x => x[0] === S.track) || segs[0];
  const rows = S.data.jobs.filter(j => cur[2].includes(st(j.id))).sort((a, b) => (S.marks[b.id].at || 0) - (S.marks[a.id].at || 0));
  const lost = Object.keys(S.marks).filter(id => S.marks[id].status && !S.data.jobs.some(j => j.id === id)).length;
  setBar('投递追踪', `${S.data.jobs.filter(j => st(j.id)).length} 个已标记`);
  return `
    <div class="seg">${segs.map(([k2, n, list]) => `<button class="chip" data-seg="${k2}" aria-pressed="${k2 === cur[0]}">${n} ${S.data.jobs.filter(j => list.includes(st(j.id))).length}</button>`).join('')}</div>
    <div class="list" style="margin-top:14px">${rows.map(j => {
      const m = S.marks[j.id], d = m.at ? Math.floor((Date.now() - m.at) / 864e5) : null;
      return `<a class="trow" href="#job/${encodeURIComponent(j.id)}"><span><b>${esc(j.title)}</b><small>${esc(j.company)}${d != null ? ` · ${d === 0 ? '今天' : d + ' 天前'}标记` : ''}${m.note ? ' · 有备注' : ''}</small></span><span class="pill ${m.status}">${STATUS_NAME[m.status]}</span></a>`;
    }).join('') || `<div class="empty">这里还没有职位。<br>在职位详情里按"想投"或"已投"，就会出现在这里。</div>`}</div>
    ${lost ? `<p class="hint" style="margin-top:14px">另有 ${lost} 个标记过的职位已经从清单拿掉（可能下架了）。</p>` : ''}`;
}

/* ---------- 页面：已排除 ---------- */
function viewExcluded() {
  const far = S.data.jobs.filter(j => !inRange(j) && OPEN_ST.includes(st(j.id)))
    .map(j => ({ id: j.id, title: j.title, company: j.company, url: `#job/${encodeURIComponent(j.id)}`, inner: true, reason: `${fit(j).label}，但要到公司上班，约 ${j.km} 公里` }));
  const groups = [['超过 ' + S.set.km + ' 公里', far], ['离家太远又不是远程', S.data.excluded.filter(x => x.cat === 'far')], ['要工作经验', S.data.excluded.filter(x => x.cat === 'exp')], ['其他原因', S.data.excluded.filter(x => x.cat === 'other')]];
  setBar('没放进推荐的职位', '', true);
  return `<p class="hint" style="margin-top:10px">这些都看过了。"超过距离"那一组，把设置里的距离调远就会回到推荐。</p>` +
    groups.map(([h, r]) => r.length ? `<div class="sec"><h2>${esc(h)}</h2><span>${r.length} 个</span></div><div class="panel">${r.map(x => `<a class="ex-row" href="${esc(x.url)}"${x.inner ? '' : ' target="_blank" rel="noopener"'}><b>${esc(x.title)}</b><small>${esc(x.company)}：${esc(x.reason)}</small></a>`).join('')}</div>` : '').join('');
}

/* ---------- 页面：设置 ---------- */
function viewSettings() {
  setBar('设置');
  const canInstall = !!S.installEvt;
  const standalone = matchMedia('(display-mode: standalone)').matches;
  return `
    <div class="sec"><h2>筛选条件</h2></div>
    <div class="panel">
      <div class="set"><label for="km">离家最远 <span id="kmv">${S.set.km}</span> 公里</label><small>要到公司上班的职位，超过这个距离就不推荐。远程职位不受影响。</small><input id="km" type="range" min="10" max="40" step="1" value="${S.set.km}"></div>
    </div>
    <div class="sec"><h2>安装到手机</h2></div>
    <div class="panel"><div class="set">${standalone ? '<b>已经安装</b><small>你现在用的就是安装好的 app。</small>' :
      canInstall ? '<b>可以安装成 app</b><small>装好后会出现在手机的 app 列表，全屏打开。</small><button class="btn pri" id="install">安装</button>' :
      '<b>用 Chrome 安装</b><small>在 Android 的 Chrome 打开这一页，按右上角 ⋮ 选单，选"安装应用"或"加到主屏幕"。</small>'}</div></div>
    <div class="sec"><h2>资料</h2></div>
    <div class="panel">
      <div class="set"><b>上次更新：${fmtD(S.data.updated)}</b><small>${esc(S.data.searched)}。想更新时，跟 Claude 说"更新职位"，下次打开 app 就是新的。</small><button class="btn" id="reload">重新载入</button></div>
      <div class="set"><b>备份我的标记和备注</b><small>标记只存在这台手机。换手机或清浏览器资料前，先复制备份。</small>
        <button class="btn" id="export">复制备份</button><button class="btn" id="import">从备份还原</button>
        <textarea id="bk" placeholder="还原时，把备份贴在这里再按"从备份还原"" aria-label="备份内容"></textarea></div>
    </div>
    <div class="sec"><h2>分数怎么算</h2></div>
    <div class="panel"><div class="set"><div class="bk">${Object.keys(W).map(x => `<span>${WL[x]}</span><span class="tr"><i style="width:${W[x] / 35 * 100}%"></i></span><em>${W[x]} 分</em>`).join('')}</div>
      <small style="margin-top:10px">距离：10 公里内满分，越远越低。上班方式：远程满分，hybrid 六成，到公司零分。华语：广告写明要华语算强，本地华人或华资公司算中，外资算弱。薪资：RM2,500 零分，RM7,000 以上满分，没写给三成五。评价：JobStreet 评分，评价越少越拉向 3.3 分。只收没写年资、写明收应届生，或写了年资但欢迎应届生的职位。</small></div></div>`;
}

/* ---------- 路由 ---------- */
const VIEWS = { home: viewHome, jobs: viewJobs, track: viewTrack, settings: viewSettings, excluded: viewExcluded };
function route(keepScroll) {
  if (!S.data) return;
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  const [name, arg] = h.split('/');
  const html = name === 'job' ? viewJob(arg) : (VIEWS[name] || viewHome)();
  $('view').innerHTML = html;
  const nav = name === 'job' || name === 'excluded' ? 'jobs' : (VIEWS[name] ? name : 'home');
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
  if (!keepScroll) scrollTo(0, 0);
}
addEventListener('hashchange', () => route());
addEventListener('scroll', () => $('appbar').classList.toggle('scrolled', scrollY > 4), { passive: true });
$('back').addEventListener('click', () => { if (history.length > 1) history.back(); else location.hash = '#jobs'; });

/* ---------- 事件 ---------- */
let noteT;
document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.f) { S.f[t.dataset.f] = !S.f[t.dataset.f]; saveF(); t.setAttribute('aria-pressed', S.f[t.dataset.f]); $('jobres').innerHTML = jobsResults(); return; }
  if (t.dataset.seg) { S.track = t.dataset.seg; route(true); return; }
  if (t.dataset.st !== undefined && t.closest('#status')) {
    const id = decodeURIComponent(location.hash.split('/')[1]);
    const next = st(id) === t.dataset.st ? '' : t.dataset.st;
    setMark(id, { status: next, at: next ? Date.now() : 0 });
    document.querySelectorAll('#status button').forEach(b => b.setAttribute('aria-pressed', b.dataset.st === next));
    $('st-hint').textContent = next ? `${STATUS_NAME[next]}，记录于今天` : '还没标记';
    toast(next ? `已标记：${STATUS_NAME[next]}` : '已取消标记');
    return;
  }
  if (t.id === 'install' && S.installEvt) { S.installEvt.prompt(); S.installEvt.userChoice.finally(() => { S.installEvt = null; route(true); }); return; }
  if (t.id === 'reload') { loadData(true); return; }
  if (t.id === 'export') {
    const txt = JSON.stringify({ app: 'workdesk', v: 1, marks: S.marks, settings: S.set });
    $('bk').value = txt;
    navigator.clipboard?.writeText(txt).then(() => toast('备份已复制'), () => toast('已放在下面的框里，请手动复制'));
    return;
  }
  if (t.id === 'import') {
    try {
      const o = JSON.parse($('bk').value);
      if (!o || o.app !== 'workdesk' || typeof o.marks !== 'object') throw 0;
      S.marks = o.marks; saveMarks();
      if (o.settings?.km) { S.set.km = o.settings.km; saveSet(); }
      toast('已还原'); route(true);
    } catch (err) { toast('备份内容不对，请重新贴一次'); }
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { S.f.q = e.target.value; if (!e.isComposing) $('jobres').innerHTML = jobsResults(); }
  if (e.target.id === 'km') { S.set.km = +e.target.value; $('kmv').textContent = S.set.km; saveSet(); }
  if (e.target.id === 'note') {
    const id = decodeURIComponent(location.hash.split('/')[1]), v = e.target.value;
    clearTimeout(noteT); noteT = setTimeout(() => setMark(id, { note: v }), 500);
  }
});
document.addEventListener('compositionend', e => { if (e.target.id === 'q') { S.f.q = e.target.value; $('jobres').innerHTML = jobsResults(); } });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; if (location.hash === '#settings') route(true); });

/* ---------- 载入资料 ---------- */
function loadData(manual) {
  return fetch('data/jobs.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
    S.data = d;
    route(!!manual);
    if (manual) toast(`已载入 ${fmtD(d.updated)} 的资料`);
  }).catch(() => {
    if (!S.data) $('view').innerHTML = '<div class="empty">读取不到职位资料。请连上网络后重新打开。</div>';
    else toast('没有网络，先用上次的资料');
  });
}
loadData();
})();
