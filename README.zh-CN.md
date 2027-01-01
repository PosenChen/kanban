> 📖 语言：[English](README.en.md) · [繁體中文](README.md) · **简体中文**

# 个人专案管理看板 (Kanban Project Board)

一个开源的个人专案管理工具，结合 **甘特图（Gantt Chart）**、**看板（Kanban Board）**、**日历视图** 与 **待办管理**，助力个人专案规划与追踪。

| 项目 | 说明 |
|------|------|
| 🌐 **部署站点** | [posenchen.github.io/kanban](https://posenchen.github.io/kanban/) |
| 📅 **专案启动** | 2026-08-22 |
| 🔄 **最新版本** | 2027-01-01 |
| 📦 **技术架构** | React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 |
| 🧪 **单元测试** | Vitest（197 tests passed：退场判定、拖曳落位、记帐统计、备忘筛选、流水帐触发比对、模板汇出/汇入、选题轮流、新增待办置顶、**预设标签设定/同步空覆盖防护/409冲突/跨装置合并**、**今日仪表板聚合/待办盖戳**、**报告导出排序/PPT 简报**、**备注快速候选**、**复盘指标/规则观察**、**风格切换/Gantt 调色盘**、**流水帐豁免互斥**、**子专案模板**、store 流程） |
| 🐙 **原始码** | [PosenChen/kanban](https://github.com/PosenChen/kanban) |
| 📦 **资料备份仓库** | [PosenChen/kanban-data](https://github.com/PosenChen/kanban-data)（`data/projects.json` / `milestones.json` / `todos.json` / `routines.json` / `ledger.json` / `memos.json` / `topics.json`） |

---

## 🚀 功能总览

| 功能 | 说明 |
|------|------|
| **今日仪表板（登陆页）** | `/` 一开站即「今日」：左栏今日待办（**逾期红徽章→今天到期→流水帐→今日专案/活动**＋快速新增待办预设今天到期），右栏今日已完成（待办/流水帐/专案，可收合、状态持久化）；聚合逻辑走 `todayUtils.buildTodayBoard` 纯函数（21 tests，父专案不进清单），甘特图搬至 `/gantt` |
| **甘特图视图** | 冻结式侧栏 + 可滚动 SVG 时间轴（左右逐列锁定对齐）、父/子专案分层展开、里程碑菱形◆、今日醒目标示、活动列随机稳定色 |
| **甘特图拖曳编辑** | 直接拖曳色块/活动条移动日期、左右边缘手柄缩放长短；幽灵预览（ghost preview）、逐日吸附（day-snap）、点击/拖曳安全区分 |
| **看板视图** | 四栏式（准备中 / 等待中 / 进行中 / 已完成），专案卡片含剩余天数 |
| **日历视图** | 按日期检视当天专案与活动；手机单栏堆叠、桌面（≥768px）三栏并排（待办 / 专案 / 活动） |
| **专案详细页** | 子专案管理（依开始日期排序；「＋新增子专案」菜单：空白/模板一键建立/模板管理）、实际进度标记；**汇出选单**：JSON 专案模板（含子树）/ Word 文件（.doc）/ **PowerPoint 简报（.pptx）**——封面＋执行摘要统计卡＋已完成项目＋明细表，全部依开始日期排序，向上汇报直接用 |
| **流水帐（日常例行事）** | 总览页 📒 流水帐弹窗：依**星期 / 月内日 / 标签**三维度触发（同维度 OR、跨维度 OR、全空不出现），每日勾选打勾（隔天自动失效）＋**手动豁免「休」**（客观条件不允许执行：盖 `excused_date` 戳、与勾选互斥、「今日豁免」区可撤销），CRUD + GitHub 同步（`routines.json`） |
| **专案模板汇入** | 汇出含子树的模板 JSON（`anchor_start` 记 workflow 起点）；汇入自动侦测模板 → 发新 ID、父连重挂、日期**重锚定至今日**、状态重置准备中，附加不覆盖（每年固定专案一键重用） |
| **活动管理** | 可新增/编辑/删除活动，支援**跨天日期范围**（同名且日期相邻自动合并）、标签筛选、甘特图色块显示 |
| **待办事项** | 名称/说明/**到期日**，CRUD 操作，完成状态标记（**自动盖 `completed_date` 完成戳**），▲▼ 排序＋拖曳；甘特侧栏日期徽章（逾期红/今天橘/日期灰）；今日仪表板聚合逾期/今天到期/今日完成 |
| **自动退场（档案库）** | 完成逾期的专案群组／活动／待办自动退场（预设 14 天，设定页可调 `kanban_archive_days`），总览全数过滤；`/archive` 页按月分组，一键还原（专案自动补还祖先链）或确认后永久删除，**绝不自动删除资料** |
| **搜寻与筛选** | 全文搜寻 + 状态/标签多条件筛选，空结果显示筛选提示 |
| **标签快速选取** | 专案/活动表单移除预填标签，改由「工作 / 采购 / 上课…」快速选取按钮选标签 |
| **专案复制** | 一键深层复制专案与所有子孙，名称自动加 `Q` 后缀 |
| **排序功能** | 父专案、子专案、待办事项皆可 ▲▼ 重排；冻结侧栏与待办清单首尾智能隐藏箭头 |
| **拖曳排序** | 侧栏专案（限同群组）与待办清单直接拖曳落位，蓝色插入线指示、幽灵半透明；▲▼ 保留为触控/无障碍备用 |
| **记帐（收支）** | `/ledger` 随手记收入／支出（日期／金额／类别／备注），月度收入・支出・净额卡＋支出分类占比条，快速类别选取，CRUD + 确认删除 + GitHub 同步（`ledger.json`） |
| **备忘录** | `/memo` 随记便条（标题／内文／标签），关键字搜寻＋标签筛选＋📌 置顶，原生 `<details>` 折页，CRUD + GitHub 同步（`memos.json`） |
| **选题库（每日一文）** | `/topics` 主题池 FIFO 轮流：「今日题」大卡自动举题（未交卷明日黏住同题），✍️ 领题 → ✅ 交卷、▲▼ 调序、本月交卷统计、CRUD + GitHub 同步（`topics.json`） |
| **复盘（/retro）** | 选定期间（最近7天/30天/本月/上月/自定义）审视执行程度——待办完成率／准时率、专案计划vs实际延迟天数、活动／选题／流水帐（勾选＋豁免）／记帐摘要，附**规则式自动观察**（明文规则、非 AI）；资料合并 live＋退场（上个月完成的专案不会消失）；一键汇出 Markdown 复盘档案（总览＋明细＋观察＋资料附录＋复盘请求提示词）贴给 Hermes agent 做深度检讨与建议 |
| **展开状态持久化** | 甘特图父子专案展开/收合状态存入 `localStorage`，跨页与重载保持 |
| **深色模式** | Tailwind v4 class-based 暗色主题，light/dark/system 三档切换，浮动切换钮，pre-paint 防闪白 |
| **界面风格切换** | 右下角浮动切换钮一键换肤：**经典**（默认，零变更）↔ **纸墨编辑风**（暖纸底＋衬线明体＋墨蓝强调＋方角细线＋压平阴影）；与深浅主题正交（paper+light＝日读纸、paper+dark＝夜读纸），存本机 `kanban_style`、pre-paint 防闪；Gantt SVG 色走 `ganttPalette` 纯函数四组合，classic 值回归测试锁定 |
| **预设标签（快速选取）** | 设定页 🏷️ 可编辑各表单快速点选的候选：专案／活动（甘特图）、记帐、备忘、选题各一组；增删即生效、可一键还原预设，存本机 `kanban_tag_presets`、不上云端 |
| **数据同步** | LocalStorage 本地储存 + GitHub API 云端备份；**自动上传**（3 秒去抖）＋**自动下载合并**（开站／切回视窗节流 30s）＋手动下载/上传 |
| **同步防护（防误覆盖）** | 本地空＋云端非空 → **自动跳过上传**（绝不把云端清空）；sha 冲突侦测（其他装置先改 → 409 中止并提示先下载合并）；手动上传前确认框显示**本地/云端六档笔数比对**；上传失败如实报错；`kanban-data` 仓库 Actions **每日快照** `backups/YYYYMMDD/` 保留 90 天 |
| **资料备份/还原** | JSON 汇出/汇入，完整备份专案、活动与待办 |

---

## 🏗️ 技术架构

- **前端框架**: React 19.2 + TypeScript 7.0
- **构建工具**: Vite 8.2（`codeSplitting: false` 相容 GitHub Pages 静态部署）
- **路由**: React Router v7.18 (HashRouter)
- **样式**: Tailwind CSS v4.3 (`@tailwindcss/vite`) + 自绘 SVG 甘特图（不依赖 frappe-gantt 渲染元件）
- **状态管理**: React hooks (`useProjects`) + `kanban:data-change` CustomEvent 驱动重绘
- **数据持久化**: LocalStorage + GitHub Content API (PosenChen/kanban-data)
- **单元测试**: Vitest（25 test files / 197 tests：退场判定、拖曳落位重排、流水帐触发、记帐统计、备忘筛选、选题轮流、新增待办置顶、预设标签、同步防护/跨装置合并、模板汇出/汇入、**今日仪表板聚合/待办盖戳**、**报告导出排序/PPT 简报**、**备注快速候选**、**复盘指标/规则观察**、**风格切换/Gantt 调色盘**、**流水帐豁免互斥**、**子专案模板**、store 整合流程）
- **部署**: GitHub Pages (GitHub Actions CI/CD: build → upload-pages-artifact → deploy-pages)

---

## 📁 专案结构

```
kanban/
├── index.html                # 入口（含 pre-paint 主题脚本，防暗色模式闪白）
├── package.json
├── vite.config.ts            # codeSplitting: false + @ src alias + 相对 base path（任意子路径部署）
├── tsconfig.json
├── requirements.md           # 需求规格书 + Roadmap
├── .github/workflows/deploy.yml  # GitHub Actions CI/CD（Node 20 + npm ci → build → Pages）
└── src/
    ├── App.tsx               # 主应用路由（/ 今日仪表板 /gantt /board /project/:id /daily/:date? /ledger /memo /topics /archive /settings）+ 全域 ThemeToggle / StyleToggle
    ├── main.tsx
    ├── types/
    │   └── project.ts        # 资料型别 (Project, Milestone, Todo, Routine, LedgerEntry, Memo, Topic, ProjectTemplate) + 状态设定
    ├── data/
    │   ├── localStorageStore.ts  # Unified store：LocalStorage + GitHub API 同步（mergeById 合并/自动推送安全门）+ migration + 模板汇入 + 自动退场
    │   ├── sampleData.ts         # 示范资料（仅首次载入 seed；初始化期不自动推送上云）
    │   ├── store.archive.test.ts # store 退场流程整合测试（1 test）
    │   ├── store.reorder.test.ts # store 拖曳落位测试（6 tests）
    │   ├── store.ledger.test.ts  # store 记帐 CRUD 测试（2 tests）
    │   ├── store.memo.test.ts    # store 备忘 CRUD 测试（2 tests）
    │   ├── store.todo.test.ts    # store 新增待办置顶测试（3 tests）
    │   ├── store.todo.due.test.ts # store 待办盖戳/到期日测试（5 tests）
    │   ├── store.routine.test.ts # store 流水帐豁免/勾选互斥测试（7 tests）
    │   ├── store.topic.test.ts   # store 选题 CRUD/轮流测试（4 tests）
    │   ├── store.syncguard.test.ts # store 同步防护：空覆盖跳过/上传/409（4 tests）
    │   └── store.crossdevice.test.ts # store 跨装置合并（双装置 mock，相对日期，3 tests）
    ├── hooks/
    │   ├── useProjects.ts      # React hook wrapper（暴露 store CRUD/排序方法）
    │   └── useDragReorder.ts   # 列表拖曳共用状态机（插入线/幽灵/落位）
    ├── utils/
    │   ├── dateUtils.ts        # 日期工具函数
    │   ├── theme.ts            # 主题管理（localStorage['kanban_theme'] + useTheme hook）
    │   ├── styleMode.ts        # 界面风格管理（classic/paper：localStorage['kanban_style'] + data-style 属性 + useStyle hook）
    │   ├── ganttPalette.ts    # Gantt SVG 调色盘纯函数（style × theme 四组合；classic 值回归锁定）
    │   ├── ganttPalette.test.ts # Gantt 调色盘单元测试（7 tests）
    │   ├── routineUtils.ts     # 流水帐触发比对（三维度 OR）
    │   ├── routineUtils.test.ts    # 流水帐单元测试（11 tests）
    │   ├── archiveUtils.ts        # 退场判定纯函式（个别物件 / 父＋子孙群组，门槛日数）
    │   ├── archiveUtils.test.ts    # 退场判定单元测试（16 tests）
    │   ├── reorderUtils.ts      # 拖曳落位纯函式（reorderToSlot/nextIdAfter）
    │   ├── reorderUtils.test.ts    # 落位单元测试（8 tests）
    │   ├── ledgerUtils.ts       # 记帐月比对／round2／分类统计
    │   ├── ledgerUtils.test.ts     # 记帐单元测试（5 tests）
    │   ├── memoUtils.ts         # 备忘筛选纯函式（关键字/标签/置顶排序）
    │   ├── memoUtils.test.ts       # 备忘单元测试（5 tests）
    │   ├── topicUtils.ts          # 选题轮流纯函式（todayTopic/领题/交卷/调序/重排）
    │   ├── topicUtils.test.ts       # 选题单元测试（7 tests）
    │   ├── todayUtils.ts          # 今日仪表板聚合纯函数（buildTodayBoard：待办/流水帐/豁免/专案/活动十清单）
    │   ├── todayUtils.test.ts      # 今日聚合单元测试（21 tests）
    │   ├── exportUtils.ts      # 专案模板组装/汇出 + 日期重锚定 + Word HTML builder + 开始日期排序
    │   ├── pptxUtils.ts        # PowerPoint 报告简报：buildReportModel（纯函数）+ renderReportPptx（pptxgenjs 动态导入）
    │   ├── retroUtils.ts        # 复盘计算：buildRetroReport（期间指标＋规则观察）+ buildRetroMarkdown（汇出档组装）
    │   ├── retroUtils.test.ts   # 复盘单元测试（24 tests）
    │   ├── exportUtils.test.ts     # 模板单元测试（5 tests）
    │   ├── syncGuardUtils.ts   # 同步防护纯函式（空覆盖跳过/计划/mergeById 合并/差异侦测/笔数摘要）
    │   ├── syncGuardUtils.test.ts  # 同步防护单元测试（7 tests）
    │   ├── syncMerge.test.ts   # 跨装置 mergeById 合并单测（9 tests）
    │   ├── tagPresets.ts       # 预设标签（快速选取）设定：get/set/reset/clean，存 kanban_tag_presets
    │   ├── tagPresets.test.ts  # 预设标签单元测试（6 tests）
    │   ├── subProjectTemplates.ts # 子专案模板（含首日工期/今日重锚定/CRUD，存 kanban_subproject_templates）
    │   └── subProjectTemplates.test.ts # 子专案模板单元测试（11 tests）
    ├── components/
    │   ├── FilterBar.tsx       # 搜寻/筛选列
    │   ├── ProjectCard.tsx     # 看板卡片
    │   ├── ProjectForm.tsx     # 专案表单
    │   ├── ThemeToggle.tsx     # 深/浅主题浮动切换钮
    │   ├── StyleToggle.tsx    # 经典/纸墨风格浮动切换钮
    │   └── SubProjectTemplateManager.tsx # 子专案模板管理弹窗（列表/编辑/由子专案建立）
    ├── layouts/
    │   └── MainLayout.tsx      # 导航列
    └── pages/
        ├── TodayPage.tsx       # 今日仪表板页（/ 登陆：今日待办＋今日已完成＋快速新增）
        ├── GanttPage.tsx       # 甘特图总览页（/gantt：冻结侧栏/SVG 渲染/拖曳编辑/拖曳排序/活动与待办 CRUD）
        ├── KanbanBoard.tsx     # 看板页面（四栏）
        ├── DailyPage.tsx       # 日历详细页（响应式三栏）
        ├── ProjectDetailPage.tsx  # 专案详细页（含返回父专案）
        ├── LedgerPage.tsx      # 记帐页（/ledger：收支＋月度统计）
        ├── MemoPage.tsx        # 备忘录页（/memo：便条＋搜寻＋标签＋📌 置顶）
        ├── TopicsPage.tsx      # 选题库页（/topics：今日题大卡＋轮流池＋交卷统计）
        ├── ArchivePage.tsx     # 档案库页（/archive：按月分组、还原／永久删除）
        ├── RetroPage.tsx       # 复盘页（/retro：期间选择＋指标卡＋观察＋明细＋汇出）
        └── SettingsPage.tsx    # 设定与同步（含退场门槛日数、云端/本地模式）
```

> 构建输出 `dist/` 不入库：CI 每次 build 重新产生（`.gitignore` 排除），GitHub Pages 由 Actions 直接部署，本地 `npm run build` 即可预览。

---

## 🔧 开发指南

```bash
# 安装依赖
npm install

# 启动开发伺服器
npm run dev

# 类型检查与构建（tsc + vite build）
npm run build

# 单元测试（vitest）
npm run test

# 预览构建结果
npm run preview
```

部署流程：push 至 `main` → GitHub Actions 自动 build → 部署至 GitHub Pages。

---

## 🚀 给他人部署：自建同款站点

 Fork 本仓库后依以下四步即可拥有自己的看板（以 GitHub 帐号 `YOURNAME` 为例）。

### 1️⃣ Fork 并启用 GitHub Pages
1. 在仓库页面右上点 **Fork**，分叉到自己的帐号。
2. 进入 Fork 仓库 **Settings → Pages**，**Build and deployment / Source** 选 **GitHub Actions**。
3. **Settings → Actions → General / Workflow permissions** 确认勾选 *Read and write permissions*（deploy-pages 需要）。

### 2️⃣ 推触 CI 自动部署
推一次 `main`（任意 commit，或 Actions 页 **Run workflow** 手动触发）即自动完成 `npm ci → tsc + vite build → deploy-pages`。站点地址为 `https://YOURNAME.github.io/<仓库名>/`——本专案使用 HashRouter + 相对 base path（`base: './'`），**任意仓库名／子路径都免改设定**。

### 3️⃣（推荐）建自己的资料备份仓库
> ⚠️ 云端同步目标目前于 `src/data/localStorageStore.ts` 内**硬编码**为 `PosenChen/kanban-data`（共两处 `api.github.com/repos/...`）。不改的话本地上传会 403（无写入权限），但**纯 LocalStorage 模式不受影响**，可直接跳至步骤 4。

1. 新建仓库 `YOURNAME/kanban-data`（公开／私有皆可，私有需同帐号 Token）。
2. 在该仓库预先建好七个空资料档：`data/projects.json`、`data/milestones.json`、`data/todos.json`、`data/routines.json`、`data/ledger.json`、`data/memos.json`、`data/topics.json`（内容各为 `[]`）。
3. 把 `src/data/localStorageStore.ts` 中两处 `PosenChen/kanban-data` 改为 `YOURNAME/kanban-data`，commit 推上 `main`。
4. （选用）把 [PosenChen/kanban-data](https://github.com/PosenChen/kanban-data) 的 `.github/workflows/daily-backup.yml` 复制到你的资料仓库，享每日快照保留 90 天；不用则删，不影响主站。

### 4️⃣ 启用云端同步（或使用纯本地模式）
1. 到 GitHub **Settings → Developer settings → Personal access tokens** 产生 Token：classic 勾 `repo` 范畴；或 fine-grained PAT 只授权 `kanban-data` 仓库 **Contents: Read and write**。
2. 开站 → **设定页** 贴上 Token 并储存 → 即可手动下载／上传；切至云端模式后，修改经 3 秒去抖自动上传。
3. **不用云端也能用**：预设纯 LocalStorage 模式，资料即时存浏览器；定期用设定页 **汇出 JSON** 备份、**汇入 JSON** 还原。

### ❓ 常见问题
| 状况 | 原因与解法 |
|------|-----------|
| CI build 失败 | Actions 钉选 Node 20；本机请用 Node 20+ |
| 云端上传 403 | Token 无 `kanban-data` 写入权限，或忘记改步骤 3️⃣ 的硬编码仓库名 |
| 云端上传 409 | 其他装置先改过云端——先到设定页「下载」合并再上传 |
| Pages 404 | Source 未选 GitHub Actions，或 deploy job 尚未完成 |

---

## 🔄 数据同步

- **LocalStorage**: 预设使用浏览器本地储存（keys: `kanban_projects` / `kanban_milestones` / `kanban_todos` / `kanban_routines` / `kanban_ledger` / `kanban_memos` / `kanban_topics`），所有修改即时生效
- **GitHub API**: 在设定页填入 Personal Access Token 后可启用云端同步
  - 手动下载：从 `PosenChen/kanban-data` 拉取最新资料（`kanban_storage_source = "github"` 时启用）
  - 自动上传：修改后 3 秒去抖自动同步至 GitHub
  - 自动下载合并：开站／切回视窗／visibilitychange 自动拉取（节流 30s），七类资料依 `mergeById()` 合并——同 ID 以 `updated_at` 新者胜出（tie 留本地），故其他装置的待办勾选／流水帐打勾／专案状态能跨装置刷新
  - 七个资料档：`data/projects.json`、`data/milestones.json`、`data/todos.json`、`data/routines.json`、`data/ledger.json`、`data/memos.json`、`data/topics.json`
- **载入时自动迁移**: 旧格式 `date` 自动转为 `start_date`/`end_date`；缺失或重复的 `sort_order` 自动重排为连续值
- **自动退场**: 载入时执行 `autoArchive()` —— 已完成且逾期 ≥ `kanban_archive_days`（预设 14 天）的物件打上 `archived_at` 标记退场至档案库；专案采**群组规则**（父与全部子孙都完成、以最晚结束日计），只标记、绝不删除

---

## 📝 数据类型

### Project（专案）
| 栏位 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一识别码 |
| name | string | 专案名称 |
| description | string | 专案描述 |
| parent_id | string \| null | 父专案 ID（支援子专案分层） |
| sort_order | number | 排序权重（0 = 顶部，数值越大越往后） |
| start_date | string | 开始日期 (YYYY-MM-DD) |
| end_date | string | 结束日期 (YYYY-MM-DD，含末日) |
| actual_start_date? / actual_end_date? | string | 实际开工/完工日期 |
| status | ProjectStatus | 状态：准备中/等待中/进行中/已完成 |
| tags | string[] | 标签阵列 |
| archived_at? | string | 退场日（YYYY-MM-DD）；undefined = 仍在总览 |
| created_at / updated_at | string | ISO-8601 时间戳 |

### Milestone（活动）
| 栏位 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一识别码 |
| name | string | 活动名称 |
| start_date | string | 开始日期 (YYYY-MM-DD) |
| end_date | string | 结束日期（预设 = start_date，单日活动） |
| tags | string[] | 标签阵列 |
| description? | string | 活动说明 |
| archived_at? | string | 退场日（YYYY-MM-DD）；undefined = 仍在总览 |
| created_at / updated_at | string | ISO-8601 时间戳 |

### Todo（待办）
| 栏位 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一识别码 |
| name | string | 待办名称 |
| sort_order | number | 排序权重（0 = 顶部） |
| description? | string | 待办说明 |
| completed | boolean | 完成状态 |
| archived_at? | string | 退场日（YYYY-MM-DD）；undefined = 仍在总览 |
| created_at / updated_at | string | ISO-8601 时间戳 |

### Routine（流水帐／日常例行事）
| 栏位 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一识别码 |
| name | string | 事项名称 |
| weekdays | number[] | 触发星期（0=日 … 6=六），同维度内 OR |
| monthDays | number[] | 触发月内日（1..31），同维度内 OR |
| tags | string[] | 今日活动含任一标签即触发 |
| sort_order | number | 排序权重（0 = 顶部） |
| completed_date? | string | 最后勾选日（YYYY-MM-DD），隔天自动失效 |
| excused_date? | string | 最后豁免日（YYYY-MM-DD，客观条件不允许执行）；隔天自动失效；与 completed_date 互斥 |
| created_at / updated_at | string | ISO-8601 时间戳 |

> 触发语意：同一维度内 OR、跨维度 OR、全空条件 = 永不出现。

### LedgerEntry（记帐／收支）
| 栏位 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一识别码 |
| date | string | 日期 (YYYY-MM-DD) |
| kind | LedgerKind | `income` 收入／`expense` 支出 |
| amount | number | 金额 > 0，单位 TWD |
| category | string | 类别（餐饮/交通/工资…，快速选取按钮） |
| note? | string | 备注 |
| created_at / updated_at | string | ISO-8601 时间戳 |

### Memo（备忘录／便条）
| 栏位 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一识别码 |
| title | string | 简短标题（没填时由内文截断补） |
| content | string | 内文（可空）；title/content 至少一非空 |
| tags | string[] | 标签阵列（待跟进/灵感/电话…快速选取） |
| date | string | 记录日 (YYYY-MM-DD，预设今日) |
| pinned? | boolean | 📌 置顶 |
| created_at / updated_at | string | ISO-8601 时间戳 |

### Topic（选题库／每日一文）
| 栏位 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一识别码 |
| title | string | 主题标题（必填） |
| outline? | string | 大纲／灵感（正文外链不入库） |
| tags | string[] | 标签（散文/技术/随笔…快速选取） |
| status | TopicStatus | `pool` 储备／`writing` 撰写中／`done` 已交卷 |
| sort_order | number | 池内轮流顺序（0 = 队首先写） |
| added_date | string | 入库日 (YYYY-MM-DD) |
| done_date? | string | 交卷日；undefined = 未交卷 |
| created_at / updated_at | string | ISO-8601 时间戳 |

> 轮流语意：今日题 = writing 黏住顺延；无 writing 则举 sort_order 最小之 pool；池空提示储备。

### ProjectTemplate（专案模板）
| 栏位 | 类型 | 说明 |
|------|------|------|
| kind | `'kanban-project-template'` | 模板识别标记（汇入时自动侦测） |
| version | number | 模板格式版本（目前 1） |
| exported_at | string | 汇出时间戳 |
| anchor_start | string | 子树最早开始日期（汇入时日期依此重锚定） |
| projects | Project[] | 深度优先排序的子树（父在子前） |

---

## 📜 更新历史

### 🗓️ 2026-08-22 — 专案启动
- TypeScript、Vite、Tailwind CSS 专案初始化
- GitHub Actions CI/CD 自动化部署（`.nojekyll` + 相对 base path）
- 改用 HashRouter 兼容 GitHub Pages 静态部署

### 🗓️ 2026-08-22 ~ 08-24 — 核心功能建设
- 甘特图可滚动时间轴、日/月标签、根专案列
- 看板视图（四栏）+ 今日醒目标示
- GitHub API 资料持久化（移除 Firebase 方案）
- 设定页工具列整合

### 🗓️ 2026-08-25 — 功能大爆发
- 里程碑独立为一类物件 → 更名为「活动」，统一横列显示 + CRUD 弹窗
- 活动标签/说明栏位 + 标签筛选器
- 待办物件问世：CRUD + GitHub 同步 + 备份
- 专案与活动深层复制（`Q` 后缀）
- 待办/专案排序按钮第一版

### 🗓️ 2026-08-26 — 排序功能与同步修正
- 排序功能完成：父专案/子专案/待办 ▲▼ 重排（含 6 个 bug 修正，最终改为「重排 + 重指派连续 sort_order」演算法）
- `sort_order` 栏位加入 Project 与 Todo 类型
- `loadFromGitHub()` 不再强制覆写状态；migration 同时修复缺失与重复的 `sort_order`

### 🗓️ 2026-08-27 — 布局与主题
- 活动升级为**日期范围**（`start_date`/`end_date`）：多日活动色块 + 载入时同名相邻自动合并
- 甘特图今日醒目标示（红线 + 红色日期数字）
- **深色模式**：Tailwind v4 class-based 暗色 + 浮动切换钮 + `utils/theme.ts` + pre-paint 防闪白
- DailyPage 响应式三栏布局（手机堆叠 / 桌面并排）+ 返回总览按钮

### 🗓️ 2026-08-28 — 甘特图渲染定案
- 冻结侧栏与 SVG 逐列锁定（lockstep）：父专案展开时不重复推送，修复左右错位与 React key 重复
- 展开/收合状态持久化至 `localStorage['kanban_expanded']`
- 色块宽度含末日（8/24~8/31 占 8 栏）；等待中状态改橘 `#F97316` 避免与进行中蓝撞色
- 窄色块（≤36px）显示名称前 2 字；单日色块固定 1 栏
- **里程碑菱形（方案 A）**：父专案收合时，一日长子专案以 8px 菱形◆显示于父列，点击展开

### 🗓️ 2026-08-29 — 优先级色彩系统
- 甘特图色块**饱和度色阶**：高/中/低 → 100/72/45，开关预设开启（`kanban_color_by_priority`），图例与色块即时同步
- 浅色模式自动夹取（clamp）去饱和色块亮度，保证白色名称文字对比可读
- 重构：饱和度开关 storage key 去重、JSX 结构修正

### 🗓️ 2026-08-30 — 甘特图互动编辑
- **拖曳色块/活动条直接移动日期**、左右边缘手柄**缩放长短**：幽灵预览、逐日吸附、点击与拖曳安全区分（click-safe）
- 「＋新增」改为直接开启专案表单弹窗（不再先建立占位专案）；新增子专案后自动展开父专案

### 🗓️ 2026-08-31 — 流水帐、专案模板与单元测试
- **流水帐（Routine）**：`Routine` 型别 + 三维度 OR 触发比对（星期/月内日/标签）、总览页 📒 弹窗（今日清单 + 勾选 + 编辑）、store CRUD + `routines.json` GitHub 同步
- **专案模板汇出/汇入**：子树深度优先收集、`anchor_start` 锚定、汇入发新 ID + 父连重挂 + 日期重锚定今日 + 状态重置；汇入自动侦测模板 JSON（附加不覆盖）
- **专案详细页汇出选单**：JSON 专案模板（含子专案）/ Word 文件（.doc）
- **筛选增强**：优先级筛选同步过滤待办清单、空结果显示筛选提示、排序箭头改依可见清单
- **标签快速选取**：表单移除「活动」预填，改工作/采购/上课…快速按钮
- **工程化**：引入 Vitest 单元测试（`routineUtils` 9 + `exportUtils` 5 = 14 tests passed）

### 🗓️ 2026-09-01 — 流水帐与表单收尾、退场机制上线
- **编辑保留排序**：编辑专案不再跳回甘特图顶端（`sort_order` 保留）
- 工具列语意图示：📁 专案／🚩 活动取代通用 ＋；流水帐📒按钮显示完成状态（有未勾选→右上角红色圆形数字徽章（静态），全完成→翡翠勾）
- 筛选下拉移除冗余 ▾（原生 select 已有箭头）
- **自动退场（archive）核心**：`archived_at` 标记加入 Project/Todo/Milestone 三型别；`utils/archiveUtils.ts` 纯函式判定（个别物件＋父含子孙群组规则，门槛 `kanban_archive_days` 预设 14 天，TDD 16 tests）；store 载入时 `autoArchive()` 一并退场，所有总览 getter 过滤已退场项目（raw 保留 `getAllRaw`/`getArchived`）

### 🗓️ 2026-09-02 — 档案库页
- **`/archive` 档案库页**：已退场专案／活动／待办按月分组列表
- 一键**还原**：专案自动补还祖先链（`unarchiveAncestry`），避免还原子专案后在甘特图失去挂靠
- **永久删除**需确认对话框；退场只标记、绝不自动删资料
- 甘特图工具列 🗂️ 档案库入口；设定页退场门槛日数（天）可调
- 工程化：`store.archive.test.ts` 退场流程整合测试 — 全数 **31 tests passed**

### 🗓️ 2026-09-02 — 拖曳排序
- **专案／待办拖曳落位**：冻结侧栏与待办清单项目直接拖曳调整顺序，拖经合法目标显示蓝 2px 插入线（上半部=插其前、下半部=插其后），拖曳中来源列半透明
- 实作：`utils/reorderUtils.ts` 纯函式（`reorderToSlot`/`nextIdAfter`）＋ `hooks/useDragReorder.ts` 共用状态机；store 新增 `moveProjectToSlot`/`moveTodoToSlot`（同群组 siblings 重排＋连续 sort_order＋GitHub 同步沿用）
- 边界守则：**跨群组不受理**（子专案不能拖成根／换父，无指示线）；筛选态下落点依可见清单折算；HTML5 DnD 不支援触控 → ▲▼ 按钮保留

### 🗓️ 2026-09-02 — 记帐（收支）
- **`/ledger` 记帐页**：随手记一笔收入／支出（日期／金额／类别／备注），快速类别按钮（餐饮／交通／工资…），点击列编辑、✕ 确认删除
- **月度统计**：收入／支出／净额三卡＋支出分类占比条；月份 ‹／›／本月切换
- 工程：`LedgerEntry` 型别；`utils/ledgerUtils.ts` 纯函式（月比对／round2／分类统计，TDD 5）；store `addLedgerEntry/getLedger/updateLedgerEntry/removeLedgerEntry`＋`kanban_ledger`＋`data/ledger.json` GitHub 同步（载入并 merge、3 秒去抖上传）；甘特图工具列 💰 入口 — 全数 **52 tests passed**

### 🗓️ 2026-09-03 — 备忘录
- **`/memo` 备忘录页**：随记便条（标题／内文／日期／标签），📌 置顶、关键字搜寻（title/content/tags）、标签 pill 筛选、原生 `<details>` 内文折叠、点击编辑、✕ 确认删除
- 工程：`Memo` 型别；`utils/memoUtils.ts` 纯函式 `filterMemos`（TDD 5）；store `addMemo/getMemos/updateMemo/removeMemo`＋`kanban_memos`＋`data/memos.json` GitHub 同步（载入并 merge、3 秒去抖上传）；甘特图工具列 📝 入口 — 全数 **59 tests passed**

### 🗓️ 2026-09-05 — 同步防护（防误覆盖）
- **空覆盖防护**：`writeGitHub()` 上传前逐档检查——本地空阵列＋云端非空（或读取失败）→ **自动跳过**，新电脑误按上传不会清空云端（`syncGuardUtils.ts` 纯函式，TDD 7）；手动上传可选「强制上传」才放行
- **sha 冲突侦测**：下载时记录各档 sha，上传以旧 sha 验证中间未被人改；其他装置先改 → HTTP 409 抛 `SyncConflictError`，UI 明示「请先下载合并」；后端拒绝静默失败（PUT 后检查 res.ok，失败如实报错）
- **确认框比对**：手动上传前显示**本地/云端六档笔数**（`3/10` 格式），本地空档自动标⚠️预跳过
- **状态回传**：`kanban:sync-status` CustomEvent 让背景自动同步的冲突/错误/跳过也能在设定页浮现
- **云端每日快照**：`kanban-data` 新增 `daily-backup.yml` —— 每日 02:00 (UTC+8) 全数 `data/*.json` → `backups/YYYYMMDD/`，保留 90 天，可手动触发；误覆盖后有二层退路（快照＋git 历史）
- 工程：`store.syncguard.test.ts` mock fetch 验证跳过/上传/409（4 tests）— 全数 **70 tests passed**

### 🗓️ 2026-09-05 — 选题库（每日一文）
- **`/topics` 选题库**：主题池 FIFO 轮流——「今日题」大卡自动举题（`writing` 未交卷明日黏住同一题，零记忆负担）；✍️ 领题开写／✅ 交卷／↩ 放回池、池内 ▲▼ 调序、本月交卷统计徽章、历史交卷清单
- 工程：`Topic` 型别（pool/writing/done）；`utils/topicUtils.ts` 轮流纯函式（todayTopic/claimTopic/completeTopic/swapPoolOrder/reorderPoolAfterRemove，TDD 7）；store `addTopic/getTopics/todayTopic/claimTopic/completeTopic/releaseTopic/moveTopic/removeTopic`＋`kanban_topics`＋`data/topics.json` 第七档同步（含空覆盖防护／409 冲突／确认框比对七档）；甘特图工具列 📚 入口 — 全数 **81 tests passed**
- 修正：`addTopic` id 改 `Date.now()+random` 防同毫秒碰撞（原毫秒戳碰撞会致两题同 id、删一并失）

### 🗓️ 2026-09-05 — 优先级调色常驻化
- 移除「优先级调色」勾选开关与「优先级（饱和度 高→低）：」引导文字——色块／菱形**一律**依优先级调色（饱和度 100/72/45），饱和度图例常显
- 连带清除死代码：`isColorByPriority()`／`STORAGE_KEY_COLOR_BY_PRIORITY`（旧 localStorage 值残留无影响）

### 🗓️ 20260910 — 文档
- README 新增「**给他人部署：自建同款站点**」章节：Fork → Pages 设定 → 自建 `kanban-data` 资料仓（含硬编码改写位置）→ Token 与纯本地模式，附常见问题排错表

### 🗓️ 20260910 — 跨装置状态同步修正（重大）
- **根因**：`loadFromGitHub()` 对「已存在同 ID」一律跳过 → 其他装置的待办勾选、流水帐打勾、专案进度**永远进不来**
- **修正**：新增 `mergeById()` 纯函式（同 ID 以 `updated_at` 新者胜出，tie 留本地），七类资料（专案/活动/待办/流水帐/记帐/备忘/选题）下载一律合并刷新；本地较新不受云端旧值倒退
- **自动上传接上电**：`scheduleGitHubSync()` 原为死代码无人呼叫——现由七个 emit 挂上（云端模式＋3 秒去抖；纯本地模式与跨分页落地不自动推，防重复耗损配额与自撞 409）
- **自动下载**：开站／视窗 focus／visibilitychange 自动拉取合并（节流 30s；409 冲突立即 force 拉取）；拉取期间的本地修改记帐补推，不漏勾选
- 设定页同步状态显示目前模式（云端/本地）；新回归测试：`syncMerge.test.ts` 9 + `store.crossdevice.test.ts` 3（双装置情境 mock）— 全数 **93 tests passed**

### 🗓️ 20260927 — 自动推送安全门（封死样本污染云端）

- **根因**：`scheduleGitHubSync()` 在模组求值期即被 migration／`autoArchive()`→`emit` 触发——**全新装置第一次开站、尚未做任何修改**，就把预设样本资料推到云端，污染共用仓库
- **修正（多重安全门）**：`scheduleGitHubSync()` 新增五道非 force 闸门——① `initializing`（开站落地期 seed/migration/autoArchive 不推，落地完成才放开）② `_isBrowser`（node／Vitest 测试环境不触网）③ `autoPulling`（拉取中不推，拉取后由 `lastPullHadLocalChanges` 差异侦测接手补推）④ `crossTabReload`（同浏览器他页变更只刷 UI、不重复推）⑤ 纯本地模式不自动推（手动上传按钮不受限）；force 可跳过全部
- **409 自愈**：推送遇冲突（其他装置先改）→ 自动 `autoPullIfCloud(true)` 下载合并，本地保持最新，下次修改自然回推，不再卡死冲突
- 工程：双装置回归测试改采**相对日期** fixture（原固定 `2026-09-10` 时间戳随时间推进跨过 14 天退场门槛、被 `autoArchive()` 标记后从 `getTodos()` 过滤掉，是枚 flaky 时间炸弹）— 全数 **93 tests passed**
- 工程：`git rm --cached node_modules`（3,589 档）+ `.DS_Store` 取消追踪——CI 已用 `npm ci`，追踪的 `node_modules` 纯膨胀且与部署指引相冲，避免每个 Fork 继承数千无用档案

### 🗓️ 20260927 — 新增待办预设置顶

- `addTodo` 改为新项取最小 `sort_order`、其余下移重编号（0..N-1 连续）——新增／复制的待办预设显示在待办清单**最上面**（原为追加到最下面）
- 连带修 `addTodo` id 防撞：`Date.now()+random`（同 `copyProject` 模式），避免同毫秒连按新增／复制产生同 id、跨装置合并时两笔折成一首
- 工程：新增 `store.todo.test.ts`（3 tests）— 全数 **96 tests passed**

### 🗓️ 20260927 — 设定页：预设标签编辑 + 甘特图入口改名

- **甘特图工具列「同步」→「设定」**：原按钮本就导航 `/settings`（含手动同步），改名「设定」并换齿轮图示，语意更准（避免「下载 GitHub」与「设定」并列时误以为「同步」是手动同步动作）
- **预设标签（quick-pick）改为可设定**：新增 `utils/tagPresets.ts`——`TagPresets`（`project` 专案／活动／流水帐共用、`ledger`、`memo`、`topic`）存 `localStorage['kanban_tag_presets']`，预设沿用原 `QUICK_TAGS`/`LEDGER_QUICK_CATEGORIES`/`MEMO_QUICK_TAGS`/`TOPIC_QUICK_TAGS` 常数（行为不变）；`getTagPresets()/setTagPresets()/resetTagPreset()/cleanTags()`（去空白＋去重，TDD 6）
- **五处表单改读设定**：`ProjectForm`、GanttPage（活动＋流水帐）、`LedgerPage`、`MemoPage`、`TopicsPage` 的快速标签改为读 `getTagPresets()` 对应类别（每次开启表单重新读，改完即生效）
- **设定页新增「🏷️ 预设标签」**：四组可编辑标签（pill＋✕ 移除、输入＋Enter 新增、↺ 还原预设），另加「⚙️ 可设定选项」参考（预设标签／自动退场天数／深浅主题／云端同步模式；说明甘特图色块依优先级自动调色）
- 工程：`tagPresets.test.ts`（6 tests）— 全数 **102 tests passed**

### 🗓️ 20261228 — 今日仪表板（登陆页 Today-First）

- **登陆页改造**：`/` 从甘特图换成「今日」仪表板（`TodayPage`），甘特图搬至 `/gantt`；各页「返回总览」连结同步改指 `/gantt`，甘特页工具列加「🏠 今日」返回入口
- **今日待办聚合**：新增 `utils/todayUtils.ts` `buildTodayBoard()` 纯函数——逾期红徽章→今天到期→流水帐（未勾）→今日专案/活动精简列，全部以注入日期计算（无时间炸弹）；无到期日的旧待办不进清单、只留「另有 N 笔」提示列连甘特页
- **待办到期日**：`Todo` 新增可选栏位 `due_date`／`completed_date`（零迁移、旧数据兼容）；`updateTodo` 标记完成时自动盖 `completed_date` 戳、取消完成时清除；甘特页待办表单加到期日（今天/明天/下周/清除快速按钮）＋侧栏日期徽章（逾期红/今天橘/MM-DD 灰）；新增待办预设今天到期
- **今日已完成**：右栏汇总今日勾选的流水帐、完成的待办（`completed_date` = today）、完成的专案（`actual_end_date` = today，未填时 fallback `updated_at` 本地日）；可收合、状态存 `kanban_today_done_open`
- **今日页快速新增**：inline 迷你表单（名称＋优先级，due_date 预设今天）；「＋活动」导流甘特页
- **同步零变更**：新栏位随现有 `todos.json` 走，`mergeById` LWW 跨装置合并无需改动；旧版客户端读写不受影响
- 工程：`todayUtils.test.ts`（16 tests）＋`store.todo.due.test.ts`（5 tests）— 全数 **123 tests passed**

### 🗓️ 20261228 — 今日仪表板修正＋看板页返回入口

- **看板页（/board）**：页首加「🏠 今日」返回按钮（导向 `/`）；顺手修复卡片点击导向不存在的 `/edit/:id`（白屏）——改导 `/project/:id` 专案详情页
- **今日专案清单排除父专案**：`buildTodayBoard` 的 `projectsToday` 不再列父专案（父是容器、日期范围汇合子专案，今日页聚焦实际执行的子专案；父子同列时只留子）；子专案全部退场时父专案变回可显示；+2 tests（todayUtils 共 18、全数 **125 tests passed**）

### 🗓️ 20261229 — 报告导出：依开始日期排序＋PowerPoint 简报

- **排序**：新增 `sortByStartDate()`（开始日期 → 结束日期 → sort_order），Word 文件表格行与 JSON 模板 `projects` 皆依开始日期输出——向上汇报时时序即叙事
- **PowerPoint 简报（.pptx）**：专案详细页汇出选单新增「📊 PowerPoint 简报」，`pptxUtils` 产出四段式报告：封面（专案名＋期间＋产生日期）→ 执行摘要（六张统计卡＋整体进度条）→ 已完成项目（✓竣工日、最新先——直接回答「做了哪些事」）→ 专案明细表（依开始日期排序、状态着色、深度缩排保留父子层级、多页自动分页）
- **依赖**：`pptxgenjs` 4.0.1（动态 import；repo 维持 `codeSplitting: false` 单档部署，实测主包 782KB / gzip 239KB）
- 工程：`pptxUtils.test.ts`（7 tests：模型排序/统计/分页＋真实产档验 PK magic）、`exportUtils.test.ts`（+5 tests 排序）— 全数 **137 tests passed**

### 🗓️ 20261229 — 移除专案「进度」栏位

- **动机**：使用者数月实务反馈——`progress` 属性鲜少填写、没有实质用途，移除以简化资料模型与表单
- **移除范围**：`Project.progress` 型别栏位；看板卡片与专案卡片的进度条；专案详细页进度 slider；专案表单进度栏位；Word 表格进度行与标头；PPT 简报的「平均进度」统计卡、整体进度条与明细表进度行（统计卡 6→5、明细表 6→5 栏）；模板汇入不再归零进度
- **零迁移**：旧资料（LocalStorage／云端 JSON）残留的 `progress` 栏位无害——spread 型 CRUD 原样带过、无人读取；新资料不再写入
- 工程：8 个测试档 fixture 同步移除栏位、断言更新（test 数不变 **137 passed**）

### 🗓️ 20261229 — 记帐备注快速候选（手动预设＋自动彙整）

- **需求**：新增记帐时备注栏输入效率——常用内容一键带入，提升黏着度
- **双来源**：① 手动预设（设定页「🏷️ 预设标签」新增「记帐备注」组，可编辑／还原，存本机 `kanban_tag_presets.ledgerNote`）② 系统自动彙整——`topNoteSuggestions()` 统计全部历史记录备注使用次数（同次数以最近使用优先），取前 8；`mergeNoteSuggestions()` 手动预设排前、自动补位、去重、上限 10
- **互动**：备注 input 下方琥珀色 pills，点击带入、再点一次取消；无候选时不渲染
- 工程：`ledgerUtils.test.ts`（+5）、`tagPresets.test.ts`（+1）— 全数 **143 tests passed**

### 🗓️ 20261229 — 复盘功能（/retro：期间执行审视）

- **动机**：对过去一段时间的计画／待办执行程度做审视与检讨并提出建议。App 内做 AI 检讨不实际（静态站无后端、key 无处安全放），采两层：App 内客观指标＋明文规则观察；深度检讨交 Hermes agent
- **`retroUtils.ts` 纯函数**：`buildRetroReport()`（range/today 注入）计算待办完成率／准时率（`completed_date` vs `due_date`）、专案活跃／完成／准时／延迟／平均延迟天数（`actual_end_date` vs `end_date`）、活动档期重叠、选题入库／交卷、流水帐勾选（下限估计）、记帐收支；`buildRetroMarkdown()` 组装汇出档（总览表＋分组明细＋观察＋JSON 资料附录＋固定复盘请求提示词）
- **退场资料合并**：复盘资料＝live＋`getArchived()` 去重合并——完成的专案 14 天后自动退场，只喂 live 会让上个月完成的专案永远消失（本功能关键点）
- **规则式自动观察**（明文规则、非 AI）：完成率≥80%→✅执行到位；完成率<50%且到期≥5→⚠️排程过多；准时率<50%且样本≥3→⚠️期限太紧；平均延迟≥3天→⚠️估算乐观；逾期未结>0→⚠️孤儿待办；某类无记录→ℹ️
- **交接路径**：(a) 汇出 .md 贴进 Hermes 聊天（档尾自带复盘请求提示词＋原始资料附录，agent 免再抓 GitHub）；(b) 直接在聊天指定期间，Hermes 以 gh api 抓 `kanban-data` 仓库七个 JSON 自算（仓库私有、本机 gh auth 可读，已验证）
- **UI**：`/retro` 页——期间预设按钮＋自定义区间、四张总览卡（完成率／准时率／专案延迟／期间净额）、自动观察清单、待办分组明细（✅准时／⏰延迟／🔴逾期未结／⬜尚未到期／✔无到期日完成）、专案计划vs实际表、其他类摘要、汇出按钮；TodayPage nav 加「📋 复盘」入口
- 工程：`retroUtils.test.ts`（24 tests：各类指标／观察规则／明细分组／汇出组装／空报告）— 全数 **167 tests passed**

### 🗓️ 20261229 — 界面风格切换：经典 ↔ 纸墨编辑风

- **动机**：用户选定「纸墨编辑风」美化方案，但心情会变——做成**可一键切换、可换回**的风格层，而非单向改版
- **架构（零组件改动）**：Tailwind v4 把每个 utility 编译成 CSS 变量（`var(--color-*)`／`var(--radius-*)`／`var(--shadow-*)`）→ `index.css` 加 `html[data-style="paper"]` token 重映射层：暖纸中性色阶（gray-50→#fbf8f2 纸底、gray-900→墨色）、blue 家族内移为墨蓝（#3d5a80，进行中仍是蓝系）、衬线字体（Noto Serif TC，仅 paper 模式注入 webfont、离线 fallback Songti TC）、方角化、阴影压平；classic（无属性）完全不受影响
- **与深浅主题正交**：paper+light＝日读纸、paper+dark＝夜读纸（暖深纸 #1c1913）；`utils/styleMode.ts`（localStorage['kanban_style'] + `kanban:style-change` 事件 + useStyle hook，镜像 theme.ts 模式）、index.html pre-paint 脚本防闪、右下角 StyleToggle 浮动钮（显示当前风格：纸/原）
- **状态色红线**：黄/橘/绿/紫语义与今日标记红在四组合恒定（回归测试锁定）；甘特图「优先级饱和度」色阶不动
- **Gantt SVG 调色盘**：`utils/ganttPalette.ts` 纯函数（style × theme 四组合）——GanttPage 17 处硬编码 `dk ?` 三元全部改指 `pal.*`；classic 值锁定为原硬编码 hex（回归测试保护 → classic 模式零视觉变化）；paper 值与 token 层对齐（进行中墨蓝 #3D5A80、夜读纸提亮 #5B7EA6）
- 工程：`ganttPalette.test.ts`（7 tests：classic 双主题锁定、paper 差异、状态语义红线、进行中蓝系内移、今日红恒定、四组合 hex 完整性）— 全数 **174 tests passed**

### 🗓️ 20270101 — 移除「优先级」属性

- **动机**：用户反馈——待办与项目的优先级属性实务上不太使用，移除以简化数据模型与界面
- **移除范围**：`Project.priority`／`Todo.priority` 字段与 `ProjectPriority` 类型、`PRIORITY_CONFIG`；甘特图工具栏优先级筛选下拉、**饱和度色阶**（色块改纯状态色、图例由三段饱和度简化为单色块）、待办侧栏优先级圆点与徽章、待办弹窗优先级下拉；今日页快速新增优先级按钮与清单徽章、每日页优先级徽章；看板卡片／项目卡片／项目详情页优先级徽章、项目表单优先级下拉；Word 导出优先级栏、PPT 明细表优先级栏（5→4 栏）；`store.filter()` 优先级参数；设定页调色说明文字
- **排序语义**：`todayUtils` 的 todosDueToday／projectsToday 由「高→低优先级」改依 `sort_order` 升序；相关测试改断言 sort_order
- **零迁移**：旧数据（LocalStorage／云端 JSON）残留的 `priority` 字段无害——spread 型 CRUD 原样带过、无人读取；新数据不再写入
- 测试：174 全绿（todayUtils 3 条排序测试改写为 sort_order 语义）

### 🗓️ 20270101 — 流水帐手动豁免「休」

- **动机**：流水帐事项有时做不了不是懒，而是客观条件不允许（例如上班才能做的事、但今天刚好休假）——勾选像虚增业绩、不勾像是非战之罪
- **机制**：`Routine` 新增 `excused_date`（与 `completed_date` 同构：盖今日戳、隔天自动失效）；今日页与甘特页弹窗每列流水帐旁加「休」钮——按下盖豁免戳并清除今日勾选戳（互斥、自动清另一个）；「今日豁免（N）」灰列区按「撤销」还原回待办
- **聚合**：`buildTodayBoard` 新增 `routinesExcused` 清单、`routinesTodo` 排除豁免项；今日页待办计数与甘特工具栏徽章 pending 均不计豁免（全部处理完毕含豁免→绿勾）
- **复盘**：`routines` 指标加 `excusedInRange` 计数；Markdown 导出标注「豁免＝客观条件不允许执行、不视为失误」——复盘只看可控行为
- 测试：+12（isExcusedToday、聚合三分支、store 互斥五断言、retro 豁免计数）— 全数 **186 tests passed**

### 🗓️ 20270101 — 子专案模板（详情页「＋新增子专案」菜单）

- **动机**：父专案底下常需重复建立同类子专案（如采购案的固定流程）——模板一键带入名称/说明/工期/状态/标签
- **模板内容**：名称/说明/**工期（天、含首日）**/状态/标签；纯本机 localStorage（`kanban_subproject_templates`，同预设标签、**不上云端**）
- **建立途径**：① 手动新建模板 ② **从现有子专案一键建立**（自动抽取工期＝含首日天数）③ 管理弹窗内编辑/删除
- **使用**：详情页子专案区常驻（无子专案也显示），「＋新增子专案 ▾」菜单→点模板→表单预填（父专案**锁定**本专案）；日期以**今日重锚定**（start=今日、end=start+工期−1，与 JSON 模板汇入语义一致），可再调整后建立
- **ProjectForm 扩展**：`initial`（预填）＋`lockedParent`（父专案锁定，突破下拉只列根专案的限制、支持任意深度）；空白子专案默认今日～+7 天
- 测试：+11（含首日工期、今日重锚定、异常值夹取、CRUD、损坏 JSON 防护）— 全数 **197 tests passed**

---

## 🗺️ Roadmap

- [x] 排序功能（排序按钮 UI）
- [x] GitHub 同步状态 migration 修正
- [x] 深色/浅色主题切换
- [x] 活动日期范围 + 自动合并
- [x] 甘特图拖曳移动/缩放色块
- [x] 流水帐（日常例行事）三维度触发 + 每日勾选
- [x] 专案模板汇出/汇入（日期重锚定，年度固定专案重用）
- [x] 优先级筛选同步过滤待办
- [x] 自动退场 + 档案库页（/archive：还原／永久删除）
- [x] 记帐（/ledger：收支＋月度统计＋GitHub 同步）
- [x] 备忘录（/memo：便条＋搜寻＋标签＋📌 置顶＋GitHub 同步）
- [x] 选题库（/topics：每日一文 FIFO 轮流＋领题/交卷＋GitHub 同步）
- [x] 待办事项的日期关联（20261228：`due_date`＋到期日徽章＋今日仪表板聚合）
- [ ] 专案子任务管理
- [ ] 更多视觉自订选项

---

## 📄 License

MIT

---

*最后更新：20270101*
