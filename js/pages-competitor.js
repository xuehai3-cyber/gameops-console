/* 竞品雷达 · 只做竞品，N 个可配置
   默认落地页=全部动态（不占菜单），L2=竞品列表（随增随删），L3=版本动态/活动拆解/社区热点/商业化节奏
   求职演示态：3 个示例竞品，数据待接入 */
(function () {
  'use strict';
  const PS = window.PS;

  const BASE_COMPS = [
    { id: 'td', name: '天涯明月刀世界', studio: '腾讯·北极光', sample: true },
    { id: 'nsh', name: '逆水寒手游', studio: '网易', sample: true },
    { id: 'ys', name: '原神', studio: '米哈游', sample: true },
  ];

  function extraComps() {
    try { return JSON.parse(localStorage.getItem('go_comp_extra') || '[]'); } catch (e) { return []; }
  }
  function comps() { return BASE_COMPS.concat(extraComps()); }

  // 竞品详情页内 L3：四维度
  const DIMS = [
    { key: 'version', name: '版本动态', hint: '版本公告 / 更新节奏 / 玩法迭代，官网列表页 + 公众号单篇直连' },
    { key: 'event', name: '活动拆解', hint: '拆机制层：规则 / 奖励 / 钩子，与数据中台「活动复盘」（数据层）分工明确' },
    { key: 'community', name: '社区热点', hint: '玩家讨论热点与情绪，TapTap 评论 + 社区热帖' },
    { key: 'monetize', name: '商业化节奏', hint: '付费点上新 / 卡池 / 礼包节奏，只记录公开可见信息' },
  ];

  // 今日动态速览（示例数据）
  const DEMO_FEED = [
    { g: '天涯明月刀世界', type: '版本公告', at: '今日', text: '新版本「沧海一粟」公告：新门派 + 时装联动', take: '版本前 3 天集中放出预告，学它的预热节奏' },
    { g: '逆水寒手游', type: '联动活动', at: '今日', text: '× 知名国漫联动：签到 + 限时外观 + 话题征集', take: '联动走「签到拉留存 + 话题拉 UGC」双钩子' },
    { g: '原神', type: '角色 PV', at: '今日', text: '新角色 PV 全平台同步首发，B站首小时播放量冲榜', take: 'PV 首发选 B站 + 全平台同步，抢占首小时热度' },
  ];

  function ensureCss() {
    if (document.getElementById('cmpCss')) return;
    const s = document.createElement('style');
    s.id = 'cmpCss';
    s.textContent = `
      .cmp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:6px 0 22px}
      .cmp-head h1{font-size:26px;margin:0 0 6px}.cmp-head .sub{margin:0}
      .cmp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
      .cmp-card{background:var(--surface,#fff);border:1px solid var(--line-soft,#e7dfcf);border-radius:16px;padding:20px;color:var(--ink,#1f2328);display:flex;flex-direction:column;gap:10px;box-shadow:var(--shadow-2,0 2px 6px rgba(0,0,0,.04));transition:transform 160ms ease,border-color 160ms ease}
      .cmp-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--g1,#3e63dd) 30%,var(--line-soft,#ddd))}
      .cmp-card h3{margin:0;font-size:16px;color:var(--ink,#1f2328)}
      .cmp-card .meta{font-size:12px;color:var(--sub,#6b7280);display:flex;gap:8px;flex-wrap:wrap}
      .cmp-card .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center}
      .cmp-tag{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--line-soft,#e7dfcf);color:var(--sub,#9b9386);background:var(--sunk,#f3f3f5)}
      .cmp-hero{border-radius:18px;background:var(--grad-hero,#2b3fa8);color:#fff;padding:24px 26px;position:relative;overflow:hidden;box-shadow:0 14px 34px -14px color-mix(in srgb,var(--g1,#3e63dd) 55%,transparent)}
      .cmp-hero::after{content:'';position:absolute;right:-70px;top:-70px;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,.09)}
      .cmp-hero::before{content:'';position:absolute;left:38%;bottom:-90px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.05)}
      .cmp-hero>*{position:relative;z-index:1}
      .cmp-hero h1{color:#fff;margin:0 0 6px}
      .cmp-hero .sub{color:rgba(255,255,255,.8);margin:0}
      .cmp-hero .cmp-tabs{margin:16px 0 0}
      .cmp-hero .cmp-tab{border-color:rgba(255,255,255,.3);color:rgba(255,255,255,.88);background:rgba(255,255,255,.08);backdrop-filter:blur(6px)}
      .cmp-hero .cmp-tab:hover{background:rgba(255,255,255,.16);color:#fff;text-decoration:none}
      .cmp-hero .cmp-tab.on{background:#fff;color:var(--g1,#3e63dd);border-color:transparent;font-weight:700}
      .cmp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 18px}
      .cmp-tab{font-size:13px;padding:7px 14px;border-radius:999px;border:1px solid var(--line-soft,rgba(255,255,255,.14));color:var(--sub,#9aa3ad);text-decoration:none;transition:all 140ms ease}
      .cmp-tab.on{border-color:transparent;background:var(--grad,#3e63dd);color:#fff;font-weight:600;box-shadow:0 2px 8px -2px color-mix(in srgb,var(--g2,#7c5ce6) 45%,transparent)}
      .cmp-panel{background:var(--surface,#fff);border:1px solid var(--line-soft,#e7dfcf);border-radius:16px;padding:18px 20px;color:var(--ink,#1f2328);box-shadow:var(--shadow-2,0 2px 6px rgba(0,0,0,.04))}
      .cmp-empty{border:1px dashed var(--line,rgba(0,0,0,.16));border-radius:14px;padding:28px 20px;text-align:center;color:var(--sub,#9aa3ad);margin-top:12px;background:var(--sunk,#f6f6f7)}
      .cmp-empty .big{display:block;font-size:26px;margin-bottom:6px;opacity:.7}
      .cmp-defs{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}
      .cmp-def{border:1px solid var(--line-soft,rgba(255,255,255,.1));border-radius:12px;padding:12px 14px;background:var(--sunk,rgba(127,127,127,.04))}
      .cmp-def b{font-size:13px}.cmp-def p{margin:4px 0 0;font-size:12.5px;color:var(--sub,#9aa3ad);line-height:1.6}
      .cmp-feed{border:1px solid var(--line-soft,rgba(255,255,255,.1));border-radius:12px;padding:12px 14px;margin-top:10px;border-left:3px solid color-mix(in srgb,var(--g1,#3e63dd) 45%,transparent);background:var(--sunk,#f7f7f8)}
      .cmp-back{display:inline-flex;align-items:center;gap:5px;color:var(--ink-3,#86868d);font-size:12.5px;text-decoration:none;margin:0 0 8px}
      .cmp-back:hover{color:var(--g1,#3e63dd);text-decoration:none}
      @media(max-width:800px){.cmp-defs{grid-template-columns:1fr}}
    `;
    document.head.appendChild(s);
  }

  function addCompetitorModal() {
    PS.modal({
      title: '添加竞品',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">添加后直接上 L2 列表，公开渠道（官网列表页 / 公众号单篇直连 / TapTap 评论）自动挂载采集配置，详情页按四维度归档。</div>
        <label class="sub" style="font-size:12px">竞品名称（必填）</label>
        <input class="input" id="cmpNameIn" placeholder="例如：永劫无间手游">
        <label class="sub" style="font-size:12px">厂商（可选）</label>
        <input class="input" id="cmpStudioIn" placeholder="例如：网易">
      </div>`,
      foot: `<button class="btn ghost" data-close>取消</button><button class="btn primary" id="cmpAddConfirm">添加</button>`,
      onOpen(mb, close) {
        mb.querySelector('#cmpAddConfirm').onclick = () => {
          const name = (mb.querySelector('#cmpNameIn')?.value || '').trim();
          const studio = (mb.querySelector('#cmpStudioIn')?.value || '').trim() || '未填写';
          if (!name) return PS.toast('竞品名称必填', 'warn');
          const list = extraComps();
          list.push({ id: 'c' + Date.now().toString(36), name, studio, sample: false });
          localStorage.setItem('go_comp_extra', JSON.stringify(list));
          close();
          PS.toast(`已添加竞品「${name}」，L2 列表已更新 ✓`, 'good');
          PS.route();
        };
      },
    });
  }

  function handoffModal(g, type, text) {
    PS.modal({
      title: '转入宣发选题池',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:13px;line-height:1.6">竞品动作 → 可抄建议 → <b>一键转入宣发生产线选题池</b>。</div>
        <div class="card" style="padding:16px 18px;box-shadow:none">
          <div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:13.5px">${PS.esc(g)}</b><span class="cmp-tag">${PS.esc(type)}</span></div>
          <p style="margin:8px 0 0;font-size:13px">${PS.esc(text)}</p>
          <p class="sub" style="margin:8px 0 0;font-size:12.5px">→ 已生成选题：<b style="color:var(--g1,#3e63dd)">「${PS.esc(text)}」</b>（状态：待验证，等待人工判断是否跟进）</p>
        </div>
      </div>`,
      foot: `<button class="btn" data-close>关闭</button>`,
    });
  }

  // ================= 默认落地页：全部动态（不占 L2 菜单） =================
  function feedView() {
    ensureCss();
    const list = comps();
    const cards = list.map(g => `
      <div class="cmp-card">
        <div class="meta"><span class="cmp-tag">${g.sample ? '示例' : '竞品'}</span><span>${g.studio}</span></div>
        <h3>${g.name}</h3>
        <div class="meta">版本动态 · 活动拆解 · 社区热点 · 商业化节奏</div>
        <div class="foot"><span class="cmp-tag">○ 待接入</span>
          <a class="btn s" href="#competitor/${g.id}">查看 ›</a></div>
      </div>`).join('');
    return `
      <div class="stack" style="padding:4px 0 40px">
        <div class="cmp-hero">
          <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap">
            <div>
              <h1>全部动态</h1>
              <p class="sub">今日所有竞品动作速览 + 自动对比。只做竞品，自家产品的数据在官号监控里看。</p>
            </div>
            <button type="button" class="btn s" id="cmpAddBtn" style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.3);color:#fff">＋ 添加竞品</button>
          </div>
        </div>

        <div class="cmp-panel">
          <b style="font-size:14px">今日动态速览</b>
          <span class="cmp-tag">示例数据 · 接入采集器后替换</span>
          ${DEMO_FEED.map((f, i) => `
            <div class="cmp-feed">
              <div class="row" style="gap:8px;flex-wrap:wrap;justify-content:space-between">
                <div class="row" style="gap:8px;flex-wrap:wrap"><b>${f.g}</b><span class="cmp-tag">${f.type}</span><span class="sub mono" style="font-size:11px">${f.at}</span></div>
                <button type="button" class="btn s" onclick="PS.pages.__handoff(${i})">转选题 ›</button>
              </div>
              <div style="font-size:13px;margin-top:4px">${f.text}</div>
              <div class="sub" style="font-size:12px;margin-top:4px">可抄建议：${f.take} <span style="opacity:.7">（⚠️ 自动提炼未验证）</span></div>
            </div>`).join('')}
        </div>

        <div class="cmp-panel" style="margin-bottom:16px">
          <b style="font-size:14px">竞品横向对比（近 30 天）</b>
          <table class="gw-table" style="margin-top:10px;width:100%;border-collapse:collapse">
            <thead><tr><th style="text-align:left;padding:8px 10px;font-size:12px;color:var(--sub,#6b7280)">竞品</th><th>版本公告</th><th>活动</th><th>社区热点</th><th>商业化动作</th><th>状态</th></tr></thead>
            <tbody>
              ${list.map(g => `<tr>
                <td style="padding:8px 10px"><b>${g.name}</b></td>
                <td style="padding:8px 10px">—</td><td style="padding:8px 10px">—</td><td style="padding:8px 10px">—</td><td style="padding:8px 10px">—</td>
                <td style="padding:8px 10px"><span class="sub" style="font-size:12px">○ 待接入</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
          <p class="sub" style="font-size:12.5px;margin:10px 0 0">数据源：官网列表页 + 公众号单篇直连 + TapTap 评论，全部公开可抓。接入后每个竞品四维度自动归档。</p>
        </div>

        <div class="cmp-grid">${cards}</div>
      </div>`;
  }

  // ================= L2 竞品详情（L3 = 四维度页内 tab，入 hero） =================
  function gameView(g, arg) {
    ensureCss();
    const cur = DIMS.some(d => d.key === arg) ? arg : DIMS[0].key;
    const d = DIMS.find(x => x.key === cur);
    const tabsHtml = DIMS.map(x => `<a class="cmp-tab ${x.key === cur ? 'on' : ''}" href="#competitor/${g.id}/${x.key}">${x.name}</a>`).join('');
    return `
      <div class="stack" style="padding:4px 0 40px">
        <a class="cmp-back" href="#competitor">← 全部动态</a>
        <div class="cmp-hero">
          <h1>${g.name}</h1>
          <p class="sub">${g.studio} · ${g.sample ? '示例条目' : '竞品'}</p>
          <div class="cmp-tabs">${tabsHtml}</div>
          ${!g.sample ? `<div class="row" style="margin-top:14px"><button type="button" class="btn s" id="cmpRemoveBtn" style="background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.3);color:#fff">移除竞品</button></div>` : ''}
        </div>
        <div class="cmp-panel">
          <b style="font-size:14px">${d.name}</b>
          <p class="sub" style="margin:6px 0 0;font-size:12.5px">${d.hint}</p>
          <div class="cmp-empty"><span class="big">📡</span>${d.name}数据尚未接入。<br>接入后按维度归档展示，全部条目跳转原文可回溯。</div>
        </div>
      </div>`;
  }

  PS.pages.__handoff = function (i) {
    const f = DEMO_FEED[i] || DEMO_FEED[0];
    handoffModal(f.g, f.type, f.text);
  };

  PS.pages.competitor = function (sub, arg) {
    ensureCss();
    if (!sub) {
      const main = PS.shell('competitor', [['竞品雷达', '#competitor'], ['全部动态', '#competitor']], feedView());
      main.querySelector('#cmpAddBtn')?.addEventListener('click', addCompetitorModal);
      return;
    }
    const g = comps().find(x => x.id === sub);
    if (!g) {
      PS.shell('competitor', [['竞品雷达', '#competitor'], ['未找到', '#competitor']],
        `<div class="cmp-panel">未找到该竞品。<a href="#competitor">返回全部动态</a></div>`);
      return;
    }
    // active 必须传完整子路由，L2 高亮（subTabsFor on 条件）才能跟随
    const main = PS.shell('competitor/' + g.id, [['竞品雷达', '#competitor'], [g.name, '#competitor/' + g.id]], gameView(g, arg));
    main.querySelector('#cmpRemoveBtn')?.addEventListener('click', () => {
      PS.modal({
        title: '移除竞品',
        body: `<p class="m0" style="line-height:1.65">将「<b>${PS.esc(g.name)}</b>」从竞品列表移除，L2 标签同步下线。公开渠道采集配置自动停用，重新添加即可恢复。</p>`,
        foot: `<button class="btn ghost" data-close>取消</button><button class="btn" id="cmpRemoveConfirm" style="background:#e5484d;border-color:#e5484d;color:#fff">确认移除</button>`,
        onOpen(mb, close) {
          mb.querySelector('#cmpRemoveConfirm').onclick = () => {
            localStorage.setItem('go_comp_extra', JSON.stringify(extraComps().filter(x => x.id !== g.id)));
            close();
            PS.toast(`已移除竞品「${g.name}」`, 'good');
            location.hash = '#competitor';
            PS.route();
          };
        },
      });
    });
  };
})();
