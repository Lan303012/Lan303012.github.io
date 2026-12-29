/* 工作台 · 求职模块
   职位资料：data/jobs.json（Claude 更新）。标记、备注、设置只存在这台手机。 */
(() => {
'use strict';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

const I = {
  mode: '<svg viewBox="0 0 24 24"><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></svg>',
  pay: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/></svg>',
  cap: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
};

/* ---------- 状态 ---------- */
const S = {
  data: null,
  marks: load('wd.marks', {}),
  set: Object.assign({ km: 20 }, load('wd.settings', {})),
  f: Object.assign({ rem: false, zh: false, sort: 'score' }, load('wd.filters2', {})),
  track: 'active', installEvt: null
};
const saveMarks = () => save('wd.marks', S.marks);
const STATUS = [['saved', '想投'], ['applied', '已投'], ['interview', '面试中'], ['offer', 'Offer'], ['rejected', '没下文'], ['nope', '不考虑']];
const ST = Object.fromEntries(STATUS);
const st = id => S.marks[id]?.status || '';
const open = j => ['', 'saved'].includes(st(j.id));

/* ---------- 分类 ---------- */
let CATS = [];
const catName = id => CATS.find(c => c.id === id)?.name || '其他';
const cvar = id => `--c:var(--c-${id})`;

/* ---------- 评分（距离 > 远程/hybrid > 华语 > 薪资 > 评价） ---------- */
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
const scoreCls = t => t >= 70 ? 'hi' : t >= 50 ? 'mid' : '';

/* ---------- 文字 ---------- */
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysSince = s => Math.round((today() - parseD(s)) / 864e5);
const fmtD = s => { const d = parseD(s); return `${d.getMonth() + 1} 月 ${d.getDate()} 日`; };
const ago = n => n <= 0 ? '今天' : n === 1 ? '昨天' : n < 7 ? `${n} 天前` : n < 30 ? `${Math.floor(n / 7)} 周前` : `${Math.floor(n / 30)} 个月前`;
const kk = n => (n % 1000 === 0 ? n / 1000 : (n / 1000).toFixed(1)) + 'k';
const salShort = j => j.salMin ? (j.salMin === j.salMax ? `RM${kk(j.salMin)}` : `RM${kk(j.salMin)}–${kk(j.salMax)}`) : (j.salNote && j.salNote !== '没写' ? j.salNote.split('，')[0] : '');
const salFull = j => j.salMin ? (j.salMin === j.salMax ? `RM${j.salMin.toLocaleString()}` : `RM${j.salMin.toLocaleString()} – ${j.salMax.toLocaleString()}`) + ' / 月' : (j.salNote && j.salNote !== '没写' ? j.salNote : '广告没写');
function fit(j) {
  const m = { welcome: ['收应届生', 'good'], none: ['没写年资', 'good'], mixed: ['欢迎应届生', 'good'], stretch: ['可以试投', 'warn'] };
  const [l, c] = m[j.fresh] || ['', ''];
  return { label: j.fitShort || l, cls: c };
}
const modeText = j => j.mode === 'remote' ? '远程' : j.mode === 'hybrid' ? `Hybrid · ${j.km} 公里` : `${j.km} 公里`;
const shortCo = s => s.replace(/\s*(Sdn\.?\s*Bhd\.?|Berhad|Bhd\.?|Pte\.?\s*Ltd\.?|Limited|Inc\.?|\(M\)|\(Malaysia\)|Malaysia)\s*/gi, ' ').replace(/\s+/g, ' ').trim();

/* ---------- 卡片 ---------- */
function card(j, rank) {
  const s = score(j), f = fit(j), sal = salShort(j), status = st(j.id);
  return `<a class="card" style="${cvar(j.cat)}" href="#job/${encodeURIComponent(j.id)}">
    <div>
      <div class="c-title">${esc(j.title)}</div>
      <div class="c-co">${esc(shortCo(j.company))} · ${j.mode === 'remote' ? '<span class="rm">远程</span>' : esc(modeText(j))}</div>
      <div class="c-meta">
        <span class="sal${sal ? '' : ' none'}">${esc(sal || '薪水没写')}</span>
        <span class="badge ${f.cls}">${esc(f.label)}</span>
        ${j.zh === 'strong' ? '<span class="badge zh">要华语</span>' : j.zh === 'medium' ? '<span class="badge zh">华人公司</span>' : ''}
        ${status ? `<span class="badge st">${ST[status]}</span>` : ''}
      </div>
    </div>
    <div class="c-side"><div class="score ${scoreCls(s.t)}" aria-label="匹配分数 ${s.t}">${s.t}</div>${j.isNew ? '<span class="new">新</span>' : ''}</div>
  </a>`;
}

function setTop(title, sub = '', back = false, flat = false) {
  $('title').textContent = title; $('subtitle').textContent = sub;
  $('back').hidden = !back; $('top').classList.toggle('flat', flat);
}
let tt;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1800); }

