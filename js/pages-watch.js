/* 官号监控 · L2 = 监控总览（默认落地，第一个）+ 游戏列表；L3 = 游戏详情页内渠道 tab；渠道下指标区块纵向
   求职演示态：案例游戏「诛仙2手游」；入职后往 GAMES 加自家游戏，L2 自动多游戏 tab（游戏 > 渠道） */
(function () {
  'use strict';
  const PS = window.PS;

  const BASE_GAMES = [
    { id: 'zhuxian2', name: '诛仙2手游', studio: '完美世界', role: '自研', note: '公开渠道监控，一个游戏一个 tab，按渠道独立监控' },
  ];

  // 用户添加的游戏持久化到 localStorage，刷新不丢
  function loadExtraGames() {
    try { return JSON.parse(localStorage.getItem('go_watch_games') || '[]'); } catch (e) { return []; }
  }
  function saveExtraGames(list) {
    try { localStorage.setItem('go_watch_games', JSON.stringify(list)); } catch (e) { /* 忽略 */ }
  }
  // 每游戏停用的渠道：{ [gameId]: [chanId] }
  function loadChansOff() {
    try { return JSON.parse(localStorage.getItem('go_watch_chansoff') || '{}'); } catch (e) { return {}; }
  }
  function saveChansOff(map) {
    try { localStorage.setItem('go_watch_chansoff', JSON.stringify(map)); } catch (e) { /* 忽略 */ }
  }
  const CHANS_OFF = loadChansOff();
  const GAMES = BASE_GAMES.concat(loadExtraGames());
  GAMES.forEach(g => { g.chansOff = CHANS_OFF[g.id] || []; });

  // 游戏列表注册给 core.js 的 L2 渲染（subTabsFor watch 分支）——加游戏即出现在 L2 行
  PS.S.watchGames = GAMES;

  const BASE_CHANS = [
    { id: 'wb', name: '微博', handle: '@诛仙2手游', adapt: null, builtin: true },
    { id: 'bili', name: 'B站', handle: '诛仙2手游', adapt: null, builtin: true },
    { id: 'dy', name: '抖音', handle: '诛仙2手游', adapt: null, builtin: true },
    { id: 'xhs', name: '小红书', handle: '诛仙2手游', adapt: null, builtin: true },
    { id: 'taptap', name: 'TapTap', handle: '诛仙2', adapt: 'TapTap 无传统粉丝体系，指标适配：评分趋势 / 评论量 / 关注数，不套粉丝模板', builtin: true },
  ];

  // 用户新增的社媒渠道：{ id, name, handle }，全局渠道池（所有游戏自动挂载，可停用）
  function loadExtraChans() {
    try { return JSON.parse(localStorage.getItem('go_watch_chans_extra') || '[]'); } catch (e) { return []; }
  }
  function saveExtraChans(list) {
    try { localStorage.setItem('go_watch_chans_extra', JSON.stringify(list)); } catch (e) { /* 忽略 */ }
  }
  const CHANS = BASE_CHANS.concat(loadExtraChans().map(c => ({ ...c, builtin: false })));

  // 每个渠道的指标区块（L3 渠道页内纵向排列）
  const METRICS = ch => ch.id === 'taptap'
    ? [
        { key: 'score', name: '评分趋势', hint: '评分走势 + 版本节点对照，定位掉分原因', unit: '分' },
        { key: 'comments', name: '评论量', hint: '评论量趋势与正负向分布，负向激增告警', unit: '条' },
        { key: 'follows', name: '关注数', hint: '关注数增长与版本 / 活动节点的关系', unit: '人' },
      ]
    : [
        { key: 'fans', name: '粉丝与增长', hint: '粉丝 / 关注数 + 7日净增，掉粉自动告警', unit: '人' },
        { key: 'content', name: '内容表现', hint: '单帖级：阅读 / 播放、互动、互动率，爆款自动标记', unit: '帖' },
        { key: 'trend', name: '互动趋势', hint: '互动量走势，爆文自动标出', unit: '次' },
        { key: 'sentiment', name: '评论风向', hint: '评论正负向分布与高频词，负向激增告警', unit: '条' },
      ];

  // 告警规则（可配置）：阈值存本机，界面「⚙ 告警规则」可调，入职后按公司口径改。
  // 引擎逻辑：真实数据接入后按同一规则实时判断；当前演示值（demo）为示例数据。
  const ALERT_RULES = [
    { id: 'wb_drain', chan: 'wb', name: '掉粉告警', metric: '7日净增', op: '<=', unit: '%', def: -2, demo: -3.2, demoText: '7日净增 -3.2%', fix: '检查近期内容类型分布，回到近期互动最高的话题线' },
    { id: 'taptap_score', chan: 'taptap', name: '负向激增告警', metric: '评分 7日降幅', op: '>=', unit: '', def: 0.3, demo: 0.3, demoText: '评分 6.8 → 6.5', fix: '拉取新增差评主题聚类，反馈研发并准备社区回应' },
  ];

  function ruleThresholds() {
    try { return JSON.parse(localStorage.getItem('go_watch_rules') || '{}'); } catch (e) { return {}; }
  }
  // 用户自定义规则（整条自由输入，存本机）
  function extraRules() {
    try { return JSON.parse(localStorage.getItem('go_watch_rules_extra') || '[]'); } catch (e) { return []; }
  }
  function allRules() {
    return ALERT_RULES.concat(extraRules());
  }
  function ruleOf(r) {
    const t = ruleThresholds()[r.id];
    if (t === undefined || t === null || t === '') return r.def;
    const v = Number(t);
    return Number.isFinite(v) ? v : r.def;
  }
  function triggered(r) {
    const t = ruleOf(r);
    return r.op === '<=' ? r.demo <= t : r.demo >= t;
  }
  function ruleText(r) {
    const t = ruleOf(r);
    return `${r.metric} ${r.op === '<=' ? '≤' : '≥'} ${t}${r.unit} → ${r.name}`;
  }
  function ruleDemoText(r) {
    return r.demoText || `${r.metric} ${r.demo}${r.unit}`;
  }
  // 某游戏某渠道当前触发中的告警（演示值判断；非案例游戏暂无数据不产生告警）
  function chanAlerts(cid, gameId) {
    if (gameId !== 'zhuxian2') return [];
    return allRules().filter(r => r.chan === cid && triggered(r))
      .map(r => ({ rule: ruleText(r), val: ruleDemoText(r), fix: r.fix }));
  }

  function ensureCss() {
    if (document.getElementById('watchCss')) return;
    const s = document.createElement('style');
    s.id = 'watchCss';
    s.textContent = `
      .gw-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:6px 0 22px}
      .gw-head h1{font-size:26px;margin:0 0 6px}
      .gw-head .sub{margin:0}
      .gw-hero{border-radius:18px;background:var(--grad-hero,#2b3fa8);color:#fff;padding:24px 26px;position:relative;overflow:hidden;box-shadow:0 14px 34px -14px color-mix(in srgb,var(--g1,#3e63dd) 55%,transparent)}
      .gw-hero::after{content:'';position:absolute;right:-70px;top:-70px;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,.09)}
      .gw-hero::before{content:'';position:absolute;left:38%;bottom:-90px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.05)}
      .gw-hero>*{position:relative;z-index:1}
      .gw-hero h1{color:#fff;margin:0 0 6px;padding-left:0}
      .gw-hero h1::before{display:none}
      .gw-hero .sub{color:rgba(255,255,255,.8);margin:0}
      .gw-hero .gw-tabs{margin:16px 0 0}
      .gw-hero .gw-tab{border-color:rgba(255,255,255,.3);color:rgba(255,255,255,.88);background:rgba(255,255,255,.08);backdrop-filter:blur(6px)}
      .gw-hero .gw-tab:hover{background:rgba(255,255,255,.16);color:#fff;text-decoration:none}
      .gw-hero .gw-tab.on{background:#fff;color:var(--g1,#3e63dd);border-color:transparent;font-weight:700}
      .gw-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 18px}
      .gw-tab{font-size:13px;padding:7px 14px;border-radius:999px;border:1px solid var(--line-soft,rgba(255,255,255,.14));color:var(--sub,#9aa3ad);text-decoration:none;transition:all 140ms ease}
      .gw-tab.on{border-color:transparent;background:var(--grad,#3e63dd);color:#fff;font-weight:600;box-shadow:0 2px 8px -2px color-mix(in srgb,var(--g2,#7c5ce6) 45%,transparent)}
      .gw-mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
      .gw-mcard{background:var(--card,var(--surface,#fff));border:1px solid var(--line-soft,#e7dfcf);border-radius:16px;padding:18px 18px 16px;display:flex;flex-direction:column;gap:8px;color:var(--ink,#1f2328);box-shadow:var(--shadow-2,0 2px 6px rgba(0,0,0,.04));transition:transform 160ms ease,border-color 160ms ease}
      .gw-mcard:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--g1,#3e63dd) 30%,var(--line-soft,#ddd))}
      .gw-mcard h3{margin:0;font-size:15px;display:flex;align-items:center;gap:8px}
      .gw-mcard h3 .mno{width:22px;height:22px;border-radius:7px;background:var(--grad-soft,rgba(62,99,221,.1));color:var(--g1,#3e63dd);display:grid;place-items:center;font-size:11.5px;font-weight:700;flex:none}
      .gw-mcard .hint{font-size:12.5px;color:var(--sub,#8a8f98);line-height:1.6;margin:0}
      .gw-mcard .mplace{height:74px;border-radius:10px;border:1px dashed var(--line,rgba(0,0,0,.16));background:var(--sunk,#f3f3f5);display:grid;place-items:center;font-size:12px;color:var(--sub,#9aa3ad)}
      .gw-table{width:100%;border-collapse:collapse}
      .gw-table th,.gw-table td{padding:11px 12px;border-bottom:1px solid var(--line-soft,#eee);font-size:13px;text-align:left}
      .gw-table th{font-size:12px;color:var(--ink-3,#86868d);font-weight:600;background:color-mix(in srgb,var(--g1,#3e63dd) 4%,transparent)}
      .gw-table tbody tr{transition:background 120ms ease}
      .gw-table tbody tr:hover{background:var(--hover,rgba(0,0,0,.04))}
      .gw-defs{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
      .gw-def{border:1px solid var(--line-soft,rgba(255,255,255,.1));border-radius:12px;padding:12px 14px;background:var(--surface,#fff);box-shadow:var(--shadow-1,0 1px 2px rgba(0,0,0,.04));transition:border-color 140ms ease}
      .gw-def:hover{border-color:color-mix(in srgb,var(--g1,#3e63dd) 32%,var(--line-soft,#ddd))}
      .gw-def b{font-size:13px}
      .gw-def p{margin:4px 0 0;font-size:12.5px;color:var(--sub,#9aa3ad);line-height:1.6}
      .gw-alert{border-left:4px solid var(--warn,#e5484d);border-radius:12px;padding:13px 16px;background:var(--warn-soft,rgba(229,72,77,.07));margin-bottom:10px}
      .gw-empty{border:1px dashed var(--line,rgba(0,0,0,.16));border-radius:14px;padding:26px 20px;text-align:center;color:var(--sub,#9aa3ad);margin-top:12px;background:var(--sunk,#f6f6f7)}
      .gw-empty .big{display:block;font-size:26px;margin-bottom:6px;opacity:.7}
      .gw-back{display:inline-flex;align-items:center;gap:5px;color:var(--ink-3,#86868d);font-size:12.5px;text-decoration:none;margin:0 0 8px}
      .gw-back:hover{color:var(--g1,#3e63dd);text-decoration:none}
      @media(max-width:800px){.gw-defs{grid-template-columns:1fr}}
    `;
    document.head.appendChild(s);
  }

  function addGameModal() {
    PS.modal({
      title: '添加游戏',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:13px;line-height:1.6">添加后出现在 L2 菜单：<b>一个游戏一个 tab</b>，点进去按渠道独立监控。<b>5 个公开渠道自动挂载</b>（可停用），公众号需授权、按需开通。已添加的游戏保存在本机。</div>
        <div class="stack tight">
          <label class="sub" for="gwNewName">游戏名称（必填）</label>
          <input id="gwNewName" type="text" placeholder="例：幻塔" autocomplete="off">
        </div>
        <div class="stack tight">
          <label class="sub" for="gwNewStudio">厂商 / 发行（可选）</label>
          <input id="gwNewStudio" type="text" placeholder="例：完美世界" autocomplete="off">
        </div>
        <div class="gw-defs">
          <div class="gw-def"><b>公开可抓</b><p>微博 / B站 / 抖音 / 小红书 / TapTap：公开页面采集，无需登录</p></div>
          <div class="gw-def"><b>需授权接入</b><p>公众号后台、各平台创作中心导出：需官方权限</p></div>
        </div>
      </div>`,
      foot: `<button class="btn ghost" data-close>取消</button><button class="btn primary" id="gwAddConfirm">添加</button>`,
    });
    const inp = document.getElementById('gwNewName');
    document.getElementById('gwAddConfirm')?.addEventListener('click', () => {
      const name = (inp?.value || '').trim();
      if (!name) return PS.toast('先填游戏名称', 'warn');
      if (GAMES.some(g => g.name === name)) return PS.toast('该游戏已在监控列表', 'warn');
      const studio = (document.getElementById('gwNewStudio')?.value || '').trim() || '—';
      const id = 'g' + Date.now().toString(36);
      GAMES.push({ id, name, studio, role: '自研', note: '公开渠道监控，一个游戏一个 tab，按渠道独立监控' });
      saveExtraGames(GAMES.filter(g => !BASE_GAMES.some(b => b.id === g.id)));
      document.querySelector('[data-close]')?.click();
      PS.toast('已添加：' + name);
      setTimeout(() => { location.hash = '#watch/' + id; }, 260);
    });
  }

  // 告警规则自定义：阈值存本机，保存即时生效（触发中的告警立刻按新阈值重算）
  function rulesModal() {
    const extras = extraRules();
    PS.modal({
      title: '告警规则',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">每条告警 = <b>渠道 + 指标 + 条件 + 阈值</b>。内置规则只改阈值；自定义规则整条自由输入。保存后<b>立即按新口径重算</b>：当前值满足条件才触发。入职后接真实数据，同一套规则实时判断。</div>
        <b style="font-size:13px">内置规则（改阈值）</b>
        ${ALERT_RULES.map(r => {
          const c = CHANS.find(x => x.id === r.chan);
          const t = ruleOf(r);
          return `<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;padding:8px 2px;border-bottom:1px dashed var(--line-soft)">
            <b style="font-size:13px;min-width:56px">${c ? PS.esc(c.name) : ''}</b>
            <span class="sub" style="font-size:12.5px">${PS.esc(r.metric)} ${r.op === '<=' ? '≤' : '≥'} <input type="number" data-rule="${r.id}" value="${t}" style="width:72px;padding:4px 8px;margin:0 2px">${r.unit} → ${PS.esc(r.name)}</span>
            <span class="sub" style="font-size:11.5px">当前值：${PS.esc(ruleDemoText(r))}</span>
          </div>`;
        }).join('')}
        <div class="row" style="justify-content:space-between;align-items:center">
          <b style="font-size:13px">自定义规则（整条自由输入）</b>
          <button type="button" class="btn ghost s" id="gwRuleAdd">＋ 新增规则</button>
        </div>
        <div id="gwRuleList" class="stack" style="gap:8px">${extras.map(ruleRow).join('')}</div>
        <p class="sub" style="font-size:12px;margin:0">自定义规则随输入实时判定：当前值满足「指标 条件 阈值」即触发告警，挂在对应渠道下。新增的渠道用「配置渠道」添加。</p>
      </div>`,
      foot: `<button class="btn ghost" data-close>取消</button><button class="btn primary" id="gwRulesSave">保存</button>`,
      onOpen(mb, close) {
        function freshRow() {
          return ruleRow({ id: 'cx' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), chan: 'wb', name: '', metric: '', op: '<=', def: 0, demo: 0, fix: '' });
        }
        mb.querySelector('#gwRuleAdd').onclick = () => {
          const list = mb.querySelector('#gwRuleList');
          const wrap = document.createElement('div');
          wrap.innerHTML = freshRow();
          list.appendChild(wrap.firstElementChild);
        };
        mb.querySelector('#gwRuleList').addEventListener('click', (ev) => {
          const del = ev.target.closest('[data-del]');
          if (del) del.closest('.gw-rule-custom').remove();
        });
        mb.querySelector('#gwRulesSave').onclick = () => {
          const map = ruleThresholds();
          let builtin = 0;
          mb.querySelectorAll('[data-rule]').forEach(inp => {
            const v = Number(inp.value);
            if (!Number.isFinite(v)) return PS.toast('内置规则阈值必须是数字', 'warn');
            map[inp.dataset.rule] = v;
            builtin++;
          });
          const kept = [];
          let bad = null;
          mb.querySelectorAll('.gw-rule-custom').forEach(row => {
            const f = (k) => row.querySelector(`[data-f="${k}"]`).value;
            const chan = f('chan'), name = f('name').trim(), metric = f('metric').trim();
            const thr = Number(f('thr')), demo = Number(f('demo'));
            if (!chan || !name || !metric) { bad = '渠道、告警名、指标都要填'; return; }
            if (!Number.isFinite(thr) || !Number.isFinite(demo)) { bad = '阈值和当前值必须是数字'; return; }
            kept.push({ id: row.dataset.cid, chan, name, metric, op: f('op'), unit: f('unit').trim(), def: thr, demo, fix: f('fix').trim() });
            map[row.dataset.cid] = thr;
          });
          if (bad) return PS.toast(bad, 'warn');
          localStorage.setItem('go_watch_rules', JSON.stringify(map));
          localStorage.setItem('go_watch_rules_extra', JSON.stringify(kept));
          close();
          PS.toast(`告警规则已保存（内置 ${builtin} 条 + 自定义 ${kept.length} 条），立即重算 ✓`, 'good');
          PS.route();
        };
      },
    });
  }

  function ruleRow(r) {
    const t = ruleOf(r);
    return `<div class="gw-rule-custom" data-cid="${r.id}" style="padding:8px;border:1px solid var(--line-soft);border-radius:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">
      <select data-f="chan" style="padding:4px 6px">${CHANS.map(c => `<option value="${c.id}" ${c.id === r.chan ? 'selected' : ''}>${PS.esc(c.name)}</option>`).join('')}</select>
      <input data-f="name" placeholder="告警名" value="${PS.esc(r.name)}" style="width:96px;padding:4px 6px">
      <input data-f="metric" placeholder="指标（如 连续无新评论天数）" value="${PS.esc(r.metric)}" style="width:170px;padding:4px 6px">
      <select data-f="op" style="padding:4px 6px"><option value="<=" ${r.op === '<=' ? 'selected' : ''}>≤</option><option value=">=" ${r.op === '>=' ? 'selected' : ''}>≥</option></select>
      <input type="number" data-f="thr" placeholder="阈值" value="${t}" style="width:64px;padding:4px 6px">
      <input data-f="unit" placeholder="单位" value="${PS.esc(r.unit || '')}" style="width:52px;padding:4px 6px">
      <span class="sub" style="font-size:12px">触发，当前值</span>
      <input type="number" data-f="demo" placeholder="当前值" value="${r.demo}" style="width:64px;padding:4px 6px">
      <input data-f="fix" placeholder="处理建议（触发时展示）" value="${PS.esc(r.fix || '')}" style="width:180px;padding:4px 6px">
      <button type="button" class="btn ghost s" data-del style="padding:4px 8px">✕</button>
    </div>`;
  }

  function handleOf(game, c) {
    if (!c.builtin) return c.handle || '@' + game.name;
    if (game.id !== 'zhuxian2') return c.id === 'taptap' ? game.name : '@' + game.name;
    return c.handle;
  }

  function weeklyReportModal(g) {
    g = g || GAMES[0];
    const perChan = { wb: 4, bili: 3, dy: 2, xhs: 2, taptap: 1 };
    const gain = { wb: '微博 +1,240', bili: 'B站 +2,100', dy: '抖音 +3,860', xhs: '小红书 —', taptap: 'TapTap +310' };
    const on = CHANS.filter(c => !(g.chansOff || []).includes(c.id));
    const total = on.reduce((s, c) => s + (perChan[c.id] || 0), 0);
    const detail = on.map(c => `${PS.esc(c.name)} ${perChan[c.id] || 0}`).join(' · ');
    const gainLine = on.map(c => gain[c.id] || `${PS.esc(c.name)} 待接入`).join(' · ');
    PS.modal({
      title: `周度渠道诊断 · ${PS.esc(g.name)}`,
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">规则引擎按「本周发布 / 互动 / 涨粉 + 最佳最差一条」模板自动生成，<b>零手填</b>；渠道数按当前启用渠道实时统计。<b>以下各项数值为示例数据</b>，接入真实账号后自动替换。</div>
        <div class="card" style="padding:16px 18px;box-shadow:none">
          <b style="font-size:13.5px">${PS.esc(g.name)} · 官号周报（12.01 – 12.07）</b>
          <div class="gw-defs" style="margin-top:10px">
            <div class="gw-def"><b>本周发布</b><p>${on.length} 渠道共 ${total} 条（${detail}）</p></div>
            <div class="gw-def"><b>互动总量</b><p>28.4 万（周环比 +6.2%）</p></div>
            <div class="gw-def"><b>涨粉</b><p>${gainLine}</p></div>
            <div class="gw-def"><b>掉粉预警</b><p>微博 7日净增 -3.2%，触发告警，建议回到近期互动最高的话题线</p></div>
          </div>
          <div class="gw-defs" style="margin-top:10px">
            <div class="gw-def"><b>本周最佳</b><p>抖音「新门派实机首曝」：播放 86 万，互动率 9.4%，爆款（≥渠道均值 2 倍）</p></div>
            <div class="gw-def"><b>本周最差</b><p>微博「维护公告」：互动率 0.3%，建议公告类并入周末话题合发</p></div>
          </div>
        </div>
      </div>`,
      foot: `<button class="btn" data-close>关闭</button>`,
    });
  }

  // 渠道管理：内置 5 渠道自动挂载可停用；新增社媒进全局渠道池（所有游戏自动挂载）；自定义渠道可删
  function chansModal(g) {
    PS.modal({
      title: `渠道管理 · ${PS.esc(g.name)}`,
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">内置 5 个公开渠道<b>自动挂载、可停用</b>；新增社媒加入全局渠道池，<b>所有游戏自动挂载</b>；公众号需官方后台权限，开通后出现在此列表。</div>
        ${CHANS.map(c => {
          const on = !(g.chansOff || []).includes(c.id);
          return `<div class="row" style="gap:8px;align-items:center;padding:8px 2px;border-bottom:1px dashed var(--line-soft)">
            <input type="checkbox" data-chan="${c.id}" ${on ? 'checked' : ''}>
            <b style="font-size:13px">${PS.esc(c.name)}</b>
            <span class="sub" style="font-size:12px">${PS.esc(handleOf(g, c))}</span>
            ${c.adapt ? `<span class="pill accent" style="font-size:10px">指标适配</span>` : ''}
            <span class="grow"></span>
            ${c.builtin ? '<span class="sub" style="font-size:11px">内置</span>' : `<button type="button" class="btn s ghost" data-delchan="${c.id}" style="color:#e5484d;border-color:#e5484d">删除</button>`}
          </div>`;
        }).join('')}
        <div class="gw-defs" style="margin-top:10px">
          <div class="gw-def">
            <b>＋ 新增社媒渠道</b>
            <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
              <input id="gwChanNewName" type="text" placeholder="渠道名，例：快手" style="flex:1;min-width:110px" autocomplete="off">
              <input id="gwChanNewHandle" type="text" placeholder="账号名，例：@诛仙2手游" style="flex:1;min-width:130px" autocomplete="off">
              <button type="button" class="btn primary s" id="gwChanAddBtn">添加</button>
            </div>
            <p style="margin:6px 0 0;font-size:12px;color:var(--sub,#9aa3ad)">新渠道自动套用通用指标模板（粉丝与增长 / 内容表现 / 互动趋势 / 评论风向），接入数据源后自动出图。</p>
          </div>
        </div>
      </div>`,
      foot: `<button class="btn ghost" data-close>取消</button><button class="btn primary" id="gwChansSave">保存</button>`,
    });

    // 弹窗关闭后重渲染渠道 tab（新增/删除渠道池变化即时反映）
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => setTimeout(() => PS.route?.(), 100)));

    document.getElementById('gwChansSave')?.addEventListener('click', () => {
      const off = [...document.querySelectorAll('[data-chan]')].filter(cb => !cb.checked).map(cb => cb.dataset.chan);
      g.chansOff = off;
      CHANS_OFF[g.id] = off;
      saveChansOff(CHANS_OFF);
      document.querySelector('[data-close]')?.click();
      PS.toast('渠道配置已保存');
      setTimeout(() => { PS.route?.(); }, 260);
    });

    document.getElementById('gwChanAddBtn')?.addEventListener('click', () => {
      const name = (document.getElementById('gwChanNewName')?.value || '').trim();
      const handle = (document.getElementById('gwChanNewHandle')?.value || '').trim();
      if (!name) return PS.toast('先填渠道名', 'warn');
      if (CHANS.some(c => c.name === name)) return PS.toast('该渠道已存在', 'warn');
      const c = { id: 'cx' + Date.now().toString(36), name, handle: handle || '@' + g.name, builtin: false };
      CHANS.push(c);
      saveExtraChans(CHANS.filter(x => !x.builtin));
      document.querySelector('[data-close]')?.click();
      PS.toast('已添加渠道：' + name + '（所有游戏自动挂载）');
      setTimeout(() => chansModal(g), 300);
    });

    document.querySelectorAll('[data-delchan]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delchan;
        const i = CHANS.findIndex(c => c.id === id);
        if (i < 0) return;
        const name = CHANS[i].name;
        CHANS.splice(i, 1);
        saveExtraChans(CHANS.filter(x => !x.builtin));
        delete CHANS_OFF[id];
        saveChansOff(CHANS_OFF);
        document.querySelector('[data-close]')?.click();
        PS.toast('已删除渠道：' + name);
        setTimeout(() => chansModal(g), 300);
      });
    });
  }
  function overviewView() {
    ensureCss();
    return `
      <div class="stack" style="padding:4px 0 40px">
        <div class="gw-hero">
          <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap">
            <div>
              <h1>监控总览</h1>
              <p class="sub">官号矩阵健康度：告警 + 全渠道横向对比。对象：<b style="color:#fff">${GAMES.map(g => PS.esc(g.name)).join('、')}</b></p>
            </div>
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <button type="button" class="btn s" id="gwReportBtn" style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.3);color:#fff">生成周度诊断</button>
              <button type="button" class="btn s" id="gwAddBtn" style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.3);color:#fff">＋ 添加游戏</button>
            </div>
          </div>
        </div>

        <div class="card" style="padding:18px 20px">
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
            <b style="font-size:14px">告警</b>
            <span class="pill wait">示例数据</span>
            <span class="sub" style="font-size:12px">规则引擎纯计算：阈值满足自动标出，按游戏分组，一眼定位出问题的对象。当前为示例数据，接入后按真实指标判断。</span>
            <span class="grow"></span>
            <button type="button" class="btn ghost s" id="gwRulesBtn">⚙ 告警规则</button>
          </div>
          ${GAMES.map(g => {
            const rows = [];
            CHANS.forEach(c => {
              if ((g.chansOff || []).includes(c.id)) return;
              const chAlerts = chanAlerts(c.id, g.id);
              chAlerts.forEach(a => rows.push({ c, a }));
            });
            return `
              <div class="gw-alert" style="margin-top:12px">
                <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
                  <b style="font-size:13.5px">${PS.esc(g.name)}</b>
                  ${rows.length ? '' : '<span class="pill good">✓ 无告警</span>'}
                </div>
                ${rows.map(({ c, a }) => `
                  <div style="margin-top:10px;padding:10px 12px;border:1px solid var(--line-soft);border-radius:10px">
                    <div class="row" style="gap:8px;flex-wrap:wrap"><b>${c ? PS.esc(c.name) : ''}</b><span class="pill warn">${PS.esc(a.rule)}</span><span class="sub mono" style="font-size:12px">${PS.esc(a.val)}</span></div>
                    <div class="sub" style="margin-top:4px">建议：${PS.esc(a.fix)}</div>
                    <div style="margin-top:8px"><a class="btn s" href="#watch/${g.id}/${c.id}">定位查看 ›</a></div>
                  </div>`).join('')}
              </div>`;
          }).join('')}
        </div>

        <div class="card" style="padding:18px 20px">
          <b style="font-size:14px">横向对比（全渠道一张表，不跨渠道相加成「总粉丝」）</b>
          <div style="margin-top:10px;border:1px solid var(--line-soft);border-radius:12px;overflow:hidden">
            <table class="gw-table">
              <thead><tr><th>游戏</th><th>渠道</th><th>账号</th><th>粉丝 / 关注</th><th>7日净增</th><th>30天发布</th><th>平均互动</th><th>状态</th><th></th></tr></thead>
              <tbody>
                ${GAMES.map(g => CHANS.filter(c => !(g.chansOff || []).includes(c.id)).map(c => `
                  <tr>
                    <td><b>${PS.esc(g.name)}</b></td>
                    <td>${c.name}</td>
                    <td>${PS.esc(handleOf(g, c))}</td>
                    <td>—</td><td>—</td><td>—</td><td>—</td>
                    <td><span class="sub" style="font-size:12px">○ 待接入</span></td>
                    <td><a class="btn s" href="#watch/${g.id}/${c.id}">详情 ›</a></td>
                  </tr>`).join('')).join('')}
              </tbody>
            </table>
          </div>
          <p class="sub" style="font-size:12.5px;margin:10px 0 0">数据源：公开页面抓取（微博/B站/抖音/小红书/TapTap）。接入后自动回采：掉粉、爆文、评论负向激增自动告警；每周自动出渠道诊断。</p>
        </div>

        <div class="card" style="padding:18px 20px">
          <b style="font-size:14px">监控什么（定义先行，口径先定死）</b>
          <div class="gw-defs" style="margin-top:12px">
            <div class="gw-def"><b>粉丝规模</b><p>各渠道粉丝/关注数，按渠道分别统计，不跨渠道相加</p></div>
            <div class="gw-def"><b>7日净增</b><p>掉粉看口碑事件，涨粉看发布会与活动</p></div>
            <div class="gw-def"><b>30天发布数</b><p>看官号活跃度与节奏是否稳定</p></div>
            <div class="gw-def"><b>平均互动</b><p>（赞+评+转）/条数，衡量内容质量而非粉丝量</p></div>
            <div class="gw-def"><b>爆款率</b><p>互动 ≥ 渠道均值 2 倍的帖数占比，看内容上限</p></div>
            <div class="gw-def"><b>评论情绪</b><p>正负向分布与高频词，负向激增告警</p></div>
          </div>
        </div>
      </div>`;
  }

  // ================= L2 游戏详情（L3 = 渠道 tab，指标区块纵向） =================
  function gameView(game, ch) {
    ensureCss();
    const chans = CHANS.filter(c => !(game.chansOff || []).includes(c.id));
    const cur = chans.some(c => c.id === ch) ? ch : chans[0].id;
    const c = chans.find(x => x.id === cur);
    // 告警按规则引擎实时判断：阈值满足才触发（阈值可在总览页「⚙ 告警规则」调整）
    const alerts = chanAlerts(cur, game.id);
    const metrics = METRICS(c);
    const isBase = BASE_GAMES.some(b => b.id === game.id);
    return `
      <div class="stack" style="padding:4px 0 40px">
        <a class="gw-back" href="#watch">← 监控总览</a>
        <div class="gw-hero">
          <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap">
            <div>
              <h1>${PS.esc(game.name)}</h1>
              <p class="sub">${PS.esc(game.studio)} · ${PS.esc(game.role)}。${PS.esc(game.note)}</p>
            </div>
            ${isBase ? '' : `<button type="button" class="btn s" id="gwRemoveBtn" style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.35);color:#fff">移除监控</button>`}
          </div>
          <div class="gw-tabs">
            ${chans.map(x => `<a class="gw-tab ${x.id === cur ? 'on' : ''}" href="#watch/${game.id}/${x.id}">${x.name}</a>`).join('')}
          </div>
        </div>

        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
          <div>
            <b style="font-size:14px">${c.name} · ${PS.esc(handleOf(game, c))}</b>
            ${c.adapt ? `<span class="pill accent" style="margin-left:8px">指标适配</span><div class="sub" style="font-size:12px;margin-top:2px">${PS.esc(c.adapt)}</div>` : ''}
            ${chans.length < CHANS.length ? `<div class="sub" style="font-size:11.5px;margin-top:2px">已停用 ${CHANS.length - chans.length} 个渠道（配置渠道可恢复）</div>` : ''}
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            <button type="button" class="btn ghost s" id="gwChansBtn">配置渠道</button>
            <button type="button" class="btn primary s" id="gwChanReportBtn">生成周度诊断</button>
          </div>
        </div>

        ${alerts.length ? `
        <div class="card" style="padding:16px 20px">
          <div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:14px">${c.name}告警</b><span class="sub" style="font-size:12px">规则引擎纯计算，阈值触发自动标出。</span></div>
          ${alerts.map(a => `
            <div class="gw-alert" style="margin-top:12px">
              <div class="row" style="gap:8px;flex-wrap:wrap"><span class="pill warn">${PS.esc(a.rule)}</span><span class="sub mono" style="font-size:12px">${PS.esc(a.val)}</span></div>
              <div class="sub" style="margin-top:4px">建议：${PS.esc(a.fix)}</div>
            </div>`).join('')}
        </div>` : ''}

        <div class="gw-mgrid">
          ${metrics.map((m, i) => `
            <div class="gw-mcard">
              <h3><span class="mno">${i + 1}</span>${m.name}</h3>
              <p class="hint">${PS.esc(m.hint)} · 单位：${m.unit}</p>
              <div class="mplace">接入后自动出图 · 当前占位</div>
            </div>`).join('')}
        </div>

        <div class="card" style="padding:18px 20px">
          <b style="font-size:14px">数据接入方式</b>
          <div class="gw-defs" style="margin-top:12px">
            <div class="gw-def"><b>公开页面采集</b><p>微博 / B站 / 抖音 / 小红书 / TapTap 公开数据，后端定时抓取写 SQLite</p></div>
            <div class="gw-def"><b>创作中心导出</b><p>各平台创作中心导出 CSV 手动导入</p></div>
            <div class="gw-def"><b>公众号（需授权）</b><p>需官方后台权限</p></div>
            <div class="gw-def"><b>周度渠道诊断</b><p>规则引擎自动出：本周发布/互动/涨粉 + 最佳最差一条</p></div>
          </div>
        </div>
      </div>`;
  }

  PS.pages.__watchReport = function () { weeklyReportModal(); };
  PS.pages.watch = function (sub, arg) {
    ensureCss();
    if (!sub) {
      const main = PS.shell('watch', [['官号监控', '#watch'], ['监控总览', '#watch']], overviewView());
      main.querySelector('#gwAddBtn')?.addEventListener('click', addGameModal);
      main.querySelector('#gwReportBtn')?.addEventListener('click', () => weeklyReportModal(GAMES[0]));
      main.querySelector('#gwRulesBtn')?.addEventListener('click', rulesModal);
      return;
    }
    const g = GAMES.find(x => x.id === sub);
    if (!g) {
      PS.shell('watch', [['官号监控', '#watch'], ['未找到', '#watch']],
        `<div class="card" style="padding:20px">未找到该游戏。<a href="#watch">返回监控总览</a></div>`);
      return;
    }
    // active 必须传完整子路由，L2 高亮（subTabsFor on 条件）才能跟随
    const main = PS.shell('watch/' + g.id, [['官号监控', '#watch'], [g.name, '#watch/' + g.id]], gameView(g, arg));
    main.querySelector('#gwChanReportBtn')?.addEventListener('click', () => weeklyReportModal(g));
    main.querySelector('#gwRemoveBtn')?.addEventListener('click', () => {
      PS.modal({
        title: '移除监控',
        body: `<div class="stack">
          <div class="callout-warm" style="font-size:13px;line-height:1.6">将「<b>${PS.esc(g.name)}</b>」从官号监控列表移除，L2 标签同步下线。公开渠道的采集数据在后端库，重新添加即可恢复监控。</div>
        </div>`,
        foot: `<button class="btn ghost" data-close>取消</button><button class="btn" id="gwRemoveConfirm" style="background:#e5484d;border-color:#e5484d;color:#fff">确认移除</button>`,
      });
      document.getElementById('gwRemoveConfirm')?.addEventListener('click', () => {
        const i = GAMES.findIndex(x => x.id === g.id);
        if (i >= 0) GAMES.splice(i, 1);
        saveExtraGames(GAMES.filter(x => !BASE_GAMES.some(b => b.id === x.id)));
        document.querySelector('[data-close]')?.click();
        PS.toast('已移除：' + g.name);
        setTimeout(() => { location.hash = '#watch'; }, 260);
      });
    });
    main.querySelector('#gwChansBtn')?.addEventListener('click', () => chansModal(g));
  };
})();
