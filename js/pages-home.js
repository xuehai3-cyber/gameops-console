/* 首页（对齐线上版极简留白） + 复盘工作台 · 运营大屏 */
(function () {
  'use strict';
  const PS = window.PS;

  function epTotals(ep) {
    let views = 0, inter = 0, pub = 0, total = 0, todo = 0;
    for (const [p, t] of Object.entries(ep.tasks || {})) {
      if (PS.S.platformStatus[p]?.disabled) continue;
      total++;
      if (t.state === 'published') pub++;
      if (t.state === 'awaiting_user') todo++;
      if (t.m) {
        views += t.m.views || 0;
        inter += (t.m.likes || 0) + (t.m.comments || 0) + (t.m.favorites || 0) + (t.m.shares || 0);
      }
    }
    return { views, inter, pub, total, todo };
  }

  // ==================== 首页入口统一并入「中控」（#dashboard） ====================
  PS.pages.home = function () {
    return PS.pages.dashboard();
  };

  function openQuickImportModal() {
    PS.modal({
      title: '导入本地素材或贴一段文字',
      body: `<div class="stack">
        <div class="hm-drop" id="mDropZone">
          <div class="hm-drop-in">
            <span class="hm-ic">${PS.icon('upload')}</span>
            <div class="min0 grow">
              <b style="font-size:14px">整个视频文件夹或 .srt 拖进来</b>
              <div class="sub">视频只在你电脑上读取时长与路径，绝不上传云端</div>
            </div>
            <button class="btn primary s" type="button" id="mPickFiles">选文件</button>
            <input type="file" id="mFileIn" multiple hidden>
          </div>
          <div id="mDropRes" hidden style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line-soft)"></div>
        </div>
        <div class="stack tight">
          <label style="font-size:13px;font-weight:600">或者直接贴一段文字，交给本地 Agent 理成口播稿</label>
          <textarea id="mPasteTxt" rows="5" placeholder="把你随口说的话或草稿粘贴进来…"></textarea>
        </div>
      </div>`,
      foot: `<button class="btn" data-close>取消</button><button class="btn primary" id="mPasteGo">理成口播稿 ›</button>`,
      onOpen(mb, close) {
        const fin = mb.querySelector('#mFileIn'), dz = mb.querySelector('#mDropZone'), dres = mb.querySelector('#mDropRes');
        const showFiles = files => {
          if (!files || !files.length) return;
          dres.hidden = false;
          dres.innerHTML = `<div class="row"><span class="pill good">已读入 ${files.length} 个文件</span><span class="sub grow clip1">${PS.esc([...files].map(f => f.name).join(' · '))}</span><a class="btn primary s" href="#cut" data-close>去镜头表 ›</a></div>`;
        };
        mb.querySelector('#mPickFiles').onclick = () => fin.click();
        fin.onchange = e => showFiles(e.target.files);
        dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); };
        dz.ondragleave = () => dz.classList.remove('over');
        dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); showFiles(e.dataTransfer.files); };
        mb.querySelector('#mPasteGo').onclick = () => {
          const v = mb.querySelector('#mPasteTxt').value.trim();
          if (!v) return PS.toast('先贴一段文字，或者直接选文件', 'warn');
          PS.S.script.body = v;
          PS.save();
          close();
          location.hash = '#write';
        };
      },
    });
  }

  // ==================== 上来就拍 · 一键全自动（Autopilot）弹窗 ====================
  function openAutopilotModal() {
    let pollTimer = null;
    PS.modal({
      title: '⚡ 上来就拍 · 一键全自动流水线（Autopilot）',
      wide: true,
      body: `<div class="stack" id="apHost">
        <div class="callout-warm" style="font-size:13px;line-height:1.6">
          <b>不用写稿、不用管封面、不用想标题和 Hashtag。</b><br>
          选一条刚拍好的原片，1 次点击后台自动跑完：<b>离线转写 → 删口误挑 Hook → -16 LUFS 渲染 → 用逐字稿出 6 动机备选标题 → 生成 3 比例封面 → 适配所有启用平台的中/英文案与标签</b>，最后直接落到打包页让你 10 秒核对点发。
        </div>
        <div>
          <label class="sub" style="display:block;margin-bottom:4px">本机原片路径（.mp4 / .mov）</label>
          <div class="row" style="gap:6px">
            <input type="text" id="apVideoIn" class="mono grow" placeholder="/Volumes/.../raw.mov 或 ~/Movies/.../raw.mp4">
            ${PS.isMacApp ? '<button type="button" class="btn s" id="apPickBtn">选文件…</button>' : ''}
          </div>
        </div>
        <div>
          <label class="sub" style="display:block;margin-bottom:4px">临时主题名（可选，留空自动用文件名并由 AI 用逐字稿重起 6 个爆款标题）</label>
          <input type="text" id="apTitleIn" placeholder="留空也可以，AI 会直接听你的口播起标题">
        </div>
        <div class="row" style="gap:16px;flex-wrap:wrap;font-size:13px">
          <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" id="apSubs" checked style="accent-color:var(--accent)"> 烧录口播字幕</label>
          <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" id="apCovers" checked style="accent-color:var(--accent)"> 自动出 3 比例封面</label>
          <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" id="apLocalize" checked style="accent-color:var(--accent)"> 自动适配各平台中/英文案与标签</label>
        </div>
        <div id="apProgress" hidden class="stack tight">
          <div class="row"><span class="pill accent" id="apStatePill">全自动流水线运行中…</span><span class="grow"></span><a class="btn primary s" id="apGoPack" href="#pub-pack" hidden data-close>去打包页挑标题 & 点发布 ›</a></div>
          <pre class="codebox" id="apLogs" style="max-height:200px;font-size:11.5px"></pre>
        </div>
      </div>`,
      foot: `<button class="btn" data-close id="apCancel">关闭</button><button class="btn primary" id="apRunBtn">⚡ 一键启动全自动出片</button>`,
      onOpen(mb, close) {
        const stop = () => { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } };
        mb.querySelector('#apCancel')?.addEventListener('click', stop);
        mb.querySelector('#apPickBtn')?.addEventListener('click', async () => {
          const p = await PS.pickNativePath({ mode: 'file', exts: ['mp4', 'mov', 'mkv', 'm4v'] });
          if (p) mb.querySelector('#apVideoIn').value = p;
        });
        mb.querySelector('#apRunBtn').onclick = async e => {
          const vp = mb.querySelector('#apVideoIn').value.trim();
          if (!vp) return PS.toast('请先选择一条本机原片视频', 'warn');
          const btn = e.currentTarget;
          btn.disabled = true; btn.textContent = '全自动运行中…';
          mb.querySelector('#apProgress').hidden = false;
          try {
            const res = await PS.api('POST', '/api/autopilot/from-video', {
              video_path: vp,
              title: mb.querySelector('#apTitleIn').value.trim(),
              burn_subs: !!mb.querySelector('#apSubs').checked,
              generate_covers: !!mb.querySelector('#apCovers').checked,
              localize_copy: !!mb.querySelector('#apLocalize').checked,
            });
            const jobId = res.job.id;
            const logEl = mb.querySelector('#apLogs');
            const pillEl = mb.querySelector('#apStatePill');
            const goEl = mb.querySelector('#apGoPack');
            logEl.textContent = (res.job.logs || []).join('\n');
            stop();
            pollTimer = setInterval(async () => {
              try {
                const st = await PS.api('GET', `/api/cut/jobs/${jobId}`);
                logEl.textContent = (st.logs || []).join('\n');
                logEl.scrollTop = logEl.scrollHeight;
                if (st.state !== 'running') {
                  stop();
                  if (st.state === 'done') {
                    pillEl.className = 'pill good';
                    pillEl.textContent = '✓ 全自动流水线已完成（成片 + 6 标题 + 3 封面 + 文案）';
                    if (st.result?.episodeId) PS.setActivePubEp(st.result.episodeId);
                    await PS.syncFromBackend();
                    goEl.hidden = false;
                    btn.textContent = '已完成 ✓';
                    PS.toast('Autopilot 全部完成！点击去打包页挑标题 & 点发布 ✓', 'good');
                  } else {
                    pillEl.className = 'pill warn';
                    pillEl.textContent = `运行失败：${st.error || '请查看日志'}`;
                    btn.disabled = false; btn.textContent = '重试全自动出片';
                  }
                }
              } catch (err) { stop(); }
            }, 1100);
          } catch (err) {
            PS.toast(err.message || '启动失败', 'warn');
            btn.disabled = false; btn.textContent = '⚡ 一键启动全自动出片';
          }
        };
      },
    });
  }

  // ==================== 共用：流水线单条推进跳转与归档 ====================
  const PIPE_STAGES = [
    ['script', '写稿'],
    ['shoot', '开拍'],
    ['cut', '剪辑'],
    ['package', '打包'],
    ['publish', '发布'],
    ['review', '复盘'],
  ];

  function renderStageTrack(it) {
    return `<div class="focus-stages" aria-label="阶段进度">
      ${PIPE_STAGES.map(([sk, sl], idx) => {
        const cur = it.currentStage === sk || (it.currentStage === 'topic' && sk === 'script');
        const done = !!it.stages?.[sk] && !cur;
        return `<span class="focus-st ${cur ? 'cur' : done ? 'done' : ''}"><i>${done ? '✓' : idx + 1}</i><span>${sl}</span></span>`;
      }).join('')}
    </div>`;
  }

  async function goPipelineItem(it) {
    if (!it) return;
    if (it.episodeId) PS.setActivePubEp(it.episodeId);
    if (it.topicId && it.nextHash.startsWith('#write')) PS.selectTopicForWrite?.(it.topicId);
    if (it.nextHash === '#audit' && it.topicId) PS.selectTopicForWrite?.(it.topicId);
    if (it.nextHash.startsWith('#cut') && it.title && PS.S.cutProject) {
      if (it.topicId) PS.selectTopicForWrite?.(it.topicId);
      const titleChanged = (PS.S.cutProject.title || '').trim() !== it.title.trim();
      if (PS.S.cutProject.id) {
        const updated = await PS.api('PATCH', `/api/cut/${PS.S.cutProject.id}`, titleChanged ? { title: it.title, reset_media: true } : { title: it.title }).catch(() => null);
        if (updated) PS.S.cutProject = { ...PS.S.cutProject, ...updated };
      }
      if (titleChanged) {
        PS.S.cutProject.title = it.title;
        PS.S.cutProject.sourceFile = '';
        PS.S.cutProject.lines = [];
        PS.S.cutProject.shots = [];
        PS.S.cutProject.outputPath = '';
        PS.S.cutProject.videoInfo = null;
        PS.S.cutProject.hasRealTranscript = false;
      }
      PS.save();
    }
    location.hash = it.nextHash;
  }

  async function archivePipelineItem(it, onDone) {
    if (!it || !it.rawId) return;
    const res = await PS.api('POST', '/api/lifecycle/archive', { kind: it.kind, id: it.rawId, action: 'drop' });
    if (res.lifecycle) PS.S.lifecycle = res.lifecycle;
    if (res.pipeline) PS.S.pipeline = res.pipeline;
    if (Array.isArray(res.topics)) PS.S.topics = res.topics;
    if (Array.isArray(res.publishEpisodes)) PS.S.publishEpisodes = res.publishEpisodes;
    if (it.kind === 'cut' && PS.S.cutProject) {
      PS.S.cutProject.title = '';
      PS.S.cutProject.sourceFile = '';
      PS.S.cutProject.lines = [];
      PS.S.cutProject.shots = [];
    }
    PS.save();
    PS.toast(`已将「${(it.title || '').slice(0, 16)}」移入回收站 ✓`, 'good');
    if (onDone) onDone();
  }

  // ==================== 中控 · 演示排期数据（中控台唯一数据源；只读投影，零手填） ====================
  // 求职演示态：以下排期为演示数据，页面显式标注。入职后接真实数据源：
  // 今日概览 ← 各模块自动汇；任务流 ← 依赖关系；版本总览 ← 宣发生产线「公告录入」AI 解析日期建树。

  // 卡点规则（可配置）：未完成 + 距节点 ≤ N 天自动标红。任务流页「⚙ 卡点规则」界面可调，入职后按公司口径改。
  function getStuckWindow() {
    try {
      const raw = localStorage.getItem('go_stuck_window');
      if (raw === null || raw === '') return 2;
      const v = Number(raw);
      return Number.isFinite(v) && v >= 0 ? v : 2;
    } catch (e) { return 2; }
  }
  const DEMO_NODES = [
    { id: 't1', name: '新门派 PV 发布',   date: '2026-12-12', parent: null, tag: '宣发',     owner: '内容运营', done: true },
    { id: 'a2', name: '四件套产出完成', date: '2026-12-13', parent: 'a1',  tag: '宣发',     owner: '内容运营', done: false },
    { id: 'a3', name: '合规审核通过',   date: '2026-12-14', parent: 'a2',  tag: '宣发',     owner: '法务',     done: false },
    { id: 'a1', name: '版本公告发布',   date: '2026-12-15', parent: null, tag: '宣发',     owner: '内容运营', done: false },
    { id: 'v1', name: '1.4 版本更新',   date: '2026-12-18', parent: null, tag: '版本节点', owner: '项目组',   done: false },
    { id: 'a4', name: '二创征集开启',   date: '2026-12-18', parent: 'v1',  tag: '宣发',     owner: '内容运营', done: false },
    { id: 'a5', name: '二创征集截止',   date: '2026-12-25', parent: 'a4',  tag: '宣发',     owner: '内容运营', done: false },
    { id: 'a7', name: '获奖名单公布',   date: '2026-12-28', parent: 'a5',  tag: '宣发',     owner: '内容运营', done: false },
    { id: 'a8', name: '奖品发放完成',   date: '2026-12-30', parent: 'a7',  tag: '宣发',     owner: '客服',     done: false },
    { id: 'a6', name: '版本复盘会议',   date: '2026-12-30', parent: 'v1',  tag: '数据',     owner: '数据',     done: false },
    { id: 'b0', name: '活动主视觉定稿', date: '2026-12-14', parent: 'b1',  tag: '活动',     owner: '设计',     done: false },
    { id: 'b1', name: '元旦活动上线',   date: '2027-01-01', parent: null, tag: '活动',     owner: '活动',     done: false },
  ];
  let demoNodes = JSON.parse(JSON.stringify(DEMO_NODES));
  let demoLog = [];

  function shiftDateStr(iso, days) {
    const d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + days);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${dd}`;
  }
  function demoNode(id) { return demoNodes.find(n => n.id === id); }
  function demoChildren(nodes, id) { return nodes.filter(n => n.parent === id).map(n => n.id); }
  function demoDescendants(id) {
    const out = [];
    for (const c of demoChildren(demoNodes, id)) { out.push(c); out.push(...demoDescendants(c)); }
    return out;
  }
  function daysUntil(iso) {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d = new Date(iso + 'T00:00:00');
    return Math.round((d - t) / 86400000);
  }
  function fmtDemoDate(iso) { return iso.slice(5).replace('-', '.'); }
  function demoShiftOn(nodes, id, days) {
    const hit = [id, ...demoDescOn(nodes, id)];
    for (const aid of hit) {
      const n = nodes.find(x => x.id === aid);
      n.date = shiftDateStr(n.date, days);
    }
    return hit;
  }
  function demoDescOn(nodes, id) {
    const out = [];
    for (const c of demoChildren(nodes, id)) { out.push(c); out.push(...demoDescOn(nodes, c)); }
    return out;
  }
  function demoTreeRows(nodes) {
    const rows = [];
    const roots = nodes.filter(n => !n.parent).sort((a, b) => (a.date < b.date ? -1 : 1));
    const walk = (id, depth) => {
      const n = nodes.find(x => x.id === id);
      rows.push({ n, depth });
      demoChildren(nodes, id)
        .sort((x, y) => (nodes.find(a => a.id === x).date < nodes.find(a => a.id === y).date ? -1 : 1))
        .forEach(c => walk(c, depth + 1));
    };
    roots.forEach(r => walk(r.id, 0));
    return rows;
  }
  function parseDemoDirective(text) {
    const hits = [];
    for (const n of demoNodes) {
      const i = text.indexOf(n.name);
      if (i < 0) continue;
      const tail = text.slice(i + n.name.length, i + n.name.length + 14);
      let m = tail.match(/推迟\s*(\d+)\s*天/) || tail.match(/延后\s*(\d+)\s*天/) || tail.match(/延长\s*(\d+)\s*天/);
      if (m) { hits.push({ id: n.id, days: +m[1] }); continue; }
      m = tail.match(/提前\s*(\d+)\s*天/);
      if (m) hits.push({ id: n.id, days: -m[1] });
    }
    return hits;
  }

  // ==================== 中控 · L2-1 今日概览（#dashboard） ====================
  PS.pages.dashboard = function () {
    const nodesToday = demoNodes.filter(n => daysUntil(n.date) === 0);
    const upcoming = demoNodes.filter(n => daysUntil(n.date) > 0).sort((a, b) => (a.date < b.date ? -1 : 1));
    const top3 = upcoming.slice(0, 3);
    const pendings = [
      { label: '官号监控 · 告警', n: 2, hot: true, href: '#watch' },
      { label: '竞品雷达 · 新动态', n: 3, hot: false, href: '#competitor' },
      { label: '玩家心声 · 待转选题', n: 2, hot: true, href: '#players/hot' },
      { label: '宣发生产线 · 待认领', n: 1, hot: false, href: '#publish' },
      { label: '爆款工坊 · 新热梗', n: 2, hot: false, href: '#viral' },
      { label: '活动运营 · 待跟进', n: 1, hot: false, href: '#activity' },
    ];

    const main = PS.shell('dashboard', [['中控', '#dashboard'], ['今日概览', '#dashboard']], `
      <div class="ph">
        <div>
          <h1>今日概览</h1>
          <p>中控台是<b>只读投影</b>：自己不存数据——今天要发什么、节点倒计时、各模块待处理数，全部从其他模块自动汇上，零手填。</p>
        </div>
      </div>

      <section class="stack">
        <div class="card">
          <div class="card-h">
            <h3>今天要发什么</h3>
            <span class="pill">数据来自：宣发生产线 · 发布排期</span>
          </div>
          ${nodesToday.length
            ? nodesToday.map(n => `<div class="row" style="gap:8px;flex-wrap:wrap"><b>${PS.esc(n.name)}</b><span class="pill accent">${PS.esc(n.tag)}</span><span class="sub">负责人：${PS.esc(n.owner)}</span>${n.done ? '<span class="pill good">✓ 已发布</span>' : '<span class="pill wait">待发布</span>'}</div>`).join('')
            : `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:baseline">
                <span style="font-size:15px;font-weight:700">今日无发布任务</span>
                <span class="sub">最近节点：${PS.esc(upcoming[0]?.name || '—')} · ${upcoming[0] ? fmtDemoDate(upcoming[0].date) : '—'}（${upcoming[0] ? daysUntil(upcoming[0].date) : 0} 天后）</span>
              </div>`}
        </div>

        <div class="card">
          <div class="card-h">
            <h3>节点倒计时</h3>
            <span class="pill">数据来自：版本总览 · 版本树</span>
          </div>
          ${top3.length ? top3.map(n => `
            <div class="row" style="gap:10px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line-soft)">
              <span class="mono" style="font-size:13px;font-weight:700;min-width:52px">D-${daysUntil(n.date)}</span>
              <b style="font-size:13.5px">${PS.esc(n.name)}</b>
              <span class="pill" style="font-size:10px;padding:0 6px">${PS.esc(n.tag)}</span>
              <span class="grow"></span>
              <span class="sub mono" style="font-size:12px">${fmtDemoDate(n.date)}</span>
            </div>`).join('') : '<div class="sub">暂无排期节点</div>'}
        </div>

        <div class="card">
          <div class="card-h">
            <h3>各模块待处理数</h3>
            <span class="pill">数据来自：各模块汇总</span>
          </div>
          <div class="row" style="gap:10px;flex-wrap:wrap">
            ${pendings.map(p => `
              <a class="stack tight" href="${p.href}" style="min-width:150px;flex:1;border:1px solid var(--line-soft);border-radius:10px;padding:10px;text-decoration:none;color:inherit;transition:border-color 140ms ease" onmouseover="this.style.borderColor='var(--g1)'" onmouseout="this.style.borderColor='var(--line-soft)'">
                <span class="sub" style="font-size:11.5px">${PS.esc(p.label)}</span>
                <span class="mono" style="font-size:22px;font-weight:800;color:${p.n > 0 ? 'var(--accent)' : 'var(--ink-3)'}">${p.n}</span>
                <span class="sub" style="font-size:11px;color:var(--g1)">去处理 ›</span>
              </a>`).join('')}
          </div>
        </div>
      </section>
    `);
    return main;
  };

  // ==================== 中控 · L2-2 任务流（#taskflow · 依赖看板，卡住自动标红） ====================
  PS.pages.taskflow = function () {
    // 卡点规则：上游未完成且距节点 ≤ 2 天自动标红（含已过期）；done 的节点不标红
    const stuckMap = {
      a2: { why: '上游『版本公告发布』进入倒计时，四件套尚未产出完成', fix: '优先产出公众号长文与微博公告两条主线，其余跟进', go: '#publish/flow', goLabel: '去内容流水线 ›' },
      a3: { why: '法务审核需要 2 个工作日，当前排期只留了 1 天', fix: '把四件套产出提前 1 天；或今天就把公告原文提交法务预审', go: '#publish/flow', goLabel: '去内容流水线 ›' },
      b0: { why: '活动主视觉素材未齐，节前素材供应商排期紧张', fix: '今天在爆款工坊立项封面模板，2 天内出主视觉', go: '#viral/covers', goLabel: '去封面模板 ›' },
    };
    const rows = demoTreeRows(demoNodes);
    const win = getStuckWindow();

    const main = PS.shell('taskflow', [['中控', '#dashboard'], ['任务流', '#taskflow']], `
      <div class="ph">
        <div>
          <h1>任务流</h1>
          <p>依赖图看板：所有节点来自版本树，哪个卡住自动标红，附卡点原因与解决建议。规则：上游未完成且距节点 ≤ ${win} 天 → 标红。</p>
        </div>
        <div class="acts">
          <button type="button" class="btn ghost s" id="stuckRuleBtn">⚙ 卡点规则</button>
        </div>
      </div>

      <section class="card">
        ${rows.map(({ n, depth }) => {
          const d = daysUntil(n.date);
          const stuck = !n.done && d <= win
            ? (stuckMap[n.id] || { why: `上游依赖未完成，且距节点不足 ${win} 天`, fix: '推进上游节点，或用指令条调整排期', go: '#versions', goLabel: '去版本总览改期 ›' })
            : null;
          const stateCls = stuck ? 'stuck' : (d <= 5 ? 'near' : 'ok');
          const statePill = stuck
            ? '<span class="pill warn">🔴 卡住</span>'
            : d <= 5 ? '<span class="pill accent">临近</span>' : '<span class="pill">正常</span>';
          return `
          <div class="${stuck ? 'taskflow-row stuck-row' : 'taskflow-row'}" style="margin-left:${depth * 26}px;padding:10px 12px;border:1px solid ${stuck ? 'color-mix(in srgb,#e5484d 55%,var(--line))' : 'var(--line-soft)'};border-radius:10px;margin-bottom:8px;background:${stuck ? 'color-mix(in srgb,#e5484d 8%,transparent)' : 'transparent'}">
            <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">
              ${depth > 0 ? '<span class="sub" style="color:var(--ink-3)">↳</span>' : ''}
              <span class="mono" style="font-size:12.5px;font-weight:700;min-width:56px;color:${d < 0 ? 'var(--good)' : d <= 5 ? 'var(--warn, #d08c00)' : 'var(--ink-2)'}">${d < 0 ? '已过' : `D-${d}`}</span>
              <b style="font-size:13.5px">${PS.esc(n.name)}</b>
              <span class="pill" style="font-size:10px;padding:0 6px">${PS.esc(n.tag)}</span>
              <span class="sub" style="font-size:11.5px">${PS.esc(n.owner)}</span>
              <span class="grow"></span>
              <span class="sub mono" style="font-size:12px">${fmtDemoDate(n.date)}</span>
              ${statePill}
            </div>
            ${stuck ? `
              <div class="sub" style="margin-top:6px;padding-left:${depth > 0 ? 26 : 0}px"><b style="color:var(--ink-2)">卡点原因：</b>${PS.esc(stuck.why)}</div>
              <div class="sub" style="margin-top:2px;padding-left:${depth > 0 ? 26 : 0}px"><b style="color:var(--ink-2)">解决建议：</b>${PS.esc(stuck.fix)}</div>
              <div style="margin-top:8px;padding-left:${depth > 0 ? 26 : 0}px"><a class="btn primary s" href="${stuck.go}">${stuck.goLabel}</a></div>
            ` : ''}
          </div>`;
        }).join('')}
      </section>
    `);
    // 卡点规则自定义：改提前天数即时生效（存本机，刷新不丢）
    main.querySelector('#stuckRuleBtn')?.addEventListener('click', () => {
      const cur = getStuckWindow();
      PS.modal({
        title: '卡点规则',
        body: `<div class="stack">
          <div class="callout-warm" style="font-size:12.5px;line-height:1.6">规则由两部分组成，只改一个参数：<br>① 节点<b>未完成</b>（已完成永不标红）＋ ② 距节点 <b>≤ N 天</b>（含已过期）。入职后按公司提前量口径调整。</div>
          <label class="sub" style="font-size:12px">提前预警天数 N</label>
          <input id="stuckWinIn" type="number" min="0" max="30" value="${cur}" style="width:120px">
          <p class="sub" style="margin:4px 0 0;font-size:12px">当前 ${cur} 天。调大 = 更早预警（标红更多）；调小 = 只救最紧急的。</p>
        </div>`,
        foot: `<button class="btn ghost" data-close>取消</button><button class="btn primary" id="stuckWinSave">保存</button>`,
        onOpen(mb, close) {
          mb.querySelector('#stuckWinSave').onclick = () => {
            let v = Number(mb.querySelector('#stuckWinIn')?.value);
            if (!Number.isFinite(v) || v < 0) return PS.toast('天数必须是 ≥ 0 的数字', 'warn');
            v = Math.round(v);
            localStorage.setItem('go_stuck_window', String(v));
            close();
            PS.toast(`卡点规则已更新：未完成 + 距节点 ≤ ${v} 天自动标红`, 'good');
            PS.pages.taskflow();
          };
        },
      });
    });
    return main;
  };

  // ==================== 中控 · L2-3 版本总览（#versions · 版本树 + 指令条联动） ====================
  PS.pages.versions = function () {
    const rows = demoTreeRows(demoNodes);
    const main = PS.shell('versions', [['中控', '#dashboard'], ['版本总览', '#versions']], `
      <div class="ph">
        <div>
          <h1>版本总览</h1>
          <p>版本树是<b>全部日期的唯一来源</b>：宣发生产线的公告录入用 AI 解析日期自动建树；改一个节点，下游自动顺延，全程留痕。</p>
        </div>
      </div>

      <section class="card">
        <div class="card-h"><h3>指令条 · 批量改期（变更报告 → 确认执行，不悄悄改）</h3></div>
        <div class="row" style="gap:8px;flex-wrap:wrap">
          <input id="demoCmdIn" type="text" style="flex:1;min-width:320px" placeholder="例：1.4 版本更新推迟 2 天；版本公告发布提前 1 天；元旦活动上线推迟 1 天" value="1.4 版本更新推迟 2 天；版本公告发布提前 1 天；元旦活动上线推迟 1 天">
          <button type="button" class="btn primary" id="demoGoBtn">出变更报告</button>
          <button type="button" class="btn ghost" id="demoFillBtn">填入示例指令</button>
        </div>
        <div class="sub" style="margin-top:6px">支持：节点名 + 推迟 / 提前 / 延长 N 天。改 3 处 → 联动顺延 8 处（示例）。</div>
      </section>

      <section class="card">
        <div class="card-h"><h3>版本树</h3><span class="sub">按依赖缩进 · 日期来自唯一数据源</span></div>
        ${rows.map(({ n, depth }) => `
          <div class="row" style="gap:10px;align-items:center;padding:7px 0;border-bottom:1px dashed var(--line-soft);margin-left:${depth * 26}px">
            <span class="mono" style="font-size:12.5px;font-weight:700;min-width:56px;color:var(--ink-2)">${fmtDemoDate(n.date)}</span>
            ${depth > 0 ? '<span class="sub" style="color:var(--ink-3)">↳</span>' : '<span class="sub" style="color:var(--accent)">●</span>'}
            <b style="font-size:13.5px">${PS.esc(n.name)}</b>
            <span class="pill" style="font-size:10px;padding:0 6px">${PS.esc(n.tag)}</span>
            <span class="grow"></span>
            <span class="sub" style="font-size:11.5px">${PS.esc(n.owner)}</span>
          </div>`).join('')}
      </section>

      <section class="card">
        <div class="card-h"><h3>变更留痕</h3><span class="sub">每次改期：指令原文 → 报告 → 确认 → 留痕</span></div>
        ${demoLog.length ? demoLog.map((l, i) => `
          <div class="row" style="gap:10px;flex-wrap:wrap;padding:7px 0;border-bottom:1px dashed var(--line-soft)">
            <span class="sub mono" style="font-size:11.5px">${PS.esc(l.at)}</span>
            <b style="font-size:13px">改 ${l.directN} 处 · 联动 ${l.rippleN} 处</b>
            <span class="grow"></span>
            <span class="sub" style="font-size:11.5px;color:var(--ink-3)">${PS.esc(l.text)}</span>
            ${l.noRev ? '' : '<button type="button" class="btn s ghost" data-rev="' + i + '" title="生成反向指令，填回指令条">反向指令</button>'}
          </div>`).join('') : '<div class="sub">暂无变更记录。改期必须走指令条，留痕可查。</div>'}
      </section>
    `);

    main.querySelector('#demoFillBtn').onclick = () => {
      main.querySelector('#demoCmdIn').value = '1.4 版本更新推迟 2 天；版本公告发布提前 1 天；元旦活动上线推迟 1 天';
    };
    main.querySelector('#demoGoBtn').onclick = () => {
      const text = main.querySelector('#demoCmdIn').value.trim();
      if (!text) return PS.toast('先输入改期指令', 'warn');
      const hits = parseDemoDirective(text);
      if (!hits.length) return PS.toast('没解析出改动。格式：节点名 + 推迟/提前/延长 N 天', 'warn');
      const snapshot = JSON.parse(JSON.stringify(demoNodes));
      const plan = hits.map(h => {
        const n = demoNode(h.id);
        const ripple = demoShiftOn(snapshot, h.id, h.days);
        return {
          direct: { id: h.id, name: n.name, from: n.date, to: shiftDateStr(n.date, h.days) },
          ripples: ripple.filter(rid => rid !== h.id).map(rid => {
            const r = demoNode(rid);
            return { id: rid, name: r.name, from: r.date, to: shiftDateStr(r.date, h.days) };
          }),
        };
      });
      const directN = plan.length;
      const rippleIds = new Set(plan.flatMap(p => p.ripples.map(r => r.id)));
      const rippleN = rippleIds.size;
      PS.modal({
        title: `变更报告：改 ${directN} 处 · 联动顺延 ${rippleN} 处`,
        body: `<div class="stack">
          <div class="callout-warm" style="font-size:13px;line-height:1.6">指令原文：<b>${PS.esc(text)}</b><br>确认前不改任何数据；确认后写入版本树并留痕。</div>
          ${plan.map(p => `
            <div class="stack tight" style="border:1px solid var(--line-soft);border-radius:10px;padding:10px">
              <div class="row" style="gap:8px;flex-wrap:wrap">
                <span class="pill accent">直接改动</span>
                <b>${PS.esc(p.direct.name)}</b>
                <span class="mono sub" style="font-size:12px">${PS.esc(p.direct.from)} → ${PS.esc(p.direct.to)}</span>
              </div>
              ${p.ripples.length ? `<div class="row" style="gap:8px;flex-wrap:wrap;padding-left:10px">
                <span class="pill">联动顺延</span>
                <span class="sub" style="font-size:12px">${p.ripples.map(r => `${PS.esc(r.name)}（${r.from} → ${r.to}）`).join('、')}</span>
              </div>` : '<div class="sub" style="padding-left:10px">独立节点，无下游，仅改自身。</div>'}
            </div>`).join('')}
        </div>`,
        foot: `<button class="btn" data-close>放弃</button><button class="btn primary" id="demoConfirmBtn">确认执行</button>`,
        onOpen(mb, close) {
          mb.querySelector('#demoConfirmBtn').onclick = () => {
            demoNodes = snapshot;
            const now = new Date();
            const pad = x => String(x).padStart(2, '0');
            demoLog.unshift({
              at: `${now.getMonth() + 1}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
              text, directN, rippleN,
            });
            close();
            PS.toast(`已执行：改 ${directN} 处，联动顺延 ${rippleN} 处，已留痕 ✓`, 'good');
            PS.pages.versions();
          };
        },
      });
    };
    // 反向指令：推迟↔提前互换，一键填回指令条（改错可回滚）
    main.querySelectorAll('[data-rev]').forEach(btn => {
      btn.onclick = () => {
        const l = demoLog[+btn.dataset.rev];
        if (!l) return;
        const rev = l.text
          .replace(/推迟\s*(\d+)\s*天/g, '提前 $1 天')
          .replace(/提前\s*(\d+)\s*天/g, '推迟 $1 天');
        main.querySelector('#demoCmdIn').value = rev;
        PS.toast('反向指令已填入指令条，出报告确认后执行', 'good');
      };
    });
    return main;
  };
  // ==================== 中控 · 流水线与回收站（#pipeline · 一眼看全当前进度 + 彻底清理测试记录） ====================
  PS.pages.pipeline = async function () {
    let pipe = PS.S.pipeline;
    try {
      pipe = await PS.api('GET', '/api/pipeline');
      PS.S.pipeline = pipe;
      PS.save();
    } catch (e) {}
    pipe = pipe || { active: [], trash: [], counts: { active: 0, trash: 0 } };
    const activeItems = pipe.active || [];
    const trashItems = pipe.trash || [];

    const main = PS.shell('pipeline', [['中控', '#dashboard'], ['流水线 · 回收站', '#pipeline']], `
      <div class="ph">
        <div>
          <h1>流水线 · 回收站</h1>
          <p>一页看清工厂里正在推进的内容处于哪一道工序、下一步要做什么；同时集中管理回收站里的测试/废弃记录，随时彻底清空。</p>
        </div>
        <div class="acts" style="flex-wrap:wrap">
          <a class="btn" href="#source">从信源挑一题 ›</a>
          <a class="btn primary" href="#pool">+ 新建选题开写</a>
        </div>
      </div>

      <section class="stack">
        <div class="row" style="gap:8px;flex-wrap:wrap">
          <h2 class="m0" style="font-size:16px">① 当前流水线（进行中 ${activeItems.length} 条）</h2>
          ${activeItems.length > 1 ? '<span class="pill wait">建议同时只保留 1 条在制，其余可先移入回收站保持专注</span>' : ''}
        </div>

        ${activeItems.length ? activeItems.map((it, idx) => `
          <div class="card focus-card">
            <div class="row" style="gap:8px;flex-wrap:wrap">
              ${idx === 0 ? '<span class="pill accent">★ 当前主推</span>' : `<span class="pill">排队 #${idx + 1}</span>`}
              <span class="pill ${it.currentStage === 'publish' ? 'wait' : 'info'}">${PS.esc(it.currentLabel)}</span>
              ${it.meta ? `<span class="sub" style="font-size:12px">${PS.esc(it.meta)}</span>` : ''}
              <span class="grow"></span>
              <button type="button" class="btn ghost s" data-pipe-trash="${idx}">移入回收站</button>
            </div>
            <div style="font-size:16.5px;font-weight:700;line-height:1.4">${PS.esc(it.title)}</div>
            ${renderStageTrack(it)}
            <div class="focus-next-box">
              <b>下一步要做什么才能发出去：</b>${PS.esc(it.nextAction || '继续进入下一道工序。')}
            </div>
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <button type="button" class="btn primary s" data-pipe-go="${idx}">${PS.esc(it.nextLabel)}</button>
            </div>
          </div>
        `).join('') : `
          <div class="card stack" style="padding:26px 24px">
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <span class="pill good">✓ 0 条进行中</span>
              <b style="font-size:15.5px">当前流水线完全清空（Clean Slate）</b>
            </div>
            <p class="sub m0" style="line-height:1.65">现在没有任何半成品悬在中间。你可以安心挑一条新选题，从写稿一路推进到发布；已发作品的实测播放与涨粉都会保留在「复盘」。</p>
            <div class="row" style="gap:8px;margin-top:4px;flex-wrap:wrap">
              <a class="btn primary s" href="#source">去日报 / 对标挑一题 ›</a>
              <a class="btn s" href="#pool">手动新建一条选题 ›</a>
              <a class="btn s" href="#review">去复盘看已发作品 ›</a>
            </div>
          </div>
        `}
      </section>

      <section class="card stack" style="margin-top:6px">
        <div class="row" style="gap:10px;flex-wrap:wrap">
          <div>
            <h2 class="m0" style="font-size:16px">② 回收站 / 已归档（${trashItems.length} 条）</h2>
            <p class="sub m0" style="font-size:12px;margin-top:3px">所有被移出的测试选题、废弃草稿与已归档发布单都集中在这里。彻底删除只清理测试/历史流程单，绝不影响「复盘」里的真实已发作品和涨粉数据。</p>
          </div>
          <span class="grow"></span>
          ${trashItems.length ? '<button type="button" class="btn warn s" id="emptyTrashBtn">清空回收站（彻底删除全部）</button>' : '<span class="pill good">✓ 回收站已清空</span>'}
        </div>

        ${trashItems.length ? `<div class="stack tight">
          ${trashItems.map((t, idx) => `<div class="trash-row">
            <span class="pill" style="font-size:11px;padding:1px 7px;flex:none">${PS.esc(t.kindLabel)}</span>
            <div class="min0 grow">
              <b class="clip1" style="display:block;font-size:13.5px">${PS.esc(t.title)}</b>
              <div class="sub" style="font-size:11.5px">${PS.esc(t.reason)}${t.updatedAt ? ` · ${PS.esc(t.updatedAt)}` : ''}</div>
            </div>
            <button type="button" class="btn s" data-trash-restore="${idx}">恢复到流水线</button>
            <button type="button" class="btn ghost s" data-trash-purge="${idx}" style="color:var(--warn)">彻底删除</button>
          </div>`).join('')}
        </div>` : '<div class="sub" style="padding:10px 2px;font-size:13px">回收站里干干净净，没有任何测试残留。</div>'}
      </section>
    `, 'mid');

    const applyPipeRes = res => {
      if (res.lifecycle) PS.S.lifecycle = res.lifecycle;
      if (res.pipeline) PS.S.pipeline = res.pipeline;
      if (Array.isArray(res.topics)) PS.S.topics = res.topics;
      if (Array.isArray(res.publishEpisodes)) PS.S.publishEpisodes = res.publishEpisodes;
      PS.save();
    };

    main.querySelectorAll('[data-pipe-go]').forEach(b => b.onclick = () => goPipelineItem(activeItems[+b.dataset.pipeGo]));
    main.querySelectorAll('[data-pipe-trash]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      try {
        await archivePipelineItem(activeItems[+b.dataset.pipeTrash], () => PS.pages.pipeline());
      } catch (err) {
        PS.toast(err.message || '移入回收站失败', 'warn');
        b.disabled = false;
      }
    });
    main.querySelectorAll('[data-trash-restore]').forEach(b => b.onclick = async () => {
      const t = trashItems[+b.dataset.trashRestore];
      if (!t) return;
      b.disabled = true;
      try {
        const res = await PS.api('POST', '/api/lifecycle/restore', { kind: t.kind, id: t.id });
        applyPipeRes(res);
        PS.toast(`已恢复「${t.title.slice(0, 16)}」回流水线 ✓`, 'good');
        PS.pages.pipeline();
      } catch (err) {
        PS.toast(err.message || '恢复失败', 'warn');
        b.disabled = false;
      }
    });
    main.querySelectorAll('[data-trash-purge]').forEach(b => b.onclick = async () => {
      const t = trashItems[+b.dataset.trashPurge];
      if (!t) return;
      b.disabled = true;
      try {
        const res = await PS.api('POST', '/api/lifecycle/purge', { kind: t.kind, id: t.id });
        applyPipeRes(res);
        PS.toast(`已彻底删除「${t.title.slice(0, 16)}」✓`, 'good');
        PS.pages.pipeline();
      } catch (err) {
        PS.toast(err.message || '删除失败', 'warn');
        b.disabled = false;
      }
    });
    main.querySelector('#emptyTrashBtn')?.addEventListener('click', () => {
      PS.modal({
        title: `确认清空回收站（共 ${trashItems.length} 条）？`,
        body: `<p class="m0" style="line-height:1.65">将永久删除回收站中的 <b>${trashItems.length} 条</b>测试选题与历史发布单，让你从 0 干净开局（Clean Slate）。<br><span class="sub">提示：「复盘」里的真实已发作品播放和全平台涨粉记录完全不受影响。</span></p>`,
        foot: `<button class="btn" data-close>取消</button><button class="btn primary" id="confirmPurgeAll">确认彻底清空</button>`,
        onOpen(mb, close) {
          mb.querySelector('#confirmPurgeAll').onclick = async e => {
            e.currentTarget.disabled = true;
            e.currentTarget.textContent = '正在清空…';
            try {
              const res = await PS.api('POST', '/api/lifecycle/purge', { all: true });
              applyPipeRes(res);
              close();
              PS.toast('回收站已彻底清空，现在是 100% Clean Slate ✓', 'good');
              PS.pages.pipeline();
            } catch (err) {
              PS.toast(err.message || '清空失败', 'warn');
              e.currentTarget.disabled = false;
            }
          };
        },
      });
    });
  };

  // 跨模块同步口：宣发生产线「公告录入」解析确认后，日期写入版本树并留痕（版本总览可见）
  PS.S.demoNoticeSync = function (title, dateStr) {
    const now = new Date();
    const pad = x => String(x).padStart(2, '0');
    demoLog.unshift({
      at: `${now.getMonth() + 1}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      text: `公告解析入库：「${title}」对齐版本节点 ${fmtDemoDate(dateStr)}，写入版本树`,
      directN: 1, rippleN: 0, noRev: true,
    });
    PS.toast?.('信息表已确认，日期写入版本树（版本总览可查）', 'good');
  };
})();