/* ---------- 求职 ---------- */
function pool() {
  return S.data.jobs.filter(j => open(j) && inRange(j))
    .filter(j => (!S.f.rem || j.mode === 'remote') && (!S.f.zh || j.zh === 'strong' || j.zh === 'medium'));
}
function sorted(list) {
  const by = S.f.sort;
  return list.map(j => ({ j, t: score(j).t })).sort((a, b) =>
    by === 'pay' ? ((b.j.salMax || 0) - (a.j.salMax || 0) || b.t - a.t) :
    by === 'new' ? (parseD(b.j.posted) - parseD(a.j.posted) || b.t - a.t) : b.t - a.t).map(x => x.j);
}
function viewJobs(cat) {
  const all = pool();
  const counts = Object.fromEntries(CATS.map(c => [c.id, all.filter(j => j.cat === c.id).length]));
  const cur = CATS.some(c => c.id === cat) ? cat : 'all';
  setTop('求职', `${all.length} 个职位符合条件 · ${fmtD(S.data.updated)}更新`, false, true);
  const tabs = `<div class="cats"><div class="cats-row" role="tablist">
      <a class="cat" href="#jobs" aria-current="${cur === 'all'}">全部 <em>${all.length}</em></a>
      ${CATS.filter(c => counts[c.id]).map(c => `<a class="cat" href="#jobs/${c.id}" style="${cvar(c.id)}" aria-current="${cur === c.id}"><i></i>${esc(c.name)} <em>${counts[c.id]}</em></a>`).join('')}
    </div></div>`;
  const tools = `<div class="tools">
      <button class="tog" data-f="rem" aria-pressed="${S.f.rem}">只看远程</button>
      <button class="tog" data-f="zh" aria-pressed="${S.f.zh}">华语环境</button>
      <select class="sort" id="sort" aria-label="排序">
        <option value="score"${S.f.sort === 'score' ? ' selected' : ''}>按匹配度</option>
        <option value="pay"${S.f.sort === 'pay' ? ' selected' : ''}>按薪水</option>
        <option value="new"${S.f.sort === 'new' ? ' selected' : ''}>按最新</option>
      </select>
      <span class="range">离家 ${S.set.km} 公里内 · <a href="#settings">改</a></span>
    </div>`;
  let body;
  if (cur === 'all') {
    body = CATS.filter(c => counts[c.id]).map(c => {
      const list = sorted(all.filter(j => j.cat === c.id));
      return `<div class="sec" style="${cvar(c.id)}"><h2><i></i>${esc(c.name)} <em>${list.length}</em></h2>${list.length > 3 ? `<a href="#jobs/${c.id}">查看全部</a>` : ''}</div>
        <div class="list">${list.slice(0, 3).map(j => card(j)).join('')}</div>`;
    }).join('') || '<div class="state">没有符合条件的职位。试试关掉筛选，或在设置里把距离调远。</div>';
  } else {
    const list = sorted(all.filter(j => j.cat === cur));
    body = `<div class="sec" style="${cvar(cur)}"><h2><i></i>${esc(catName(cur))} <em>${list.length} 个</em></h2></div>
      <div class="list">${list.map(j => card(j)).join('')}</div>`;
  }
  const hidden = S.data.jobs.filter(j => open(j) && !inRange(j)).length + S.data.excluded.length;
  return tabs + tools + body + `<a class="more" href="#excluded"><span>还有 ${hidden} 个没放进来（太远、要经验或不对口）</span>${I.arrow}</a>`;
}

