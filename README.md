> 📖 語言：[English](README.en.md) · [简体中文](README.zh-CN.md) · **繁體中文**

# 個人專案管理看板 (Kanban Project Board)

一個開源的個人專案管理工具，結合 **甘特圖（Gantt Chart）**、**看板（Kanban Board）**、**日曆視圖** 與 **待辦管理**，助力個人專案規劃與追蹤。

| 項目 | 說明 |
|------|------|
| 🌐 **部署站點** | [posenchen.github.io/kanban](https://posenchen.github.io/kanban/) |
| 📅 **專案啟動** | 2026-08-22 |
| 🔄 **最新版本** | 2027-01-01 |
| 📦 **技術架構** | React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4 |
| 🧪 **單元測試** | Vitest（197 tests passed：退場判定、拖曳落位、記帳統計、備忘篩選、流水帳觸發比對、模板匯出/匯入、選題輪流、新增待辦置頂、**預設標籤設定/同步空覆蓋防護/409衝突/跨裝置合併**、**今日儀表板聚合/待辦蓋戳**、**報告匯出排序/PPT 簡報**、**備註快速候選**、**覆盤指標/規則觀察**、**風格切換/Gantt 調色盤**、**流水帳豁免互斥**、**子專案模板**、store 流程） |
| 🐙 **原始碼** | [PosenChen/kanban](https://github.com/PosenChen/kanban) |
| 📦 **資料備份倉庫** | [PosenChen/kanban-data](https://github.com/PosenChen/kanban-data)（`data/projects.json` / `milestones.json` / `todos.json` / `routines.json` / `ledger.json` / `memos.json` / `topics.json`） |

---

## 🚀 功能總覽

| 功能 | 說明 |
|------|------|
| **今日儀表板（登陸頁）** | `/` 一開站即「今日」：左欄今日待辦（**逾期紅徽章→今天到期→流水帳→今日專案/活動**＋快速新增待辦預設今天到期），右欄今日已完成（待辦/流水帳/專案，可收合、狀態持久化）；聚合邏輯走 `todayUtils.buildTodayBoard` 純函式（21 tests，父專案不進清單），甘特圖搬至 `/gantt` |
| **甘特圖視圖** | 凍結式側欄 + 可滾動 SVG 時間軸（左右逐列鎖定對齊）、父/子專案分層展開、里程碑菱形◆、今日醒目標示、活動列隨機穩定色 |
| **甘特圖拖曳編輯** | 直接拖曳色塊/活動條移動日期、左右邊緣手柄縮放長短；幽靈預覽（ghost preview）、逐日吸附（day-snap）、點擊/拖曳安全區分 |
| **看板視圖** | 四欄式（準備中 / 等待中 / 進行中 / 已完成），專案卡片含剩餘天數 |
| **日曆視圖** | 按日期檢視當天專案與活動；手機單欄堆疊、桌面（≥768px）三欄並排（待辦 / 專案 / 活動） |
| **專案詳細頁** | 子專案管理（依開始日期排序；「＋新增子專案」選單：空白／模板一鍵建立／模板管理）、實際進度標記；**匯出選單**：JSON 專案模板（含子樹）/ Word 文件（.doc）/ **PowerPoint 簡報（.pptx）**——封面＋執行摘要統計卡＋已完成項目＋明細表，全部依開始日期排序，向長官報告直接用 |
| **流水帳（日常例行事）** | 總覽頁 📒 流水帳彈窗：依**星期 / 月內日 / 標籤**三維度觸發（同維度 OR、跨維度 OR、全空不出現），每日勾選打勾（隔天自動失效）＋**手動豁免「休」**（客觀條件不允許執行：蓋 `excused_date` 戳、與勾選互斥、「今日豁免」區可撤銷），CRUD + GitHub 同步（`routines.json`） |
| **專案模板匯入** | 匯出含子樹的模板 JSON（`anchor_start` 記 workflow 起點）；匯入自動偵測模板 → 發新 ID、父連重掛、日期**重錨定至今日**、狀態重置準備中，附加不覆蓋（每年固定專案一鍵重用） |
| **活動管理** | 可新增/編輯/刪除活動，支援**跨天日期範圍**（同名且日期相鄰自動合併）、標籤篩選、甘特圖色塊顯示 |
| **待辦事項** | 名稱/說明/**到期日**，CRUD 操作，完成狀態標記（**自動蓋 `completed_date` 完成戳**），▲▼ 排序＋拖曳；甘特側欄日期徽章（逾期紅/今天橘/日期灰）；今日儀表板聚合逾期/今天到期/今日完成 |
| **自動退場（檔案庫）** | 完成逾期的專案群組／活動／待辦自動退場（預設 14 天，設定頁可調 `kanban_archive_days`），總覽全數過濾；`/archive` 頁按月分組，一鍵還原（專案自動補還祖先鏈）或確認後永久刪除，**絕不自動刪除資料** |
| **搜尋與篩選** | 全文搜尋 + 狀態/標籤多條件篩選，空結果顯示篩選提示 |
| **標籤快速選取** | 專案/活動表單移除預填標籤，改由「工作 / 採購 / 上課…」快速選取按鈕選標籤 |
| **專案複製** | 一鍵深層複製專案與所有子孫，名稱自動加 `Q` 後綴 |
| **排序功能** | 父專案、子專案、待辦事項皆可 ▲▼ 重排；凍結側欄與待辦清單首尾智能隱藏箭頭 |
| **拖曳排序** | 側欄專案（限同群組）與待辦清單直接拖曳落位，藍色插入線指示、幽靈半透明；▲▼ 保留為觸控/無障礙備用 |
| **記帳（收支）** | `/ledger` 隨手記收入／支出（日期／金額／類別／備註），月度收入・支出・淨額卡＋支出分類佔比條，快速類別選取，**備註快速候選**（手動預設＋系統依歷史使用頻率自動彙整，一鍵帶入／再點取消），CRUD + 確認刪除 + GitHub 同步（`ledger.json`） |
| **備忘錄** | `/memo` 隨記便條（標題／內文／標籤），關鍵字搜尋＋標籤篩選＋📌 置頂，原生 `<details>` 折頁，CRUD + GitHub 同步（`memos.json`） |
| **選題庫（每日一文）** | `/topics` 主題池 FIFO 輪流：「今日題」大卡自動舉題（未交卷明日黏住同題），✍️ 領題 → ✅ 交卷、▲▼ 調序、本月交卷統計、CRUD + GitHub 同步（`topics.json`） |
| **覆盤（/retro）** | 選定期間（最近7天/30天/本月/上月/自訂）審視執行程度——待辦完成率／準時率、專案計劃vs實際延遲天數、活動／選題／流水帳（勾選＋豁免）／記帳摘要，附**規則式自動觀察**（明文規則、非 AI）；資料合併 live＋退場（上個月完成的專案不會消失）；一鍵匯出 Markdown 覆盤檔案（總覽＋明細＋觀察＋資料附錄＋覆盤請求提示詞）貼給 Hermes agent 做深度檢討與建議 |
| **展開狀態持久化** | 甘特圖父子專案展開/收合狀態存入 `localStorage`，跨頁與重載保持 |
| **深色模式** | Tailwind v4 class-based 暗色主題，light/dark/system 三檔切換，浮動切換鈕，pre-paint 防閃白 |
| **介面風格切換** | 右下角浮動切換鈕一鍵換膚：**經典**（預設，零變更）↔ **紙墨編輯風**（暖紙底＋襯線明體＋墨藍強調＋方角細線＋壓平陰影）；與深淺主題正交（paper+light＝日讀紙、paper+dark＝夜讀紙），存本機 `kanban_style`、pre-paint 防閃；Gantt SVG 色走 `ganttPalette` 純函式四組合，classic 值回歸測試鎖定 |
| **預設標籤（快速選取）** | 設定頁 🏷️ 可編輯各表單快速點選的候選：專案／活動（甘特圖）、記帳類別、**記帳備註**、備忘、選題各一組；增刪即生效、可一鍵還原預設，存本機 `kanban_tag_presets`、不上雲端 |
| **數據同步** | LocalStorage 本地儲存 + GitHub API 雲端備份；**自動上傳**（3 秒去抖）＋**自動下載合併**（開站／切回視窗節流 30s）＋手動下載/上傳 |
| **同步防護（防誤覆蓋）** | 本地空＋雲端非空 → **自動跳過上傳**（絕不把雲端清空）；sha 衝突偵測（其他裝置先改 → 409 中止並提示先下載合併）；手動上傳前確認框顯示**本地/雲端六檔筆數比對**；上傳失敗如實報錯；`kanban-data` 倉庫 Actions **每日快照** `backups/YYYYMMDD/` 保留 90 天 |
| **資料備份/還原** | JSON 匯出/匯入，完整備份專案、活動與待辦 |

---

## 🏗️ 技術架構

- **前端框架**: React 19.2 + TypeScript 7.0
- **構建工具**: Vite 8.2（`codeSplitting: false` 相容 GitHub Pages 靜態部署）
- **路由**: React Router v7.18 (HashRouter)
- **樣式**: Tailwind CSS v4.3 (`@tailwindcss/vite`) + 自繪 SVG 甘特圖（不依賴 frappe-gantt 渲染元件）
- **狀態管理**: React hooks (`useProjects`) + `kanban:data-change` CustomEvent 驅動重繪
- **數據持久化**: LocalStorage + GitHub Content API (PosenChen/kanban-data)
- **單元測試**: Vitest（25 test files / 197 tests：退場判定、拖曳落位重排、流水帳觸發、記帳統計、備忘篩選、選題輪流、新增待辦置頂、預設標籤、同步防護/跨裝置合併、模板匯出/匯入、**今日儀表板聚合/待辦蓋戳**、**報告匯出排序/PPT 簡報**、**備註快速候選**、**覆盤指標/規則觀察**、**風格切換/Gantt 調色盤**、**流水帳豁免互斥**、**子專案模板**、store 整合流程）
- **部署**: GitHub Pages (GitHub Actions CI/CD: build → upload-pages-artifact → deploy-pages)

---

## 📁 專案結構

```
kanban/
├── index.html                # 入口（含 pre-paint 主題腳本，防暗色模式閃白）
├── package.json
├── vite.config.ts            # codeSplitting: false + @ src alias + 相對 base path（任意子路徑部署）
├── tsconfig.json
├── requirements.md           # 需求規格書 + Roadmap
├── .github/workflows/deploy.yml  # GitHub Actions CI/CD（Node 20 + npm ci → build → Pages）
└── src/
    ├── App.tsx               # 主應用路由（/ 今日儀表板 /gantt /board /project/:id /daily/:date? /ledger /memo /topics /archive /settings）+ 全域 ThemeToggle / StyleToggle
    ├── main.tsx
    ├── types/
    │   └── project.ts        # 資料型別 (Project, Milestone, Todo, Routine, LedgerEntry, Memo, Topic, ProjectTemplate) + 狀態設定
    ├── data/
    │   ├── localStorageStore.ts  # Unified store：LocalStorage + GitHub API 同步（mergeById 合併/自動推送安全門）+ migration + 模板匯入 + 自動退場
    │   ├── sampleData.ts         # 示範資料（僅首次載入 seed；初始化期不自動推送上雲）
    │   ├── store.archive.test.ts # store 退場流程整合測試（1 test）
    │   ├── store.reorder.test.ts # store 拖曳落位測試（6 tests）
    │   ├── store.ledger.test.ts  # store 記帳 CRUD 測試（2 tests）
    │   ├── store.memo.test.ts    # store 備忘 CRUD 測試（2 tests）
    │   ├── store.todo.test.ts    # store 新增待辦置頂測試（3 tests）
    │   ├── store.todo.due.test.ts # store 待辦蓋戳/到期日測試（5 tests）
    │   ├── store.routine.test.ts # store 流水帳豁免/勾選互斥測試（7 tests）
    │   ├── store.topic.test.ts   # store 選題 CRUD/輪流測試（4 tests）
    │   ├── store.syncguard.test.ts # store 同步防護：空覆蓋跳過/上傳/409（4 tests）
    │   └── store.crossdevice.test.ts # store 跨裝置合併（雙裝置 mock，相對日期，3 tests）
    ├── hooks/
    │   ├── useProjects.ts      # React hook wrapper（暴露 store CRUD/排序方法）
    │   └── useDragReorder.ts   # 列表拖曳共用狀態機（插入線/幽靈/落位）
    ├── utils/
    │   ├── dateUtils.ts        # 日期工具函數
    │   ├── theme.ts            # 主題管理（localStorage['kanban_theme'] + useTheme hook）
    │   ├── styleMode.ts        # 介面風格管理（classic/paper：localStorage['kanban_style'] + data-style 屬性 + useStyle hook）
    │   ├── ganttPalette.ts    # Gantt SVG 調色盤純函式（style × theme 四組合；classic 值鎖定回歸）
    │   ├── ganttPalette.test.ts # Gantt 調色盤單元測試（7 tests）
    │   ├── routineUtils.ts     # 流水帳觸發比對（三維度 OR）
    │   ├── routineUtils.test.ts    # 流水帳單元測試（11 tests）
    │   ├── archiveUtils.ts        # 退場判定純函式（個別物件 / 父＋子孫群組，門檻日數）
    │   ├── archiveUtils.test.ts    # 退場判定單元測試（16 tests）
    │   ├── reorderUtils.ts      # 拖曳落位純函式（reorderToSlot/nextIdAfter）
    │   ├── reorderUtils.test.ts    # 落位單元測試（8 tests）
    │   ├── ledgerUtils.ts       # 記帳月比對／round2／分類統計
    │   ├── ledgerUtils.test.ts     # 記帳單元測試（5 tests）
    │   ├── memoUtils.ts         # 備忘篩選純函式（關鍵字/標籤/置頂排序）
    │   ├── memoUtils.test.ts       # 備忘單元測試（5 tests）
    │   ├── topicUtils.ts          # 選題輪流純函式（todayTopic/領題/交卷/調序/重排）
    │   ├── topicUtils.test.ts       # 選題單元測試（7 tests）
    │   ├── todayUtils.ts          # 今日儀表板聚合純函式（buildTodayBoard：待辦/流水帳/豁免/專案/活動十清單）
    │   ├── todayUtils.test.ts      # 今日聚合單元測試（21 tests）
    │   ├── exportUtils.ts      # 專案模板組裝/匯出 + 日期重錨定 + Word HTML builder + 開始日期排序
    │   ├── pptxUtils.ts        # PowerPoint 報告簡報：buildReportModel（純函式）+ renderReportPptx（pptxgenjs 動態匯入）
    │   ├── retroUtils.ts        # 覆盤計算：buildRetroReport（期間指標＋規則觀察）+ buildRetroMarkdown（匯出檔組裝）
    │   ├── retroUtils.test.ts   # 覆盤單元測試（24 tests）
    │   ├── exportUtils.test.ts     # 模板單元測試（5 tests）
    │   ├── syncGuardUtils.ts   # 同步防護純函式（空覆蓋跳過/計畫/mergeById 合併/差異偵測/筆數摘要）
    │   ├── syncGuardUtils.test.ts  # 同步防護單元測試（7 tests）
    │   ├── syncMerge.test.ts   # 跨裝置 mergeById 合併單測（9 tests）
    │   ├── tagPresets.ts       # 預設標籤（快速選取）設定：get/set/reset/clean，存 kanban_tag_presets
    │   ├── tagPresets.test.ts  # 預設標籤單元測試（6 tests）
    │   ├── subProjectTemplates.ts # 子專案模板（含首日工期／今日重錨定／CRUD，存 kanban_subproject_templates）
    │   └── subProjectTemplates.test.ts # 子專案模板單元測試（11 tests）
    ├── components/
    │   ├── FilterBar.tsx       # 搜尋/篩選列
    │   ├── ProjectCard.tsx     # 看板卡片
    │   ├── ProjectForm.tsx     # 專案表單
    │   ├── ThemeToggle.tsx     # 深/淺主題浮動切換鈕
    │   ├── StyleToggle.tsx    # 經典/紙墨風格浮動切換鈕
    │   └── SubProjectTemplateManager.tsx # 子專案模板管理彈窗（列表／編輯／由子專案建立）
    ├── layouts/
    │   └── MainLayout.tsx      # 導航列
    └── pages/
        ├── TodayPage.tsx       # 今日儀表板頁（/ 登陸：今日待辦＋今日已完成＋快速新增）
        ├── GanttPage.tsx       # 甘特圖總覽頁（/gantt：凍結側欄/SVG 渲染/拖曳編輯/拖曳排序/活動與待辦 CRUD）
        ├── KanbanBoard.tsx     # 看板頁面（四欄）
        ├── DailyPage.tsx       # 日曆詳細頁（響應式三欄）
        ├── ProjectDetailPage.tsx  # 專案詳細頁（含返回父專案）
        ├── LedgerPage.tsx      # 記帳頁（/ledger：收支＋月度統計）
        ├── MemoPage.tsx        # 備忘錄頁（/memo：便條＋搜尋＋標籤＋📌 置頂）
        ├── TopicsPage.tsx      # 選題庫頁（/topics：今日題大卡＋輪流池＋交卷統計）
        ├── ArchivePage.tsx     # 檔案庫頁（/archive：按月分組、還原／永久刪除）
        ├── RetroPage.tsx       # 覆盤頁（/retro：期間選擇＋指標卡＋觀察＋明細＋匯出）
        └── SettingsPage.tsx    # 設定與同步（含退場門檻日數、雲端/本地模式）
```

> 構建輸出 `dist/` 不入庫：CI 每次 build 重新產生（`.gitignore` 排除），GitHub Pages 由 Actions 直接部署，本地 `npm run build` 即可預覽。

---

## 🔧 開發指南

```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev

# 類型檢查與構建（tsc + vite build）
npm run build

# 單元測試（vitest）
npm run test

# 預覽構建結果
npm run preview
```

部署流程：push 至 `main` → GitHub Actions 自動 build → 部署至 GitHub Pages。

---

## 🚀 給他人部署：自建同款站點

 Fork 本倉庫後依以下四步即可擁有自己的看板（以 GitHub 帳號 `YOURNAME` 為例）。

### 1️⃣ Fork 並啟用 GitHub Pages
1. 在倉庫頁面右上點 **Fork**，分叉到自己的帳號。
2. 進入 Fork 倉庫 **Settings → Pages**，**Build and deployment / Source** 選 **GitHub Actions**。
3. **Settings → Actions → General / Workflow permissions** 確認勾選 *Read and write permissions*（deploy-pages 需要）。

### 2️⃣ 推觸 CI 自動部署
推一次 `main`（任意 commit，或 Actions 頁 **Run workflow** 手動觸發）即自動完成 `npm ci → tsc + vite build → deploy-pages`。站點地址為 `https://YOURNAME.github.io/<倉庫名>/`——本專案使用 HashRouter + 相對 base path（`base: './'`），**任意倉庫名／子路徑都免改設定**。

### 3️⃣（推薦）建自己的資料備份倉庫
> ⚠️ 雲端同步目標目前於 `src/data/localStorageStore.ts` 內**硬編碼**為 `PosenChen/kanban-data`（共兩處 `api.github.com/repos/...`）。不改的話本地上傳會 403（無寫入權限），但**純 LocalStorage 模式不受影響**，可直接跳至步驟 4。

1. 新建倉庫 `YOURNAME/kanban-data`（公開／私有皆可，私有需同帳號 Token）。
2. 在該倉庫預先建好七個空資料檔：`data/projects.json`、`data/milestones.json`、`data/todos.json`、`data/routines.json`、`data/ledger.json`、`data/memos.json`、`data/topics.json`（內容各為 `[]`）。
3. 把 `src/data/localStorageStore.ts` 中兩處 `PosenChen/kanban-data` 改為 `YOURNAME/kanban-data`，commit 推上 `main`。
4. （選用）把 [PosenChen/kanban-data](https://github.com/PosenChen/kanban-data) 的 `.github/workflows/daily-backup.yml` 複製到你的資料倉庫，享每日快照保留 90 天；不用則刪，不影響主站。

### 4️⃣ 啟用雲端同步（或使用純本地模式）
1. 到 GitHub **Settings → Developer settings → Personal access tokens** 產生 Token：classic 勾 `repo` 範疇；或 fine-grained PAT 只授權 `kanban-data` 倉庫 **Contents: Read and write**。
2. 開站 → **設定頁** 貼上 Token 並儲存 → 即可手動下載／上傳；切至雲端模式後，修改經 3 秒去抖自動上傳。
3. **不用雲端也能用**：預設純 LocalStorage 模式，資料即時存瀏覽器；定期用設定頁 **匯出 JSON** 備份、**匯入 JSON** 還原。

### ❓ 常見問題
| 狀況 | 原因與解法 |
|------|-----------|
| CI build 失敗 | Actions 釘選 Node 20；本機請用 Node 20+ |
| 雲端上傳 403 | Token 無 `kanban-data` 寫入權限，或忘記改步驟 3️⃣ 的硬編碼倉庫名 |
| 雲端上傳 409 | 其他裝置先改過雲端——先到設定頁「下載」合併再上傳 |
| Pages 404 | Source 未選 GitHub Actions，或 deploy job 尚未完成 |

---

## 🔄 數據同步

- **LocalStorage**: 預設使用瀏覽器本地儲存（keys: `kanban_projects` / `kanban_milestones` / `kanban_todos` / `kanban_routines` / `kanban_ledger` / `kanban_memos` / `kanban_topics`），所有修改即時生效
- **GitHub API**: 在設定頁填入 Personal Access Token 後可啟用雲端同步
  - 手動下載：從 `PosenChen/kanban-data` 拉取最新資料（`kanban_storage_source = "github"` 時啟用）
  - 自動上傳：修改後 3 秒去抖自動同步至 GitHub
  - 自動下載合併：開站／切回視窗／visibilitychange 自動拉取（節流 30s），七類資料依 `mergeById()` 合併——同 ID 以 `updated_at` 新者勝出（tie 留本地），故其他裝置的待辦勾選／流水帳打勾／專案狀態能跨裝置刷新
  - 七個資料檔：`data/projects.json`、`data/milestones.json`、`data/todos.json`、`data/routines.json`、`data/ledger.json`、`data/memos.json`、`data/topics.json`
- **載入時自動遷移**: 舊格式 `date` 自動轉為 `start_date`/`end_date`；缺失或重複的 `sort_order` 自動重排為連續值
- **自動退場**: 載入時執行 `autoArchive()` —— 已完成且逾期 ≥ `kanban_archive_days`（預設 14 天）的物件打上 `archived_at` 標記退場至檔案庫；專案採**群組規則**（父與全部子孫都完成、以最晚結束日計），只標記、絕不刪除

---

## 📝 數據類型

### Project（專案）
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | string | 唯一識別碼 |
| name | string | 專案名稱 |
| description | string | 專案描述 |
| parent_id | string \| null | 父專案 ID（支援子專案分層） |
| sort_order | number | 排序權重（0 = 頂部，數值越大越往後） |
| start_date | string | 開始日期 (YYYY-MM-DD) |
| end_date | string | 結束日期 (YYYY-MM-DD，含末日) |
| actual_start_date? / actual_end_date? | string | 實際開工/完工日期 |
| status | ProjectStatus | 狀態：準備中/等待中/進行中/已完成 |
| tags | string[] | 標籤陣列 |
| archived_at? | string | 退場日（YYYY-MM-DD）；undefined = 仍在總覽 |
| created_at / updated_at | string | ISO-8601 時間戳 |

### Milestone（活動）
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | string | 唯一識別碼 |
| name | string | 活動名稱 |
| start_date | string | 開始日期 (YYYY-MM-DD) |
| end_date | string | 結束日期（預設 = start_date，單日活動） |
| tags | string[] | 標籤陣列 |
| description? | string | 活動說明 |
| archived_at? | string | 退場日（YYYY-MM-DD）；undefined = 仍在總覽 |
| created_at / updated_at | string | ISO-8601 時間戳 |

### Todo（待辦）
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | string | 唯一識別碼 |
| name | string | 待辦名稱 |
| sort_order | number | 排序權重（0 = 頂部） |
| description? | string | 待辦說明 |
| completed | boolean | 完成狀態 |
| archived_at? | string | 退場日（YYYY-MM-DD）；undefined = 仍在總覽 |
| created_at / updated_at | string | ISO-8601 時間戳 |

### Routine（流水帳／日常例行事）
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | string | 唯一識別碼 |
| name | string | 事項名稱 |
| weekdays | number[] | 觸發星期（0=日 … 6=六），同維度內 OR |
| monthDays | number[] | 觸發月內日（1..31），同維度內 OR |
| tags | string[] | 今日活動含任一標籤即觸發 |
| sort_order | number | 排序權重（0 = 頂部） |
| completed_date? | string | 最後勾選日（YYYY-MM-DD），隔天自動失效 |
| excused_date? | string | 最後豁免日（YYYY-MM-DD，客觀條件不允許執行）；隔天自動失效；與 completed_date 互斥 |
| created_at / updated_at | string | ISO-8601 時間戳 |

> 觸發語意：同一維度內 OR、跨維度 OR、全空條件 = 永不出現。

### LedgerEntry（記帳／收支）
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | string | 唯一識別碼 |
| date | string | 日期 (YYYY-MM-DD) |
| kind | LedgerKind | `income` 收入／`expense` 支出 |
| amount | number | 金額 > 0，單位 TWD |
| category | string | 類別（餐飲/交通/工資…，快速選取按鈕） |
| note? | string | 備註 |
| created_at / updated_at | string | ISO-8601 時間戳 |

### Memo（備忘錄／便條）
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | string | 唯一識別碼 |
| title | string | 簡短標題（沒填時由內文截斷補） |
| content | string | 內文（可空）；title/content 至少一非空 |
| tags | string[] | 標籤陣列（待跟進/靈感/電話…快速選取） |
| date | string | 記錄日 (YYYY-MM-DD，預設今日) |
| pinned? | boolean | 📌 置頂 |
| created_at / updated_at | string | ISO-8601 時間戳 |

### Topic（選題庫／每日一文）
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | string | 唯一識別碼 |
| title | string | 主題標題（必填） |
| outline? | string | 大綱／靈感（正文外链不入库） |
| tags | string[] | 標籤（散文/技術/隨筆…快速選取） |
| status | TopicStatus | `pool` 儲備／`writing` 撰寫中／`done` 已交卷 |
| sort_order | number | 池內輪流順序（0 = 隊首先寫） |
| added_date | string | 入庫日 (YYYY-MM-DD) |
| done_date? | string | 交卷日；undefined = 未交卷 |
| created_at / updated_at | string | ISO-8601 時間戳 |

> 輪流語意：今日題 = writing 黏住順延；無 writing 則舉 sort_order 最小之 pool；池空提示儲備。

### ProjectTemplate（專案模板）
| 欄位 | 類型 | 說明 |
|------|------|------|
| kind | `'kanban-project-template'` | 模板識別標記（匯入時自動偵測） |
| version | number | 模板格式版本（目前 1） |
| exported_at | string | 匯出時間戳 |
| anchor_start | string | 子樹最早開始日期（匯入時日期依此重錨定） |
| projects | Project[] | 深度優先排序的子樹（父在子前） |

---

## 📜 更新歷史

### 🗓️ 2026-08-22 — 專案啟動
- TypeScript、Vite、Tailwind CSS 專案初始化
- GitHub Actions CI/CD 自動化部署（`.nojekyll` + 相對 base path）
- 改用 HashRouter 兼容 GitHub Pages 靜態部署

### 🗓️ 2026-08-22 ~ 08-24 — 核心功能建設
- 甘特圖可滾動時間軸、日/月標籤、根專案列
- 看板視圖（四欄）+ 今日醒目標示
- GitHub API 資料持久化（移除 Firebase 方案）
- 設定頁工具列整合

### 🗓️ 2026-08-25 — 功能大爆發
- 里程碑獨立為一類物件 → 更名為「活動」，統一橫列顯示 + CRUD 彈窗
- 活動標籤/說明欄位 + 標籤篩選器
- 待辦物件問世：CRUD + GitHub 同步 + 備份
- 專案與活動深層複製（`Q` 後綴）
- 待辦/專案排序按鈕第一版

### 🗓️ 2026-08-26 — 排序功能與同步修正
- 排序功能完成：父專案/子專案/待辦 ▲▼ 重排（含 6 個 bug 修正，最終改為「重排 + 重指派連續 sort_order」演算法）
- `sort_order` 欄位加入 Project 與 Todo 類型
- `loadFromGitHub()` 不再強制覆寫狀態；migration 同時修復缺失與重複的 `sort_order`

### 🗓️ 2026-08-27 — 佈局與主題
- 活動升級為**日期範圍**（`start_date`/`end_date`）：多日活動色塊 + 載入時同名相鄰自動合併
- 甘特圖今日醒目標示（紅線 + 紅色日期數字）
- **深色模式**：Tailwind v4 class-based 暗色 + 浮動切換鈕 + `utils/theme.ts` + pre-paint 防閃白
- DailyPage 響應式三欄佈局（手機堆疊 / 桌面並排）+ 返回總覽按鈕

### 🗓️ 2026-08-28 — 甘特圖渲染定案
- 凍結側欄與 SVG 逐列鎖定（lockstep）：父專案展開時不重複推送，修復左右錯位與 React key 重複
- 展開/收合狀態持久化至 `localStorage['kanban_expanded']`
- 色塊寬度含末日（8/24~8/31 佔 8 欄）；等待中狀態改橘 `#F97316` 避免與進行中藍撞色
- 窄色塊（≤36px）顯示名稱前 2 字；單日色塊固定 1 欄
- **里程碑菱形（方案 A）**：父專案收合時，一日長子專案以 8px 菱形◆顯示於父列，點擊展開

### 🗓️ 2026-08-29 — 優先級色彩系統
- 甘特圖色塊**飽和度色階**：高/中/低 → 100/72/45，開關預設開啟（`kanban_color_by_priority`），圖例與色塊即時同步
- 淺色模式自動夾取（clamp）去飽和色塊亮度，保證白色名稱文字對比可讀
- 重構：飽和度開關 storage key 去重、JSX 結構修正

### 🗓️ 2026-08-30 — 甘特圖互動編輯
- **拖曳色塊/活動條直接移動日期**、左右邊緣手柄**縮放長短**：幽靈預覽、逐日吸附、點擊與拖曳安全區分（click-safe）
- 「＋新增」改為直接開啟專案表單彈窗（不再先建立佔位專案）；新增子專案後自動展開父專案

### 🗓️ 2026-08-31 — 流水帳、專案模板與單元測試
- **流水帳（Routine）**：`Routine` 型別 + 三維度 OR 觸發比對（星期/月內日/標籤）、總覽頁 📒 彈窗（今日清單 + 勾選 + 編輯）、store CRUD + `routines.json` GitHub 同步
- **專案模板匯出/匯入**：子樹深度優先收集、`anchor_start` 錨定、匯入發新 ID + 父連重掛 + 日期重錨定今日 + 狀態重置；匯入自動偵測模板 JSON（附加不覆蓋）
- **專案詳細頁匯出選單**：JSON 專案模板（含子專案）/ Word 文件（.doc）
- **篩選增強**：優先級篩選同步過濾待辦清單、空結果顯示篩選提示、排序箭頭改依可見清單
- **標籤快速選取**：表單移除「活動」預填，改工作/採購/上課…快速按鈕
- **工程化**：引入 Vitest 單元測試（`routineUtils` 9 + `exportUtils` 5 = 14 tests passed）

### 🗓️ 2026-09-01 — 流水帳與表單收尾、退場機制上線
- **編輯保留排序**：編輯專案不再跳回甘特圖頂端（`sort_order` 保留）
- 工具列語意圖示：📁 專案／🚩 活動取代通用 ＋；流水帳📒按鈕顯示完成狀態（有未勾選→右上角紅色圓形數字徽章（靜態），全完成→翡翠勾）
- 篩選下拉移除冗余 ▾（原生 select 已有箭頭）
- **自動退場（archive）核心**：`archived_at` 標記加入 Project/Todo/Milestone 三型別；`utils/archiveUtils.ts` 純函式判定（個別物件＋父含子孫群組規則，門檻 `kanban_archive_days` 預設 14 天，TDD 16 tests）；store 載入時 `autoArchive()` 一併退場，所有總覽 getter 過濾已退場項目（raw 保留 `getAllRaw`/`getArchived`）

### 🗓️ 2026-09-02 — 檔案庫頁
- **`/archive` 檔案庫頁**：已退場專案／活動／待辦按月分組列表
- 一鍵**還原**：專案自動補還祖先鏈（`unarchiveAncestry`），避免還原子專案後在甘特圖失去掛靠
- **永久刪除**需確認對話框；退場只標記、絕不自動刪資料
- 甘特圖工具列 🗂️ 檔案庫入口；設定頁退場門檻日數（天）可調
- 工程化：`store.archive.test.ts` 退場流程整合測試 — 全數 **31 tests passed**

### 🗓️ 2026-09-02 — 拖曳排序
- **專案／待辦拖曳落位**：凍結側欄與待辦清單項目直接拖曳調整順序，拖經合法目標顯示藍 2px 插入線（上半部=插其前、下半部=插其後），拖曳中來源列半透明
- 實作：`utils/reorderUtils.ts` 純函式（`reorderToSlot`/`nextIdAfter`）＋ `hooks/useDragReorder.ts` 共用狀態機；store 新增 `moveProjectToSlot`/`moveTodoToSlot`（同群組 siblings 重排＋連續 sort_order＋GitHub 同步沿用）
- 邊界守則：**跨群組不受理**（子專案不能拖成根／換父，無指示線）；篩選態下落點依可見清單折算；HTML5 DnD 不支援觸控 → ▲▼ 按鈕保留

### 🗓️ 2026-09-02 — 記帳（收支）
- **`/ledger` 記帳頁**：隨手記一筆收入／支出（日期／金額／類別／備註），快速類別按鈕（餐飲／交通／工資…），點擊列編輯、✕ 確認刪除
- **月度統計**：收入／支出／淨額三卡＋支出分類佔比條；月份 ‹／›／本月切換
- 工程：`LedgerEntry` 型別；`utils/ledgerUtils.ts` 純函式（月比對／round2／分類統計，TDD 5）；store `addLedgerEntry/getLedger/updateLedgerEntry/removeLedgerEntry`＋`kanban_ledger`＋`data/ledger.json` GitHub 同步（載入併 merge、3 秒去抖上傳）；甘特圖工具列 💰 入口 — 全數 **52 tests passed**

### 🗓️ 2026-09-03 — 備忘錄
- **`/memo` 備忘錄頁**：隨記便條（標題／內文／日期／標籤），📌 置頂、關鍵字搜尋（title/content/tags）、標籤 pill 篩選、原生 `<details>` 內文折疊、點擊編輯、✕ 確認刪除
- 工程：`Memo` 型別；`utils/memoUtils.ts` 純函式 `filterMemos`（TDD 5）；store `addMemo/getMemos/updateMemo/removeMemo`＋`kanban_memos`＋`data/memos.json` GitHub 同步（載入併 merge、3 秒去抖上傳）；甘特圖工具列 📝 入口 — 全數 **59 tests passed**

### 🗓️ 2026-09-05 — 同步防護（防誤覆蓋）
- **空覆蓋防護**：`writeGitHub()` 上傳前逐檔檢查——本地空陣列＋雲端非空（或讀取失敗）→ **自動跳過**，新電腦誤按上傳不會清空雲端（`syncGuardUtils.ts` 純函式，TDD 7）；手動上傳可選「強制上傳」才放行
- **sha 衝突偵測**：下載時記錄各檔 sha，上傳以舊 sha 驗證中間未被人改；其他裝置先改 → HTTP 409 拋 `SyncConflictError`，UI 明示「請先下載合併」；後端拒絕靜默失敗（PUT 後檢查 res.ok，失敗如實報錯）
- **確認框比對**：手動上傳前顯示**本地/雲端六檔筆數**（`3/10` 格式），本地空檔自動標⚠️預跳過
- **狀態回傳**：`kanban:sync-status` CustomEvent 讓背景自動同步的衝突/錯誤/跳過也能在設定頁浮現
- **雲端每日快照**：`kanban-data` 新增 `daily-backup.yml` —— 每日 02:00 (UTC+8) 全數 `data/*.json` → `backups/YYYYMMDD/`，保留 90 天，可手動觸發；誤覆蓋後有二層退路（快照＋git 歷史）
- 工程：`store.syncguard.test.ts` mock fetch 驗證跳過/上傳/409（4 tests）— 全數 **70 tests passed**

### 🗓️ 2026-09-05 — 選題庫（每日一文）
- **`/topics` 選題庫**：主題池 FIFO 輪流——「今日題」大卡自動舉題（`writing` 未交卷明日黏住同一題，零記憶負擔）；✍️ 領題開寫／✅ 交卷／↩ 放回池、池內 ▲▼ 調序、本月交卷統計徽章、歷史交卷清單
- 工程：`Topic` 型別（pool/writing/done）；`utils/topicUtils.ts` 輪流純函式（todayTopic/claimTopic/completeTopic/swapPoolOrder/reorderPoolAfterRemove，TDD 7）；store `addTopic/getTopics/todayTopic/claimTopic/completeTopic/releaseTopic/moveTopic/removeTopic`＋`kanban_topics`＋`data/topics.json` 第七檔同步（含空覆蓋防護／409 衝突／確認框比對七檔）；甘特圖工具列 📚 入口 — 全數 **81 tests passed**
- 修正：`addTopic` id 改 `Date.now()+random` 防同毫秒碰撞（原毫秒戳碰撞會致兩題同 id、刪一併失）

### 🗓️ 2026-09-05 — 優先級調色常駐化
- 移除「優先級調色」勾選開關與「優先級（飽和度 高→低）：」引導文字——色塊／菱形**一律**依優先級調色（飽和度 100/72/45），飽和度圖例常顯
- 連帶清除死代碼：`isColorByPriority()`／`STORAGE_KEY_COLOR_BY_PRIORITY`（舊 localStorage 值殘留無影響）

### 🗓️ 20260910 — 文檔
- README 新增「**給他人部署：自建同款站點**」章節：Fork → Pages 設定 → 自建 `kanban-data` 資料倉（含硬編碼改寫位置）→ Token 與純本地模式，附常見問題排錯表

### 🗓️ 20260910 — 跨裝置狀態同步修正（重大）
- **根因**：`loadFromGitHub()` 對「已存在同 ID」一律跳過 → 其他裝置的待辦勾選、流水帳打勾、專案進度**永遠進不來**
- **修正**：新增 `mergeById()` 純函式（同 ID 以 `updated_at` 新者勝出，tie 留本地），七類資料（專案/活動/待辦/流水帳/記帳/備忘/選題）下載一律合併刷新；本地較新不受雲端舊值倒退
- **自動上傳接上電**：`scheduleGitHubSync()` 原為死代碼無人呼叫——現由七個 emit 掛上（雲端模式＋3 秒去抖；純本地模式與跨分頁落地不自動推，防重複耗損配額與自撞 409）
- **自動下載**：開站／視窗 focus／visibilitychange 自動拉取合併（節流 30s；409 衝突立即 force 拉取）；拉取期間的本地修改記帳補推，不漏勾選
- 設定頁同步狀態顯示目前模式（雲端/本地）；新回歸測試：`syncMerge.test.ts` 9 + `store.crossdevice.test.ts` 3（雙裝置情境 mock）— 全數 **93 tests passed**

### 🗓️ 20260927 — 自動推送安全門（封死樣本污染雲端）

- **根因**：`scheduleGitHubSync()` 在模組求值期即被 migration／`autoArchive()`→`emit` 觸發——**全新裝置第一次開站、尚未做任何修改**，就把預設樣本資料推到雲端，污染共用倉庫
- **修正（多重安全門）**：`scheduleGitHubSync()` 新增五道非 force 閘門——① `initializing`（開站落地期 seed/migration/autoArchive 不推，落地完成才放開）② `_isBrowser`（node／Vitest 測試環境不觸網）③ `autoPulling`（拉取中不推，拉取後由 `lastPullHadLocalChanges` 差異偵測接手補推）④ `crossTabReload`（同瀏覽器他頁變更只刷 UI、不重複推）⑤ 純本地模式不自動推（手動上傳按鈕不受限）；force 可跳過全部
- **409 自愈**：推送遇衝突（其他裝置先改）→ 自動 `autoPullIfCloud(true)` 下載合併，本地保持最新，下次修改自然回推，不再卡死衝突
- 工程：雙裝置回歸測試改採**相對日期** fixture（原固定 `2026-09-10` 時間戳隨時間推進跨過 14 天退場門檻、被 `autoArchive()` 標記後從 `getTodos()` 過濾掉，是枚 flaky 時間炸彈）— 全數 **93 tests passed**
- 工程：`git rm --cached node_modules`（3,589 檔）+ `.DS_Store` 取消追蹤——CI 已用 `npm ci`，追蹤的 `node_modules` 純膨脹且與部署指引相衝，避免每個 Fork 繼承數千無用檔案

### 🗓️ 20260927 — 新增待辦預設置頂

- `addTodo` 改為新項取最小 `sort_order`、其餘下移重編號（0..N-1 連續）——新增／複製的待辦預設顯示在待辦清單**最上面**（原為追加到最下面）
- 連帶修 `addTodo` id 防撞：`Date.now()+random`（同 `copyProject` 模式），避免同毫秒連按新增／複製產生同 id、跨裝置合併時兩筆摺成一首
- 工程：新增 `store.todo.test.ts`（3 tests）— 全數 **96 tests passed**

### 🗓️ 20260927 — 設定頁：預設標籤編輯 + 甘特圖入口改名

- **甘特圖工具列「同步」→「設定」**：原按鈕本就導航 `/settings`（含手動同步），改名「設定」並換齒輪圖示，語意更準（避免「下載 GitHub」與「設定」並列時誤以為「同步」是手動同步動作）
- **預設標籤（quick-pick）改為可設定**：新增 `utils/tagPresets.ts`——`TagPresets`（`project` 專案／活動／流水帳共用、`ledger`、`memo`、`topic`）存 `localStorage['kanban_tag_presets']`，預設沿用原 `QUICK_TAGS`/`LEDGER_QUICK_CATEGORIES`/`MEMO_QUICK_TAGS`/`TOPIC_QUICK_TAGS` 常數（行為不變）；`getTagPresets()/setTagPresets()/resetTagPreset()/cleanTags()`（去空白＋去重，TDD 6）
- **五處表單改讀設定**：`ProjectForm`、GanttPage（活動＋流水帳）、`LedgerPage`、`MemoPage`、`TopicsPage` 的快速標籤改為讀 `getTagPresets()` 對應類別（每次開啟表單重新讀，改完即生效）
- **設定頁新增「🏷️ 預設標籤」**：四組可編輯標籤（pill＋✕ 移除、輸入＋Enter 新增、↺ 還原預設），另加「⚙️ 可設定選項」參考（預設標籤／自動退場天數／深淺主題／雲端同步模式；說明甘特圖色塊依優先級自動調色）
- 工程：`tagPresets.test.ts`（6 tests）— 全數 **102 tests passed**

### 🗓️ 20261228 — 今日儀表板（登陸頁 Today-First）

- **登陸頁改造**：`/` 從甘特圖換成「今日」儀表板（`TodayPage`），甘特圖搬至 `/gantt`；各頁「返回總覽」連結同步改指 `/gantt`，甘特頁工具列加「🏠 今日」返回入口
- **今日待辦聚合**：新增 `utils/todayUtils.ts` `buildTodayBoard()` 純函式——逾期紅徽章→今天到期→流水帳（未勾）→今日專案/活動精簡列，全部以注入日期計算（無時間炸彈）；無到期日的舊待辦不進清單、只留「另有 N 筆」提示列連甘特頁
- **待辦到期日**：`Todo` 新增可選欄位 `due_date`／`completed_date`（零遷移、舊資料兼容）；`updateTodo` 標記完成時自動蓋 `completed_date` 戳、取消完成時清除；甘特頁待辦表單加到期日（今天/明天/下週/清除快速按鈕）＋側欄日期徽章（逾期紅/今天橘/MM-DD 灰）；新增待辦預設今天到期
- **今日已完成**：右欄彙整今日勾選的流水帳、完成的待辦（`completed_date` = today）、完成的專案（`actual_end_date` = today，未填時 fallback `updated_at` 本地日）；可收合、狀態存 `kanban_today_done_open`
- **今日頁快速新增**：inline 迷你表單（名稱＋優先級，due_date 預設今天）；「＋活動」導流甘特頁
- **同步零變更**：新欄位隨現有 `todos.json` 走，`mergeById` LWW 跨裝置合併無需改動；舊版客戶端讀寫不受影響
- 工程：`todayUtils.test.ts`（16 tests）＋`store.todo.due.test.ts`（5 tests）— 全數 **123 tests passed**

### 🗓️ 20261228 — 今日儀表板修正＋看板頁返回入口

- **看板頁（/board）**：頁首加「🏠 今日」返回按鈕（導向 `/`）；順手修復卡片點擊導向不存在的 `/edit/:id`（白屏）——改導 `/project/:id` 專案詳細頁
- **今日專案清單排除父專案**：`buildTodayBoard` 的 `projectsToday` 不再列父專案（父是容器、日期範圍彙合子專案，今日頁聚焦實際執行的子專案；父子同列時只留子）；子專案全部退場時父專案變回可顯示；+2 tests（todayUtils 共 18、全數 **125 tests passed**）

### 🗓️ 20261229 — 報告匯出：依開始日期排序＋PowerPoint 簡報

- **排序**：新增 `sortByStartDate()`（開始日期 → 結束日期 → sort_order），Word 文件表格列與 JSON 模板 `projects` 皆依開始日期輸出——向長官報告時時序即敘事
- **PowerPoint 簡報（.pptx）**：專案詳細頁匯出選單新增「📊 PowerPoint 簡報」，`pptxUtils` 產出四段式報告：封面（專案名＋期間＋產生日期）→ 執行摘要（六張統計卡＋整體進度條）→ 已完成項目（✓竣工日、最新先——直接回答「做了哪些事」）→ 專案明細表（依開始日期排序、狀態著色、深度縮排保留父子階層、多頁自動分頁）
- **依賴**：`pptxgenjs` 4.0.1（動態 import；repo 維持 `codeSplitting: false` 單檔部署，實測主包 782KB / gzip 239KB）
- 工程：`pptxUtils.test.ts`（7 tests：模型排序/統計/分頁＋真實產檔驗 PK magic）、`exportUtils.test.ts`（+5 tests 排序）— 全數 **137 tests passed**

### 🗓️ 20261229 — 移除專案「進度」欄位

- **動機**：使用者數月實務反饋——`progress` 屬性鮮少填寫、沒有實質用途，移除以簡化資料模型與表單
- **移除範圍**：`Project.progress` 型別欄位；看板卡片與專案卡片的進度條；專案詳細頁進度 slider；專案表單進度欄位；Word 表格進度行與標頭；PPT 簡報的「平均進度」統計卡、整體進度條與明細表進度行（統計卡 6→5、明細表 6→5 欄）；模板匯入不再歸零進度
- **零遷移**：舊資料（LocalStorage／雲端 JSON）殘留的 `progress` 欄位無害——spread 型 CRUD 原樣帶過、無人讀取；新資料不再寫入
- 工程：8 個測試檔 fixture 同步移除欄位、斷言更新（test 數不變 **137 passed**）

### 🗓️ 20261229 — 記帳備註快速候選（手動預設＋自動彙整）

- **需求**：新增記帳時備註欄輸入效率——常用內容一鍵帶入，提升黏著度
- **雙來源**：① 手動預設（設定頁「🏷️ 預設標籤」新增「記帳備註」組，可編輯／還原，存本機 `kanban_tag_presets.ledgerNote`）② 系統自動彙整——`topNoteSuggestions()` 統計全部歷史紀錄的備註使用次數（同次數以最近使用優先），取前 8；`mergeNoteSuggestions()` 手動預設排前、自動補位、去重、上限 10
- **互動**：備註 input 下方琥珀色 pills，點擊帶入、再點一次取消；無候選時不渲染
- 工程：`ledgerUtils.test.ts`（+5）、`tagPresets.test.ts`（+1）— 全數 **143 tests passed**

### 🗓️ 20261229 — 覆盤功能（/retro：期間執行審視）

- **動機**：對過去一段時間的計劃／待辦執行程度做審視與檢討並提出建議。App 內做 AI 檢討不實際（靜態站無後端、key 無處安全放），採兩層：App 內客觀指標＋明文規則觀察；深度檢討交 Hermes agent
- **`retroUtils.ts` 純函式**：`buildRetroReport()`（range/today 注入）計算待辦完成率／準時率（`completed_date` vs `due_date`）、專案活躍／完成／準時／延遲／平均延遲天數（`actual_end_date` vs `end_date`）、活動檔期重疊、選題入庫／交卷、流水帳勾選（下限估計）、記帳收支；`buildRetroMarkdown()` 組裝匯出檔（總覽表＋分組明細＋觀察＋JSON 資料附錄＋固定覆盤請求提示詞）
- **退場資料合併**：覆盤資料＝live＋`getArchived()` 去重合併——完成的專案 14 天後自動退場，只餵 live 會讓上個月完成的專案永遠消失（本功能關鍵點）
- **規則式自動觀察**（明文規則、非 AI）：完成率≥80%→✅執行到位；完成率<50%且到期≥5→⚠️排程過多；準時率<50%且樣本≥3→⚠️期限太緊；平均延遲≥3天→⚠️估算樂觀；逾期未結>0→⚠️孤兒待辦；某類無記錄→ℹ️
- **交接路徑**：(a) 匯出 .md 貼進 Hermes 聊天（檔尾自带覆盤請求提示詞＋原始資料附錄，agent 免再抓 GitHub）；(b) 直接在聊天指定期間，Hermes 以 gh api 抓 `kanban-data` 倉庫七個 JSON 自算（倉庫私有、本機 gh auth 可讀，已驗證）
- **UI**：`/retro` 頁——期間預設按鈕＋自訂區間、四張總覽卡（完成率／準時率／專案延遲／期間淨額）、自動觀察清單、待辦分組明細（✅準時／⏰延遲／🔴逾期未結／⬜尚未到期／✔無到期日完成）、專案計劃vs實際表、其他類摘要、匯出按鈕；TodayPage nav 加「📋 覆盤」入口
- 工程：`retroUtils.test.ts`（24 tests：各類指標／觀察規則／明細分組／匯出組裝／空報告）— 全數 **167 tests passed**

### 🗓️ 20261229 — 介面風格切換：經典 ↔ 紙墨編輯風

- **動機**：用戶選定「紙墨編輯風」美化方案，但心情會變——做成**可一鍵切換、可換回**的風格層，而非單向改版
- **架構（零元件改動）**：Tailwind v4 把每個 utility 編譯成 CSS 變數（`var(--color-*)`／`var(--radius-*)`／`var(--shadow-*)`）→ `index.css` 加 `html[data-style="paper"]` token 重映射層：暖紙中性色階（gray-50→#fbf8f2 紙底、gray-900→墨色）、blue 家族內移為墨藍（#3d5a80，進行中仍是藍系）、襯線字體（Noto Serif TC，僅 paper 模式注入 webfont、離線 fallback Songti TC）、方角化、陰影壓平；classic（無屬性）完全不受影響
- **與深淺主題正交**：paper+light＝日讀紙、paper+dark＝夜讀紙（暖深紙 #1c1913）；`utils/styleMode.ts`（localStorage['kanban_style'] + `kanban:style-change` 事件 + useStyle hook，鏡像 theme.ts 模式）、index.html pre-paint 腳本防閃、右下角 StyleToggle 浮動鈕（顯示當前風格：紙／原）
- **狀態色紅線**：黃/橘/綠/紫語義與今日標記紅在四組合恆定（回歸測試鎖定）；甘特圖「優先級飽和度」色階不動
- **Gantt SVG 調色盤**：`utils/ganttPalette.ts` 純函式（style × theme 四組合）——GanttPage 17 處硬編碼 `dk ?` 三元全部改指 `pal.*`；classic 值鎖定為原硬編碼 hex（回歸測試保護 → classic 模式零視覺變化）；paper 值與 token 層對齊（進行中墨藍 #3D5A80、夜讀紙提亮 #5B7EA6）
- 工程：`ganttPalette.test.ts`（7 tests：classic 雙主題鎖定、paper 差異、狀態語義紅線、進行中藍系內移、今日紅恆定、四組合 hex 完整性）— 全數 **174 tests passed**

### 🗓️ 20270101 — 移除「優先級」屬性

- **動機**：使用者回饋——待辦與專案的優先級屬性實務上不太使用，移除以簡化資料模型與介面
- **移除範圍**：`Project.priority`／`Todo.priority` 欄位與 `ProjectPriority` 型別、`PRIORITY_CONFIG`；甘特圖工具列優先級篩選下拉、**飽和度色階**（色塊改純狀態色、圖例由三段飽和度簡化為單色塊）、待辦側欄優先級圓點與徽章、待辦彈窗優先級下拉；今日頁快速新增優先級按鈕與清單徽章、每日頁優先級徽章；看板卡片／專案卡片／專案詳細頁優先級徽章、專案表單優先級下拉；Word 匯出優先級欄、PPT 明細表優先級欄（5→4 欄）；`store.filter()` 優先級參數；設定頁調色說明文字
- **排序語意**：`todayUtils` 的 todosDueToday／projectsToday 由「高→低優先級」改依 `sort_order` 升冪；相關測試改斷言 sort_order
- **零遷移**：舊資料（LocalStorage／雲端 JSON）殘留的 `priority` 欄位無害——spread 型 CRUD 原樣帶過、無人讀取；新資料不再寫入
- 測試：174 全綠（todayUtils 3 條排序測試改寫為 sort_order 語意）

### 🗓️ 20270101 — 流水帳手動豁免「休」

- **動機**：流水帳事項有時做不了不是懶，而是客觀條件不允許（例如上班才能做的事、但今天剛好休假）——勾選像虛增業績、不勾像是非戰之罪
- **機制**：`Routine` 新增 `excused_date`（與 `completed_date` 同構：蓋今日戳、隔天自動失效）；今日頁與甘特頁彈窗每列流水帳旁加「休」鈕——按下蓋豁免戳並清除今日勾選戳（互斥、自動清另一個）；「今日豁免（N）」灰列區按「撤銷」還原回待辦
- **聚合**：`buildTodayBoard` 新增 `routinesExcused` 清單、`routinesTodo` 排除豁免項；今日頁待辦計數與甘特工具列徽章 pending 均不計豁免（全部處理完畢含豁免→綠勾）
- **覆盤**：`routines` 指標加 `excusedInRange` 計數；Markdown 匯出標註「豁免＝客觀條件不允許執行、不視為失誤」——覆盤只看可控行為
- 測試：+12（isExcusedToday、聚合三分支、store 互斥五斷言、retro 豁免計數）— 全數 **186 tests passed**

### 🗓️ 20270101 — 子專案模板（詳情頁「＋新增子專案」選單）

- **動機**：父專案底下常需重複建立同類子專案（如採購案的固定流程）——模板一鍵帶入名稱／說明／工期／狀態／標籤
- **模板內容**：名稱／說明／**工期（天、含首日）**／狀態／標籤；純本地 localStorage（`kanban_subproject_templates`，同預設標籤、**不上雲端**）
- **建立途徑**：① 手動新模板 ② **從現有子專案一鍵建立**（自動抽取工期＝含首日天數）③ 管理彈窗內編輯／刪除
- **使用**：詳情頁子專案區常駐（無子專案也顯示），「＋新增子專案 ▾」選單→點模板→表單預填（父專案**鎖定**本專案）；日期以**今日重錨定**（start=今日、end=start+工期−1，與 JSON 模板匯入語意一致），可再調整後建立
- **ProjectForm 擴充**：`initial`（預填）＋`lockedParent`（父專案鎖定，突破下拉只列根專案的限制、支援任意深度）；空白子專案預設今日～+7 天
- 測試：+11（含首日工期、今日重錨定、異常值夾取、CRUD、損壞 JSON 防護）— 全數 **197 tests passed**

---

## 🗺️ Roadmap

- [x] 排序功能（排序按鈕 UI）
- [x] GitHub 同步狀態 migration 修正
- [x] 深色/淺色主題切換
- [x] 活動日期範圍 + 自動合併
- [x] 甘特圖拖曳移動/縮放色塊
- [x] 流水帳（日常例行事）三維度觸發 + 每日勾選
- [x] 專案模板匯出/匯入（日期重錨定，年度固定專案重用）
- [x] 優先級篩選同步過濾待辦
- [x] 自動退場 + 檔案庫頁（/archive：還原／永久刪除）
- [x] 記帳（/ledger：收支＋月度統計＋GitHub 同步）
- [x] 備忘錄（/memo：便條＋搜尋＋標籤＋📌 置頂＋GitHub 同步）
- [x] 選題庫（/topics：每日一文 FIFO 輪流＋領題/交卷＋GitHub 同步）
- [x] 待辦事項的日期關聯（20261228：`due_date`＋到期日徽章＋今日儀表板聚合）
- [ ] 專案子任務管理
- [ ] 更多視覺自訂選項

---

## 📄 License

MIT

---

*最後更新：20270101*
