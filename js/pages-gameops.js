/* 游戏运营中控 · 游戏工作台框架（版本情报 / 素材工坊 / 渠道发布 / 活动运营 / 复盘）
   统一原则：先定指标与字段口径 → 空态诚实标注 → 写明接入方式 */
(function () {
  'use strict';
  const PS = window.PS;

  function ensureCss() {
    if (document.getElementById('gopsCss')) return;
    const s = document.createElement('style');
    s.id = 'gopsCss';
    s.textContent = `
      .gp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:6px 0 22px}
      .gp-head h1{font-size:26px;margin:0 0 6px}
      .gp-head .sub{margin:0}
      .gp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
      .gp-card{background:var(--surface,#fff);border:1px solid var(--line-soft,#e7dfcf);border-radius:16px;padding:20px;color:var(--ink,#1f2328);display:flex;flex-direction:column;gap:10px;box-shadow:var(--shadow-2,0 2px 6px rgba(0,0,0,.04));transition:transform 160ms ease,border-color 160ms ease}
      .gp-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--g1,#3e63dd) 30%,var(--line-soft,#ddd))}
      .gp-card h3{margin:0;font-size:16px;color:var(--ink,#1f2328)}
      .gp-card p{margin:0;font-size:12.5px;color:var(--ink-3,#6b7280);line-height:1.6}
      .gp-card .row-end{margin-top:auto;display:flex;justify-content:space-between;align-items:center}
      .gp-tag{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--line-soft,#e7dfcf);color:var(--ink-3,#9b9386);background:var(--sunk,#f3f3f5)}
      .gp-panel{background:var(--surface,#fff);border:1px solid var(--line-soft,#e7dfcf);border-radius:16px;padding:18px 20px;color:var(--ink,#1f2328);box-shadow:var(--shadow-2,0 2px 6px rgba(0,0,0,.04))}
      .gp-panel b{color:var(--ink,#1f2328)}
      .gp-defs{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}
      .gp-def{border:1px solid var(--line-soft,rgba(255,255,255,.1));border-radius:12px;padding:12px 14px;background:var(--sunk,rgba(127,127,127,.04))}
      .gp-def b{font-size:13px}.gp-def p{margin:4px 0 0;font-size:12.5px;color:var(--ink-3,#9aa3ad);line-height:1.6}
      .gp-empty{border:1px dashed var(--line,rgba(0,0,0,.16));border-radius:14px;padding:28px 20px;text-align:center;color:var(--ink-3,#9aa3ad);background:var(--sunk,#f6f6f7)}
      .gp-empty .big{display:block;font-size:26px;margin-bottom:6px;opacity:.7}
      .gp-table{width:100%;border-collapse:collapse}
      .gp-table th,.gp-table td{padding:10px 12px;border-bottom:1px solid var(--line-soft,#eee);font-size:13px;text-align:left;color:var(--ink,#1f2328)}
      .gp-table th{font-size:12px;color:var(--ink-3,#86868d);font-weight:600;background:color-mix(in srgb,var(--g1,#3e63dd) 4%,transparent)}
      .gp-table tbody tr{transition:background 120ms ease}
      .gp-table tbody tr:hover{background:var(--hover,rgba(0,0,0,.04))}
      .gp-checks{list-style:none;margin:10px 0 0;padding:0;columns:2;column-gap:26px}
      .gp-checks li{font-size:13px;padding:6px 0;color:var(--ink,#1f2328);break-inside:avoid}
      .gp-checks li:before{content:"☐ ";color:var(--g1,#3e63dd)}
      .gp-steps{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
      .gp-step{flex:1;min-width:120px;border:1px solid var(--line-soft,#e7dfcf);border-radius:12px;padding:12px;text-align:center;background:var(--sunk,#f7f7f8)}
      .gp-step b{display:block;font-size:22px;margin-bottom:4px}
      .gp-week{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}
      .gp-day{border:1px solid var(--line-soft,#e7dfcf);border-radius:10px;min-height:74px;padding:8px;font-size:11px;color:var(--ink-3,#9aa3ad);background:var(--surface,#fff)}
      @media(max-width:800px){.gp-defs{grid-template-columns:1fr}.gp-week{grid-template-columns:repeat(2,1fr)}.gp-checks{columns:1}}
    `;
    document.head.appendChild(s);
  }

  const head = (title, desc, extra = '') => `
    <div class="gp-head">
      <div><h1>${title}</h1><p class="sub">${desc}</p></div>
      ${extra}
    </div>`;

  const defs = (arr) => `<div class="gp-defs">${arr.map(([k, d]) => `<div class="gp-def"><b>${k}</b><p>${d}</p></div>`).join('')}</div>`;

  // 演示：玩家心声 → 转宣发选题池
  PS.pages.__playersHandoff = function () {
    PS.modal({
      title: '热帖转选题',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">讨论热帖 → 需求抽取 → <b>一键转宣发生产线选题池</b>。</div>
        <div class="card" style="padding:16px 18px;box-shadow:none">
          <b style="font-size:13.5px">TapTap · 热度 4.2 倍</b>
          <span class="gp-tag">示例数据</span>
          <p style="margin:8px 0 0;font-size:13px">「新副本要打 40 分钟，上班族根本打不完，求减负」</p>
          <p class="sub" style="margin:8px 0 0;font-size:12.5px">→ 需求抽取：<b style="color:var(--g1,#3e63dd)">副本时长减负</b>（提及 23 次 · 近 7 天上涨中）</p>
          <p class="sub" style="margin:4px 0 0;font-size:12.5px">→ 已生成选题：「上班族时间调研 + 副本减负话题征集」，状态：待人工确认</p>
        </div>
      </div>`,
      foot: `<button class="btn" data-close>关闭</button>`,
    });
  };

  // 演示：爆款工坊 AI 游戏化转换
  PS.pages.__memeConvert = function () {
    PS.modal({
      title: 'AI 游戏化转换',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">热梗入库前过一遍转换：游戏化改写 + 场景 + 适配度 + 风险标签。适配度低的直接标「不建议用」。</div>
        <div class="card" style="padding:16px 18px;box-shadow:none">
          <b style="font-size:13.5px">热梗：「电子军训」</b>
          <span class="gp-tag">示例数据 · 适配度为演示值</span>
          <div class="gp-defs" style="margin-top:10px">
            <div class="gp-def"><b>游戏化改写</b><p>「帮派开荒军训：晚八点集合，先跑 40 分钟副本」</p></div>
            <div class="gp-def"><b>适用场景</b><p>活动主题 / 社区话题 / 二创点子</p></div>
            <div class="gp-def"><b>适配度</b><p>82% —— 与帮派玩法强相关，可用</p></div>
            <div class="gp-def"><b>风险标签</b><p>时效短（预计 1-2 周）</p></div>
          </div>
          <p class="sub" style="font-size:12px;margin:10px 0 0">→ 转换后进主库滚动；热度衰减后自动降级历史库，随时可查可复用。</p>
        </div>
      </div>`,
      foot: `<button class="btn" data-close>关闭</button>`,
    });
  };

  // 演示：四件套生成预览
  PS.pages.__packPreview = function () {
    PS.modal({
      title: '四件套生成预览 · 演示样例',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">基于公告信息表生成 4 个交付物初稿，按「主渠道优先」顺序排：先公众号长文与微博公告，访谈问卷与二创文案随后产出。<b>本弹窗为演示样例文案，非实时生成结果；P1 的实跑交付见作品集。</b></div>
        ${[
          ['公众号长文', '主渠道', '「1.4 版本上线：沧海一粟，新门派『观沧海』今日见」——正文已套用模板：开场钩子 → 版本亮点 3 条 → 新门派介绍 → 更新福利 → 结语引导。约 1200 字，待插入截图素材。', '待配图'],
          ['微博公告 + 抽奖', '主渠道', '#诛仙2手游# 1.4 版本「沧海一粟」12.18 上线！转发本条，抽 10 位道友送新门派时装×1。配图 9 宫格占位已生成。', '待活动号确认'],
          ['访谈问卷', '辅渠道', '面向老玩家 10 问：新门派上手难度、技能体验、剧情满意度、减负诉求等，链接已生成，计划版本上线后 48 小时投放。', '待投放'],
          ['二创征集文案', '辅渠道', '「新门派二创大赛」征集公告：视频 / 同人图 / 攻略三类赛道，奖品含游戏道具与现金，截止 12.25。', '待合规审核'],
        ].map(([name, type, desc, state]) => `
          <div class="card" style="padding:14px 16px;box-shadow:none">
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <b style="font-size:13.5px">${name}</b>
              <span class="pill info">${type}</span>
              <span class="grow"></span>
              <span class="pill wait">${state}</span>
            </div>
            <p class="sub" style="margin:8px 0 0;font-size:12.5px;line-height:1.65">${desc}</p>
          </div>`).join('')}
        <p class="sub" style="font-size:12px;margin:0">→ 每个交付物是一个节点：产出 → 审核 → 发布，状态在流水线看板实时跟进。</p>
      </div>`,
      foot: `<button class="btn" data-close>关闭</button>`,
    });
  };

  // 演示：AI 周报生成
  PS.pages.__weeklyDemo = function () {
    PS.modal({
      title: 'AI 周报',
      body: `<div class="stack">
        <div class="callout-warm" style="font-size:12.5px;line-height:1.6">模板 + 数据填充 + LLM 归因。数据全部来自社区看板 / 官号监控 / 活动复盘，可回溯。归因段人逐条确认。<b>本弹窗数值为示例数据</b>，接入真实数据后按同一模板生成。</div>
        <div class="card" style="padding:16px 18px;box-shadow:none">
          <b style="font-size:13.5px">诛仙2手游 · 运营周报（12.01 – 12.07）</b>
          <p style="margin:8px 0 0;font-size:13px"><b>现状：</b>全渠道涨粉 8,210（抖音 +3,860 领先）；微博掉粉预警（7日净增 -3.2%）；TapTap 评分 6.8 → 6.5。</p>
          <p style="margin:6px 0 0;font-size:13px"><b>归因：</b>掉分与新副本时长争议相关，TapTap 差评 62% 指向「副本太长、时间成本高」。</p>
          <p style="margin:6px 0 0;font-size:13px"><b>下周动作：</b>① 微博补一条副本减负回应（依据：掉粉告警）；② 抖音沿用新门派实机系列（依据：本周最佳，互动率 9.4%）；③ TapTap 发起减负话题征集（依据：差评主题聚类）。</p>
        </div>
      </div>`,
      foot: `<button class="btn" data-close>关闭</button>`,
    });
  };

  // ================= 版本情报 =================
  PS.pages.intel = function () {
    ensureCss();
    const sources = [
      ['官网公告页', '竞品官网新闻列表，按日期归档版本公告与活动公告', '待接入'],
      ['微信公众号', '竞品官号推文，按栏目归类（爆料/活动/外观/剧情）', '待接入'],
      ['TapTap / 社区', '官方帖与玩家讨论，作为公告之外的补充信号', '待接入'],
    ];
    PS.shell('intel', [['版本情报', '#intel']], `
      <div class="stack" style="padding:4px 0 40px">
        ${head('版本情报', '竞品与公开情报的归档与追踪。自有版本以内部一手消息为准，这里不抓自家。')}
        <div class="gp-grid">
          ${sources.map(([n, d, st]) => `<div class="gp-card"><h3>${n}</h3><p>${d}</p>
            <div class="row-end"><span class="gp-tag">○ ${st}</span><a class="btn s" href="#" onclick="PS.toast('采集器待接入');return false;">配置 ›</a></div></div>`).join('')}
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">情报流</b><span class="sub" style="font-size:12px;margin-left:8px">类型：版本公告 / 活动 / 外观 / 福利</span>
          <div class="gp-empty" style="margin-top:12px">尚未接入情报源。接入后按游戏与类型归档，支持跳转原文。</div>
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">字段口径（先定死，再采集）</b>
          ${defs([
            ['游戏', '所属游戏，与官号监控的游戏列表一致'],
            ['情报类型', '版本公告 / 活动 / 外观 / 福利，四类互斥'],
            ['发布时间', '以原文时间为准，不用抓取时间'],
            ['原文链接', '必须可回溯，摘要不能替代原文'],
            ['关联版本', '能对应到版本号的标注版本号，方便做版本时间线'],
            ['摘要', '只写原文说了什么，不写推断'],
          ])}
        </div>
      </div>`);
  };

  // ================= 玩家心声（L2：情绪地图 / 需求热榜 / 讨论热帖） =================
  PS.pages.players = function (sub) {
    ensureCss();
    if (sub === 'needs') {
      PS.shell('players/needs', [['玩家心声', '#players'], ['需求热榜', '#players/needs']], `
        <div class="stack" style="padding:4px 0 40px">
          ${head('需求热榜', '从讨论里抽需求句 → 聚类主题 → 提及量 + 趋势加权排行。分渠道可筛可并。', '<span class="gp-tag">⚠️ 待验证</span>')}
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">需求热榜 · 口径</b>
            ${defs([
              ['需求句抽取', 'LLM 从讨论里抽需求句：什么时候出 XX / 求求改下 XX'],
              ['聚类', '同义需求合并成主题，避免同一需求拆成 20 条'],
              ['加权', '提及量 + 时间趋势，涨势快的排前面'],
              ['分渠道', '同一需求在不同渠道提及量分开看'],
            ])}
          </div>
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">榜单区</b>
            <div class="gp-empty" style="margin-top:12px">接入讨论数据源后：按主题聚类的需求榜，每条标提及量、趋势、渠道分布。<br>⚠️ 未验证：先以 P3 采集的 TapTap 公开评论做标注实验，样本扩充到 500 条后再评估一致率。</div>
          </div>
        </div>`);
      return;
    }
    if (sub === 'hot') {
      PS.shell('players/hot', [['玩家心声', '#players'], ['讨论热帖', '#players/hot']], `
        <div class="stack" style="padding:4px 0 40px">
          ${head('讨论热帖', '相对热度定义：渠道内互动量远超平时基准 + 时间衰减。标热度倍率，一键转选题进宣发选题池。', '<span class="gp-tag">✅ 规则引擎</span>')}
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">讨论热帖 · 口径与去向</b>
            ${defs([
              ['热帖定义', '该渠道内互动量远超平时基准的帖子，不是绝对值高'],
              ['必须分渠道', '各渠道基数不同：B站 10 万播放不算爆，TapTap 1000 互动算爆'],
              ['热度倍率', '每条标「平时 N 倍」，时间衰减后自动降权'],
              ['去向', '一键转选题 → 宣发生产线「选题池」'],
            ])}
          </div>
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">热帖列表</b>
            <span class="gp-tag">示例数据 · 接入采集器后替换</span>
            <table class="gp-table" style="margin-top:10px">
              <thead><tr><th>渠道</th><th>帖子</th><th>热度</th><th></th></tr></thead>
              <tbody>
                <tr>
                  <td><span class="gp-tag">TapTap</span></td>
                  <td>「新副本打完要 3 小时，上班党真的顶不住」</td>
                  <td><b>4.2 倍</b>平时基准 · 涨势 ↑</td>
                  <td><button type="button" class="btn primary s" onclick="PS.pages.__playersHandoff()">转选题 ›</button></td>
                </tr>
                <tr>
                  <td><span class="gp-tag">B站</span></td>
                  <td>「实测新门派连招上限，这套连段帅但太难搓」</td>
                  <td><b>2.8 倍</b>平时基准 · 平稳</td>
                  <td><button type="button" class="btn s" onclick="PS.pages.__playersHandoff()">转选题 ›</button></td>
                </tr>
              </tbody>
            </table>
            <p class="sub" style="font-size:12.5px;margin:10px 0 0">接入讨论数据源后按热度倍率自动排序，时间衰减自动降权。</p>
          </div>
        </div>`);
      return;
    }
    PS.shell('players', [['玩家心声', '#players'], ['情绪地图', '#players']], `
      <div class="stack" style="padding:4px 0 40px">
        ${head('情绪地图', '情感分类 + 主题聚类。默认分渠道展示（各渠道情绪基率不同，合并会误导），跨渠道只做趋势对比。', '<span class="gp-tag">⚠️ 待验证</span>')}
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">情绪地图 · 口径（先定死）</b>
          ${defs([
            ['分渠道展示', 'TapTap / 贴吧 / B站评论区 / 微博超话各自一张图，默认不合并'],
            ['情感分类', 'LLM 分类识别反讽、反串、梗化负面；关键字兜底'],
            ['主题聚类', '负面情绪按主题聚类：氪金 / 活动 / BUG / 平衡，标发声人群'],
            ['告警', '负面占比环比激增自动告警（规则引擎）'],
          ])}
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">数据源与验证状态</b>
          <table class="gp-table" style="margin-top:10px">
            <thead><tr><th>来源</th><th>可得性</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>TapTap / 贴吧 / B站评论区</td><td>✅ 公开可抓</td><td>游戏社区公开数据</td></tr>
              <tr><td>微博超话</td><td>⚠️ 需登录态+反爬严格</td><td>可抓则抓，不可则手动粘贴兜底</td></tr>
              <tr><td>情感分类 / 需求抽取</td><td>⚠️ 未验证</td><td>先以 P3 采集的 TapTap 评论样本做标注实验；样本扩充到 500 条、一致率 ≥80% 才放开自动档</td></tr>
            </tbody>
          </table>
        </div>
      </div>`);
  };

  // ================= 爆款工坊（L2：热梗库 / 钩子库 / 标题库 / 封面模板） =================
  PS.pages.viral = function (sub) {
    ensureCss();
    if (sub === 'hooks' || sub === 'titles' || sub === 'covers') {
      const map = {
        hooks: ['钩子库', '开头 3 秒钩子模板，按场景（公告 / 活动 / 二创）筛选。', '#viral/hooks'],
        titles: ['标题库', '各阵地验证过的标题公式，按渠道归档。', '#viral/titles'],
        covers: ['封面模板', '各阵地封面规格与模板，一键复用。', '#viral/covers'],
      };
      const [n, d, href] = map[sub];
      PS.shell('viral/' + sub, [['爆款工坊', '#viral'], [n, href]], `
        <div class="stack" style="padding:4px 0 40px">
          ${head(n, d, '<span class="gp-tag">待填充</span>')}
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">${n} · 填充口径</b>
            ${defs([
              ['来源', '原创或真实收集均可，必须标注来源'],
              ['归档', '按场景 / 渠道筛选归档，入库前过一遍适配检查'],
              ['目标', '各库 ≥10 条；与热梗库自动组装成内容建议'],
            ])}
          </div>
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">库列表</b>
            <div class="gp-empty" style="margin-top:12px">暂无条目。可手动添加，或等热梗库游戏化转换后自动组装进对应库。</div>
          </div>
        </div>`);
      return;
    }
    PS.shell('viral', [['爆款工坊', '#viral'], ['热梗库', '#viral']], `
      <div class="stack" style="padding:4px 0 40px">
        ${head('热梗库', 'AI 收集近期热梗 → 内部转换为游戏可用素材。实时滚动：新的进主库、旧的自动归档到历史库可查。想用就用，不想用就放着。', '<span class="gp-tag">实时滚动</span>')}
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">主库（实时滚动）</b>
          <table class="gp-table" style="margin-top:10px">
            <thead><tr><th>热梗</th><th>来源</th><th>入库时间</th><th>转换状态</th><th></th></tr></thead>
            <tbody>
              <tr>
                <td><b>电子军训</b></td>
                <td>抖音热榜</td>
                <td class="mono" style="font-size:12px">2 小时前</td>
                <td><span class="pill wait">待游戏化</span></td>
                <td><button type="button" class="btn primary s" onclick="PS.pages.__memeConvert()">AI 游戏化转换 ›</button></td>
              </tr>
              <tr>
                <td><b>反向内卷</b></td>
                <td>B站热榜</td>
                <td class="mono" style="font-size:12px">昨天</td>
                <td><span class="pill accent">已入库</span></td>
                <td><button type="button" class="btn s" onclick="PS.pages.__memeConvert()">AI 游戏化转换 ›</button></td>
              </tr>
            </tbody>
          </table>
          <p class="sub" style="font-size:12.5px;margin:10px 0 0">新的进主库、旧的自然降级进历史库。主库只留活跃梗，不推送不打扰——想用就用，不想用就放着。</p>
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">历史库（按时间 / 场景 / 热度可搜）</b>
          <div class="gp-empty" style="margin-top:12px">归档梗在这里，可随时捞回来复用。</div>
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">游戏化转换（每条梗入库前过一遍）</b>
          ${defs([
            ['游戏化改写示例', '这条梗套到游戏语境里怎么说'],
            ['适用场景', '公告文案 / 活动主题 / 二创点子 / 社区话题'],
            ['适配度评分', '梗与游戏调性合不合，分低的直接标「不建议用」——防止硬蹭被喷'],
            ['风险标签', '涉敏 / 易翻车 / 时效短'],
          ])}
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">数据源与接入方式</b>
          <table class="gp-table" style="margin-top:10px">
            <thead><tr><th>来源</th><th>可得性</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>抖音热榜 / B站热榜 / 微博热搜</td><td>⚠️ 可抓但随时被反爬</td><td>公开榜单，反爬失效时手动添加兜底</td></tr>
              <tr><td>TapTap 热帖</td><td>✅ 公开可抓</td><td>游戏圈内热梗补充源</td></tr>
              <tr><td>手动添加</td><td>✅</td><td>日常刷到直接丢进来，AI 补全转换四件套</td></tr>
            </tbody>
          </table>
          <p class="sub" style="font-size:12.5px;margin:10px 0 0">转换能力当前为「AI 辅助 + 人工确认」：MVP 先跑通采集+人工筛选，转换质量验证后放开自动档。</p>
        </div>
      </div>`);
  };

  // ================= 宣发生产线（L2：公告录入 / 内容流水线） =================
  PS.pages.publish = function (sub) {
    ensureCss();
    if (sub === 'flow') {
      const queue = (PS.S.publishEpisodes || []);
      const online = PS.backendOnline !== false;
      const rows = queue.map(ep => {
        const tasks = Object.entries(ep.tasks || {});
        const done = tasks.filter(([k, t]) => t.state === 'published').length;
        return `<tr>
          <td>EP${ep.episode}</td>
          <td>${tasks.length ? tasks.map(([k]) => k).join('、') : '—'}</td>
          <td>${done}/${tasks.length} 已发</td>
          <td>${ep.videoPath ? '有素材' : '待备'}</td>
          <td><a class="btn s" href="#pub-confirm">进入发布 ›</a></td>
        </tr>`;
      }).join('');
      PS.shell('publish/flow', [['宣发生产线', '#publish'], ['内容流水线', '#publish/flow']], `
        <div class="stack" style="padding:4px 0 40px">
          ${head('内容流水线', '一条公告 → 四个交付物节点 → 合规预审 → 分发。产出+合规+分发合一，改公告一处，四个节点联动刷新。')}

          <div class="gp-panel" style="margin-top:16px">
            <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap">
              <b style="font-size:14px">① 四件套产出（一条公告 = 4 个交付物节点，每个带状态与审核态）</b>
              <button type="button" class="btn primary s" onclick="PS.pages.__packPreview()">生成四件套 ›</button>
            </div>
            <div class="gp-grid" style="margin-top:12px">
              <div class="gp-card"><h3>公众号长文</h3><p>分块 + 行动指引，适配公众号阅读习惯。</p><div class="row-end"><span class="gp-tag">○ 待生成</span></div></div>
              <div class="gp-card"><h3>微博公告 + 抽奖</h3><p>公告长文与抽奖微博两条，职责不同、语气不同。</p><div class="row-end"><span class="gp-tag">○ 待生成</span></div></div>
              <div class="gp-card"><h3>玩家访谈问卷</h3><p>预热期 + 体验后两组五题，一题一事、选项写死。</p><div class="row-end"><span class="gp-tag">○ 待生成</span></div></div>
              <div class="gp-card"><h3>二创征集文案</h3><p>主题 / 规则 / 奖励 / 版权四段式。</p><div class="row-end"><span class="gp-tag">○ 待生成</span></div></div>
            </div>
            <p class="sub" style="font-size:12.5px;margin:12px 0 0">双渠道一致性：产出文案与公告原文自动 diff（数值 / 道具名 / 概率），差异自动标红。</p>
          </div>

          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">② 发布流水线（对接上游自动填表）</b>
            ${online ? `<table class="gp-table" style="margin-top:10px">
              <thead><tr><th>任务</th><th>渠道</th><th>进度</th><th>素材</th><th></th></tr></thead>
              <tbody>${rows || '<tr><td colspan="5" class="sub" style="text-align:center;padding:18px">暂无发布任务。公告走完四件套后进入发布流水线。</td></tr>'}</tbody>
            </table>
            <div class="gp-empty" style="margin-top:10px">自动填表流程：稿件定稿 → 平台草稿由专用 Chrome 自动填充（标题/封面/正文/话题）→ 人工最终确认 → 发布 → 自动回采阅读与互动数据。</div>` :
            `<div class="cmp-empty">后端未连接：启动 park-studio serve 后可使用自动填表发布。</div>`}
          </div>

          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">渠道清单与自动化程度</b>
            <table class="gp-table" style="margin-top:10px">
              <thead><tr><th>渠道</th><th>自动填表</th><th>说明</th></tr></thead>
              <tbody>
                <tr><td>公众号</td><td>自动（CDP）</td><td>草稿箱自动填充，人工群发</td></tr>
                <tr><td>微博</td><td>自动（CDP）</td><td>自动填充正文与图，人工确认发送</td></tr>
                <tr><td>B站 / 抖音 / 小红书</td><td>自动（CDP）</td><td>标题封面正文自动填，人工点发布</td></tr>
                <tr><td>官网 / TapTap / 游戏圈</td><td>手动</td><td>提供排版稿与素材包，人工粘贴</td></tr>
              </tbody>
            </table>
          </div>

          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">③ 发布前合规检查单（8 项，勾完才允许确认发送）</b>
            <p class="sub" style="font-size:12.5px;margin:6px 0 0">AI 只预审标疑点（禁词扫描、概率公示要素、抽奖规则要素），人逐项确认 / 驳回，结论留痕。</p>
            <ul class="gp-checks">
              <li>概率/保底/次数与公告、游戏内公示一致</li>
              <li>抽奖：参与≤3步、开奖时间、奖品数量、发放方式</li>
              <li>广告法：无绝对化用语</li>
              <li>未成年人：无诱导充值，含适龄提示</li>
              <li>充值返利：只写规则不承诺收益</li>
              <li>二创：授权范围与侵权处理条款</li>
              <li>品牌口径与法务签字</li>
              <li>数值、日期、道具名与信息表逐条复核</li>
            </ul>
          </div>
        </div>`);
      return;
    }
    const main = PS.shell('publish', [['宣发生产线', '#publish'], ['公告录入', '#publish']], `
      <div class="stack" style="padding:4px 0 40px">
        ${head('公告录入', '粘贴版本公告原文 → AI 解析信息表。日期解析结果自动写入版本树（中控 · 版本总览），流水线只引用不复制。')}

        <div class="gp-panel">
          <b style="font-size:14px">① 选题池（玩家心声转来的热帖选题）</b>
          <span class="gp-tag">示例数据</span>
          <table class="gp-table" style="margin-top:10px">
            <thead><tr><th>来源</th><th>选题</th><th>去向</th></tr></thead>
            <tbody>
              <tr>
                <td><span class="gp-tag">玩家心声</span></td>
                <td>副本时长争议回应（TapTap 热帖 4.2 倍）</td>
                <td><span class="pill accent">已挂公告备注</span></td>
              </tr>
              <tr>
                <td><span class="gp-tag">竞品雷达</span></td>
                <td>学竞品：版本前 3 天集中预告的预热节奏</td>
                <td><span class="pill wait">待认领</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">② 公告录入（AI 解析信息表，指不出出处的标「待确认」）</b>
          <textarea id="pubNoticeIn" rows="6" style="width:100%;margin-top:12px" placeholder="粘贴版本公告原文，例：12月15日《诛仙2》手游 1.4 版本「沧海一粟」更新公告…"></textarea>
          <div class="row" style="margin-top:10px">
            <button type="button" class="btn primary" id="pubParseBtn">AI 解析信息表</button>
            <span class="sub" style="font-size:12.5px">数值 / 概率 / 日期 / 道具名逐行核对出处；日期自动写入版本树。</span>
          </div>
          <b style="font-size:13px;display:block;margin-top:18px">信息表字段口径</b>
          ${defs([
            ['数值与概率', '必须指回公告原文出处，指不到标「待确认」'],
            ['道具名 / 日期', '全渠道共用一份信息表，一号不两用'],
            ['主推卖点', '只放 1-2 个进首屏，其余进正文'],
            ['目标人群', '按人群选角度，同一条公告不同角度'],
          ])}
        </div>
      </div>`);

    main.querySelector('#pubParseBtn')?.addEventListener('click', () => {
      const raw = (main.querySelector('#pubNoticeIn')?.value || '').trim();
      if (!raw) return PS.toast('先粘贴公告原文再解析', 'warn');
      PS.modal({
        title: 'AI 解析结果 · 信息表',
        body: `<div class="stack">
          <div class="callout-warm" style="font-size:12.5px;line-height:1.6">解析完成，逐行核对出处后确认。日期解析结果写入版本树，中控 · 版本总览同步可见。</div>
          <table class="gp-table">
            <thead><tr><th>字段</th><th>解析值</th><th>出处</th><th>核对</th></tr></thead>
            <tbody>
              <tr><td>版本号</td><td>1.4 「沧海一粟」</td><td>公告标题</td><td>✅</td></tr>
              <tr><td>版本更新时间</td><td>12.18</td><td>公告首行</td><td>✅ 对齐版本节点</td></tr>
              <tr><td>新门派名称</td><td>待确认</td><td>未在原文中找到</td><td>⚠️ 待人工确认</td></tr>
              <tr><td>概率公示</td><td>待确认</td><td>未在原文中找到</td><td>⚠️ 待人工确认</td></tr>
            </tbody>
          </table>
        </div>`,
        foot: `<button class="btn ghost" data-close>返回核对</button><button class="btn primary" id="pubNoticeConfirm">确认入表</button>`,
        onOpen(mb, close) {
          mb.querySelector('#pubNoticeConfirm').onclick = () => {
            close();
            PS.S.demoNoticeSync?.('1.4 版本「沧海一粟」', '2026-12-18');
          };
        },
      });
    });
  };

  // ================= 活动运营 =================
  PS.pages.activity = function () {
    ensureCss();
    // 本周活动日历：与版本树同源（12.12 周六 PV 发布），其余空档如实显示
    const week = [
      { d: '一', t: '—', dim: true }, { d: '二', t: '—', dim: true }, { d: '三', t: '—', dim: true },
      { d: '四', t: '—', dim: true }, { d: '五', t: '—', dim: true },
      { d: '六', t: 'PV 发布', dim: false }, { d: '日', t: '四件套产出', dim: false },
    ];
    PS.shell('activity', [['活动运营', '#activity']], `
      <div class="stack" style="padding:4px 0 40px">
        ${head('活动运营', '活动日历、二创活动全流程与参与漏斗。日历与版本树同源，空档如实显示。')}
        <div class="gp-panel">
          <b style="font-size:14px">本周活动日历</b>
          <div class="gp-week" style="margin-top:12px">
            ${week.map(x => `<div class="gp-day"${x.dim ? ' style="opacity:.5"' : ''}>周${x.d}<br>${x.t}</div>`).join('')}
          </div>
        </div>
        <div class="gp-grid" style="margin-top:16px">
          <div class="gp-card">
            <h3>元旦活动上线（01.01）</h3>
            <p>节点主线：主视觉定稿 12.14 → 活动上线 01.01。当前卡点：主视觉素材未齐，节前供应商排期紧张。</p>
            <div class="row-end"><span class="gp-tag" style="border-color:#e5484d;color:#e5484d">待跟进</span>
              <a class="btn s" href="#viral/covers">去封面模板 ›</a></div>
          </div>
          <div class="gp-card">
            <h3>九尾天狐 · 二创征集</h3>
            <p>主题征集：新手组（平台直接生成）+ 进阶组（生成+深度加工），分组评选，投了就有奖。</p>
            <div class="row-end"><span class="gp-tag">方案就绪</span>
              <a class="btn s" href="https://github.com/xuehai3-cyber/community-ops-portfolio/tree/main/P2-%E4%BA%8C%E5%88%9B%E5%B9%B3%E5%8F%B0%E4%B8%8E%E6%96%B9%E6%A1%88/%E6%96%B9%E6%A1%88%E5%8C%85" target="_blank" rel="noopener">查看方案包 ›</a></div>
          </div>
          <div class="gp-card">
            <h3>活动数据</h3>
            <p>活动上线后自动汇总：参与人数、投稿数、生成次数、转化率。</p>
            <div class="row-end"><span class="gp-tag">○ 待接入</span></div>
          </div>
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">参与漏斗</b>
          <div class="gp-steps">
            <div class="gp-step"><b>—</b>曝光</div>
            <div class="gp-step"><b>—</b>参与</div>
            <div class="gp-step"><b>—</b>投稿</div>
            <div class="gp-step"><b>—</b>获奖</div>
          </div>
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">奖励库（数量待配置）</b>
          <table class="gp-table" style="margin-top:10px">
            <thead><tr><th>奖励</th><th>用途</th><th>库存</th><th>发放记录</th></tr></thead>
            <tbody>
              <tr><td>仙钞</td><td>参与奖 / 优选奖</td><td>—</td><td>—</td></tr>
              <tr><td>仙衣令</td><td>金银奖</td><td>—</td><td>—</td></tr>
              <tr><td>头像框 / 气泡框</td><td>参与奖</td><td>—</td><td>—</td></tr>
            </tbody>
          </table>
        </div>
      </div>`);
  };

  // ================= 数据中台（L2：社区看板 / 活动复盘 / AI 周报） =================
  PS.pages.review2 = function (sub) {
    ensureCss();
    if (sub === 'review') {
      PS.shell('review2/review', [['数据中台', '#review2'], ['活动复盘', '#review2/review']], `
        <div class="stack" style="padding:4px 0 40px">
          ${head('活动复盘', '拆数据层：单次活动的参与度 / 转化 / 口碑。与竞品雷达「活动拆解」（机制层：规则/奖励/钩子）分工明确。', '<span class="gp-tag">○ 待接入</span>')}
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">复盘指标</b>
            <table class="gp-table" style="margin-top:10px">
              <thead><tr><th>指标</th><th>目标</th><th>实际</th><th>差异</th></tr></thead>
              <tbody>
                ${['渠道曝光', '互动量', '官号涨粉', '活动参与率', '内容生产成本'].map(m => `<tr><td>${m}</td><td>—</td><td>—</td><td>—</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">三问归因（写能改的，不写空话）</b>
            ${defs([
              ['超出预期的是什么', '落到具体渠道或内容，说明为什么有效'],
              ['低于预期的是什么', '归因到具体环节：入口曝光 / 等待时长 / 奖励吸引力 / 主题'],
              ['重做改哪三件事', '每条：改什么 → 改成多少 → 依据哪条数据'],
            ])}
          </div>
        </div>`);
      return;
    }
    if (sub === 'weekly') {
      PS.shell('review2/weekly', [['数据中台', '#review2'], ['AI 周报', '#review2/weekly']], `
        <div class="stack" style="padding:4px 0 40px">
          ${head('AI 周报', '模板 + 数据填充 + LLM 归因，人改两笔就能发。归因段可整体重写。', '<span class="gp-tag">○ 待接入</span>')}
          <div class="row"><button type="button" class="btn primary s" onclick="PS.pages.__weeklyDemo()">▶ 生成周报</button></div>
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">周报口径（先定死）</b>
            ${defs([
              ['数据来源', '社区看板 + 官号监控 + 活动复盘，全部可回溯'],
              ['归因', 'LLM 生成归因段，人逐条确认或重写'],
              ['下周建议', '每条建议落到具体动作：发什么 → 发在哪 → 依据哪条数据'],
            ])}
          </div>
          <div class="gp-panel" style="margin-top:16px">
            <b style="font-size:14px">周报预览</b>
            <div class="gp-empty" style="margin-top:12px">A 类模块接真实数据后自动生成：现状 → 归因 → 下周动作三段落，人改后发出。</div>
          </div>
        </div>`);
      return;
    }
    PS.shell('review2', [['数据中台', '#review2'], ['社区看板', '#review2']], `
      <div class="stack" style="padding:4px 0 40px">
        ${head('社区看板', '粉丝 / 活跃 / 互动率趋势。对象可配置：社区公开数据。', '<span class="gp-tag">○ 待接入</span>')}
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">看板口径</b>
          ${defs([
            ['粉丝', '各渠道粉丝与增长，来自官号监控'],
            ['活跃', '社区发帖 / 评论 / 参与量，来自玩家心声与官号监控'],
            ['互动率', '互动 / 曝光，跨渠道只做趋势对比不做总量合并'],
          ])}
        </div>
        <div class="gp-panel" style="margin-top:16px">
          <b style="font-size:14px">图表区</b>
          <div class="gp-empty" style="margin-top:12px">接入数据后：粉丝 / 活跃 / 互动率趋势三张图，跨渠道对比。</div>
        </div>
      </div>`);
  };
})();