/* ---------- 职位详情 ---------- */
const mark = id => S.marks[id] || { status: '', note: '', at: 0 };
function setMark(id, patch) {
  const m = { ...mark(id), ...patch };
  if (!m.status && !m.note) delete S.marks[id]; else S.marks[id] = m;
  saveMarks();
}
function viewJob(id) {
  const j = S.data.jobs.find(x => x.id === id);
  if (!j) { setTop('职位', '', true); return '<div class="state">这个职位已经不在清单里，可能已经下架。</div>'; }
  const s = score(j), f = fit(j), m = mark(id);
  const sameCat = sorted(S.data.jobs.filter(x => x.cat === j.cat && open(x) && inRange(x)));
  const rank = sameCat.findIndex(x => x.id === id);
  setTop(catName(j.cat), j.source, true);
  const rows = [
    [I.mode, '上班方式', j.mode === 'remote' ? '远程' : j.mode === 'hybrid' ? 'Hybrid（部分在家）' : '要进办公室', j.mode === 'remote' ? 'good' : '', j.area],
    [I.pin, '离家', j.mode === 'remote' ? '不用通勤' : `约 ${j.km} 公里`, j.mode === 'remote' ? 'good' : (j.km > S.set.km ? 'warn' : ''), j.mode === 'remote' ? '' : '开车的大约距离'],
    [I.pay, '薪水', salFull(j), '', ''],
    [I.cap, '经验要求', f.label, f.cls, j.freshNote],
    [I.chat, '华语环境', ZH[j.zh], j.zh === 'strong' ? 'good' : '', j.zhNote],
    [I.star, '公司评价', j.rating ? `${j.rating.toFixed(1)} / 5` : '没有评分', '', j.rating ? `JobStreet ${j.reviews} 条员工评价` : 'JobStreet 上没有足够评价'],
    [I.cal, '刊登', `${fmtD(j.posted)}（${ago(daysSince(j.posted))}）`, daysSince(j.posted) > 21 ? 'warn' : '', daysSince(j.posted) > 21 ? '刊登超过 3 周，可能快截止' : '']
  ];
  return `
    <div class="d-top" style="${cvar(j.cat)}">
      <span class="tag">${esc(catName(j.cat))}</span>
      <h2>${esc(j.title)}</h2>
      <p class="co">${esc(j.company)}</p>
      <p class="loc">${esc(j.area)}</p>
      <div class="d-score"><div class="score ${scoreCls(s.t)}">${s.t}</div><div><b>${rank >= 0 ? `「${esc(catName(j.cat))}」第 ${rank + 1} 名，共 ${sameCat.length} 个` : '匹配分数'}</b><small>满分 100，按你的五个优先级计算</small></div></div>
    </div>
    <div class="rows">${rows.map(([ic, a, b, c, e]) => `<div class="row"><span class="ic">${ic}</span><div><small>${a}</small><b class="${c}">${esc(b)}</b>${e ? `<span>${esc(e)}</span>` : ''}</div></div>`).join('')}</div>
    <div class="box"><h3>为什么推荐</h3><p>${esc(j.why)}。</p></div>
    <div class="box warn"><h3>要留意</h3><p>${esc(j.risk)}。</p></div>
    ${j.stack?.length ? `<div class="box"><h3>会用到</h3><div class="chips">${j.stack.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>` : ''}
    <div class="box"><h3>我的进度</h3><div class="status" id="status">${STATUS.map(([k, n]) => `<button type="button" data-st="${k}" aria-pressed="${m.status === k}">${n}</button>`).join('')}</div>
      <p class="hint" id="st-hint">${m.status && m.at ? `${ST[m.status]} · 记录于 ${new Date(m.at).getMonth() + 1} 月 ${new Date(m.at).getDate()} 日` : '还没标记'}</p></div>
    <div class="box"><h3><label for="note">备注</label></h3><textarea id="note" placeholder="例如：1 月 5 日投了，HR 叫 Amy，下周跟进">${esc(m.note)}</textarea><p class="hint">自动保存在这台手机。</p></div>
    <details class="box"><summary>分数明细</summary><div class="bk">${Object.keys(W).map(k => `<span>${WL[k]}</span><span class="tr"><i style="width:${(s.pts[k] / W[k] * 100).toFixed(0)}%"></i></span><em>${s.pts[k].toFixed(1)}/${W[k]}</em>`).join('')}</div></details>
    <p class="foot-note">资料来自 ${esc(j.source)}。投之前先打开广告确认还在招。</p>
    <div class="cta-space"></div>
    <div class="cta"><a href="${esc(j.url)}" target="_blank" rel="noopener">在 ${esc(j.source)} 查看并申请${I.out}</a></div>`;
}

/* ---------- 投递记录 ---------- */
function viewTrack() {
  const segs = [['active', '进行中', ['saved', 'applied', 'interview', 'offer']], ['saved', '想投', ['saved']], ['applied', '已投', ['applied']],
    ['interview', '面试中', ['interview']], ['offer', 'Offer', ['offer']], ['closed', '已结束', ['rejected', 'nope']]];
  const cur = segs.find(x => x[0] === S.track) || segs[0];
  const marked = S.data.jobs.filter(j => st(j.id));
  const rows = marked.filter(j => cur[2].includes(st(j.id))).sort((a, b) => (S.marks[b.id].at || 0) - (S.marks[a.id].at || 0));
  setTop('投递记录', `${marked.length} 个已标记`);
  return `<div class="segs">${segs.map(([k, n, l]) => `<button class="cat" data-seg="${k}" aria-current="${k === cur[0]}">${n} <em>${marked.filter(j => l.includes(st(j.id))).length}</em></button>`).join('')}</div>
    <div class="list" style="margin-top:10px">${rows.map(j => {
      const m = S.marks[j.id], d = m.at ? Math.floor((Date.now() - m.at) / 864e5) : null;
      return `<a class="trow" style="${cvar(j.cat)}" href="#job/${encodeURIComponent(j.id)}"><span><b>${esc(j.title)}</b><small>${esc(shortCo(j.company))} · ${esc(catName(j.cat))}${d != null ? ` · ${d === 0 ? '今天' : d + ' 天前'}` : ''}${m.note ? ' · 有备注' : ''}</small></span><span class="pill ${m.status}">${ST[m.status]}</span></a>`;
    }).join('') || '<div class="state" style="margin:0">这里还没有职位。<br>在职位页面按"想投"或"已投"，就会记录在这里。</div>'}</div>`;
}

/* ---------- 没放进来的 ---------- */
function viewExcluded() {
  const far = S.data.jobs.filter(j => open(j) && !inRange(j))
    .map(j => ({ title: j.title, company: j.company, href: `#job/${encodeURIComponent(j.id)}`, reason: `${catName(j.cat)} · ${fit(j).label}，但要到公司上班，约 ${j.km} 公里` }));
  const ex = c => S.data.excluded.filter(x => x.cat === c).map(x => ({ ...x, href: x.url, ext: true }));
  const groups = [[`超过 ${S.set.km} 公里（调远距离就会出现）`, far], ['离家太远又不是远程', ex('far')], ['要工作经验', ex('exp')], ['其他原因', ex('other')]];
  setTop('没放进来的职位', '', true);
  return groups.map(([h, r]) => r.length ? `<p class="gtitle">${esc(h)} · ${r.length}</p><div class="group">${r.map(x => `<a class="ex" href="${esc(x.href)}"${x.ext ? ' target="_blank" rel="noopener"' : ''}><b>${esc(x.title)}</b><small>${esc(shortCo(x.company))}：${esc(x.reason)}</small></a>`).join('')}</div>` : '').join('') + '<div style="height:16px"></div>';
}

/* ---------- 设置 ---------- */
function viewSettings() {
  setTop('设置');
  const standalone = matchMedia('(display-mode: standalone)').matches;
  return `
    <p class="gtitle">筛选</p>
    <div class="group"><div class="set"><label for="km">离家最远 <span id="kmv">${S.set.km}</span> 公里</label><small>要到公司上班的职位，超过这个距离就不显示。远程职位不受影响。</small><input id="km" type="range" min="10" max="40" step="1" value="${S.set.km}"></div></div>
    <p class="gtitle">安装</p>
    <div class="group"><div class="set">${standalone ? '<b>已经安装</b><small>你现在用的就是安装好的 app。</small>' : S.installEvt ? '<b>安装到手机</b><small>装好后会出现在 app 列表，全屏打开。</small><button class="btn pri" id="install">安装</button>' : '<b>用 Chrome 安装</b><small>在 Android 的 Chrome 打开这一页，按右上角 ⋮，选"安装应用"或"加到主屏幕"。</small>'}</div></div>
    <p class="gtitle">资料</p>
    <div class="group">
      <div class="set"><b>${fmtD(S.data.updated)}更新 · ${S.data.jobs.length} 个职位</b><small>${esc(S.data.searched)}。想更新就跟 Claude 说"更新职位"。</small><button class="btn" id="reload">重新载入</button></div>
      <div class="set"><b>备份标记和备注</b><small>只存在这台手机。换手机或清除浏览器资料前，先复制备份。</small><button class="btn" id="export">复制备份</button><button class="btn" id="import">从备份还原</button><textarea id="bk" placeholder="还原时把备份贴在这里" aria-label="备份内容"></textarea></div>
    </div>
    <p class="gtitle">分数怎么算</p>
    <div class="group"><div class="set"><div class="bk" style="margin-top:0">${Object.keys(W).map(k => `<span>${WL[k]}</span><span class="tr"><i style="width:${W[k] / 35 * 100}%"></i></span><em>${W[k]} 分</em>`).join('')}</div>
      <small style="margin-top:12px">距离：10 公里内满分，越远越低；远程满分。上班方式：远程满分，hybrid 六成，进办公室零分。华语：广告写明要华语算强，华人或华资公司算中，外资算弱。薪资：RM2,500 零分，RM7,000 以上满分，没写给三成五。评价：JobStreet 员工评分，评价越少越拉向 3.3 分。只收没写年资、写明收应届生，或写了年资但欢迎应届生的职位。</small></div></div>
    <div style="height:16px"></div>`;
}

/* ---------- 路由 ---------- */
function route(keep) {
  if (!S.data) return;
  const [name, arg] = (decodeURIComponent(location.hash.slice(1)) || 'jobs').split('/');
  const html = name === 'job' ? viewJob(arg) : name === 'track' ? viewTrack() : name === 'settings' ? viewSettings() : name === 'excluded' ? viewExcluded() : viewJobs(arg);
  $('view').innerHTML = html;
  const nav = ['track', 'settings'].includes(name) ? name : 'jobs';
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
  if (!keep) scrollTo(0, 0);
}
addEventListener('hashchange', () => route());
$('back').addEventListener('click', () => { if (history.length > 1) history.back(); else location.hash = '#jobs'; });

let nt;
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.f) { S.f[t.dataset.f] = !S.f[t.dataset.f]; save('wd.filters2', S.f); route(true); return; }
  if (t.dataset.seg) { S.track = t.dataset.seg; route(true); return; }
  if (t.dataset.st !== undefined && t.closest('#status')) {
    const id = decodeURIComponent(location.hash.split('/')[1]);
    const next = st(id) === t.dataset.st ? '' : t.dataset.st;
    setMark(id, { status: next, at: next ? Date.now() : 0 });
    document.querySelectorAll('#status button').forEach(b => b.setAttribute('aria-pressed', b.dataset.st === next));
    $('st-hint').textContent = next ? `${ST[next]} · 记录于今天` : '还没标记';
    toast(next ? `已标记：${ST[next]}` : '已取消标记');
    return;
  }
  if (t.id === 'install' && S.installEvt) { S.installEvt.prompt(); S.installEvt.userChoice.finally(() => { S.installEvt = null; route(true); }); return; }
  if (t.id === 'reload') { loadData(true); return; }
  if (t.id === 'export') {
    const txt = JSON.stringify({ app: 'workdesk', v: 1, marks: S.marks, settings: S.set });
    $('bk').value = txt;
    navigator.clipboard?.writeText(txt).then(() => toast('备份已复制'), () => toast('请手动复制框里的内容'));
    return;
  }
  if (t.id === 'import') {
    try {
      const o = JSON.parse($('bk').value);
      if (!o || o.app !== 'workdesk' || typeof o.marks !== 'object') throw 0;
      S.marks = o.marks; saveMarks();
      if (o.settings?.km) { S.set.km = o.settings.km; save('wd.settings', S.set); }
      toast('已还原'); route(true);
    } catch (err) { toast('备份内容不对，请重新贴一次'); }
  }
});
document.addEventListener('change', e => { if (e.target.id === 'sort') { S.f.sort = e.target.value; save('wd.filters2', S.f); route(true); } });
document.addEventListener('input', e => {
  if (e.target.id === 'km') { S.set.km = +e.target.value; $('kmv').textContent = S.set.km; save('wd.settings', S.set); }
  if (e.target.id === 'note') { const id = decodeURIComponent(location.hash.split('/')[1]), v = e.target.value; clearTimeout(nt); nt = setTimeout(() => setMark(id, { note: v }), 500); }
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; if (location.hash === '#settings') route(true); });

function loadData(manual) {
  return fetch('data/jobs.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
    S.data = d; CATS = d.categories || [];
    route(!!manual);
    if (manual) toast(`已载入 ${fmtD(d.updated)} 的资料`);
  }).catch(() => {
    if (!S.data) $('view').innerHTML = '<div class="state">读取不到职位资料。请连上网络后重新打开。</div>';
    else toast('没有网络，先用上次的资料');
  });
}
loadData();
})();
