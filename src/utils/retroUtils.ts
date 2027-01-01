import type { Project, Todo, Milestone, Routine, Topic, LedgerEntry } from '@/types/project'
import { getDaysDiff } from '@/utils/dateUtils'
import { round2 } from '@/utils/ledgerUtils'

// 覆盤計算（20261229）：對選定期間的执行程度做客觀審視。
// 純函式：range/today 全部注入、不讀牆鐘；明細與觀察一併產出，供 UI 與 Markdown 匯出共用。
// 注意：呼叫端必須傳「live＋archived 合併」的資料——完成的專案 14 天後自動退場，
// 只餵 getProjects() 會讓上個月完成的專案永遠消失。

export interface RetroRange { start: string; end: string } // YYYY-MM-DD 含首尾

export interface RetroObservation { severity: 'good' | 'info' | 'warn'; text: string }

export type TodoDetailState = 'ontime' | 'late' | 'open-overdue' | 'open' | 'done-no-due'
export interface TodoDetail { name: string; due?: string; completedOn?: string; state: TodoDetailState }

export interface ProjectDetail {
  name: string
  plannedEnd: string
  actualEnd?: string
  delayDays: number | null  // actual − planned；正數=延遲
  state: 'completed' | 'delayed' | 'open'
}

export interface RetroReport {
  range: RetroRange
  generatedLabel: string  // 報告產生日（注入的 today）
  todos: { dueInRange: number; completedInRange: number; onTime: number; late: number; openOverdue: number; completionRate: number; onTimeRate: number }
  projects: { activeInRange: number; completedInRange: number; onTime: number; delayed: number; avgDelayDays: number; stillOpen: number }
  milestones: { countInRange: number }
  routines: { checkedInRange: number; excusedInRange: number }
  topics: { added: number; submitted: number }
  ledger: { income: number; expense: number; entries: number }
  observations: RetroObservation[]
  todoDetails: TodoDetail[]
  projectDetails: ProjectDetail[]
}

export interface RetroInput {
  range: RetroRange
  today: string
  projects: Project[]   // live＋archived 合併後傳入（函式內不再過濾）
  todos: Todo[]
  milestones: Milestone[]
  routines: Routine[]
  topics: Topic[]
  ledger: LedgerEntry[]
}

const inRange = (d: string | undefined, range: RetroRange): boolean =>
  !!d && d >= range.start && d <= range.end

const pct = (num: number, den: number): number => (den > 0 ? Math.round((num / den) * 100) : 0)

// 明細排序：可行動的最優先（待辦：逾期未結→延遲→準時→未結→無到期完成；專案：延遲→未結→完成）
const TODO_STATE_ORDER: Record<TodoDetailState, number> = { 'open-overdue': 0, 'late': 1, 'ontime': 2, 'open': 3, 'done-no-due': 4 }
const PROJ_STATE_ORDER: Record<ProjectDetail['state'], number> = { 'delayed': 0, 'open': 1, 'completed': 2 }

export function buildRetroReport(input: RetroInput): RetroReport {
  const { range, today, projects, todos, milestones, routines, topics, ledger } = input

  // ── 待辦 ──
  const dueList = todos.filter(t => inRange(t.due_date, range))
  const completedList = todos.filter(t => inRange(t.completed_date, range))
  // 準時率母體：期間內完成「且有到期日」者（無到期日的完成不進比率）
  const scored = completedList.filter(t => !!t.due_date)
  const onTime = scored.filter(t => t.completed_date! <= t.due_date!).length
  const late = scored.length - onTime
  const openOverdue = todos.filter(t => !t.completed && !!t.due_date && t.due_date < today).length
  const completionRate = pct(completedList.length, dueList.length)
  const onTimeRate = pct(onTime, scored.length)

  const todoDetails: TodoDetail[] = todos
    .filter(t => inRange(t.due_date, range) || inRange(t.completed_date, range))
    .map(t => {
      if (t.completed && t.due_date) {
        return { name: t.name, due: t.due_date, completedOn: t.completed_date, state: (t.completed_date! <= t.due_date ? 'ontime' : 'late') as TodoDetailState }
      }
      if (t.completed) return { name: t.name, completedOn: t.completed_date, state: 'done-no-due' as TodoDetailState }
      if (t.due_date) return { name: t.name, due: t.due_date, state: (t.due_date < today ? 'open-overdue' : 'open') as TodoDetailState }
      return { name: t.name, state: 'open' as TodoDetailState }
    })
    .sort((a, b) => TODO_STATE_ORDER[a.state] - TODO_STATE_ORDER[b.state] || (a.due ?? a.completedOn ?? '').localeCompare(b.due ?? b.completedOn ?? ''))

  // ── 專案 ──
  // 活躍＝檔期與期間重疊；完成＝actual_end 在期間內，或 status=completed 且 planned end 在期間內
  const activeList = projects.filter(p => p.start_date <= range.end && p.end_date >= range.start)
  const isCompleted = (p: Project): boolean => inRange(p.actual_end_date, range) || (p.status === 'completed' && inRange(p.end_date, range))
  const completedProjects = activeList.filter(isCompleted)
  const delayOf = (p: Project): number | null => (p.actual_end_date ? getDaysDiff(p.end_date, p.actual_end_date) : null)
  const scoredProjects = completedProjects.filter(p => !!p.actual_end_date)
  const delayedList = scoredProjects.filter(p => delayOf(p)! > 0)
  const onTimeProjects = scoredProjects.length - delayedList.length
  const avgDelayDays = delayedList.length > 0
    ? Math.round(delayedList.reduce((s, p) => s + delayOf(p)!, 0) / delayedList.length)
    : 0
  const stillOpen = activeList.filter(p => !isCompleted(p)).length

  const projectDetails: ProjectDetail[] = projects
    .filter(p => activeList.includes(p) || isCompleted(p))
    .map(p => {
      const delay = delayOf(p)
      const state: ProjectDetail['state'] = !isCompleted(p) ? 'open' : (delay !== null && delay > 0 ? 'delayed' : 'completed')
      return { name: p.name, plannedEnd: p.end_date, actualEnd: p.actual_end_date, delayDays: delay, state }
    })
    .sort((a, b) => PROJ_STATE_ORDER[a.state] - PROJ_STATE_ORDER[b.state] || a.plannedEnd.localeCompare(b.plannedEnd))

  // ── 其他類別 ──
  const milestoneCount = milestones.filter(m => m.start_date <= range.end && m.end_date >= range.start).length
  const routineChecked = routines.filter(r => inRange(r.completed_date, range)).length
  const routineExcused = routines.filter(r => inRange(r.excused_date, range)).length
  const topicsAdded = topics.filter(t => inRange(t.added_date, range)).length
  const topicsSubmitted = topics.filter(t => inRange(t.done_date, range)).length
  const ledgerInRange = ledger.filter(l => inRange(l.date, range))
  const ledgerIncome = round2(ledgerInRange.filter(l => l.kind === 'income').reduce((s, l) => s + l.amount, 0))
  const ledgerExpense = round2(ledgerInRange.filter(l => l.kind === 'expense').reduce((s, l) => s + l.amount, 0))

  // ── 自動觀察（明文規則，非 AI）──
  const observations: RetroObservation[] = []
  if (dueList.length >= 3 && completionRate >= 80) {
    observations.push({ severity: 'good', text: `待辦完成率 ${completionRate}%（${completedList.length}/${dueList.length} 項），執行到位` })
  }
  if (completionRate < 50 && dueList.length >= 5) {
    observations.push({ severity: 'warn', text: `待辦完成率僅 ${completionRate}%（${completedList.length}/${dueList.length} 項）——排程過多或任務顆粒過大，建議減量或拆解` })
  }
  if (onTimeRate < 50 && scored.length >= 3) {
    observations.push({ severity: 'warn', text: `準時完成率僅 ${onTimeRate}%（準時 ${onTime}／延遲 ${late}）——期限抓太緊，建議預留緩衝` })
  }
  if (avgDelayDays >= 3) {
    observations.push({ severity: 'warn', text: `專案平均延遲 ${avgDelayDays} 天完工——工期估算偏樂觀，建議抓 1.2–1.5 倍緩衝` })
  }
  if (openOverdue > 0) {
    observations.push({ severity: 'warn', text: `${openOverdue} 項待辦逾期未結——建議改期或刪除，別讓孤兒待辦占用注意力` })
  }
  if (dueList.length === 0 && completedList.length === 0) {
    observations.push({ severity: 'info', text: '期間內無待辦紀錄' })
  }
  if (activeList.length === 0 && completedProjects.length === 0) {
    observations.push({ severity: 'info', text: '期間內無專案活動' })
  }
  if (milestoneCount === 0) {
    observations.push({ severity: 'info', text: '期間內無活動檔期' })
  }

  return {
    range,
    generatedLabel: today,
    todos: { dueInRange: dueList.length, completedInRange: completedList.length, onTime, late, openOverdue, completionRate, onTimeRate },
    projects: { activeInRange: activeList.length, completedInRange: completedProjects.length, onTime: onTimeProjects, delayed: delayedList.length, avgDelayDays, stillOpen },
    milestones: { countInRange: milestoneCount },
    routines: { checkedInRange: routineChecked, excusedInRange: routineExcused },
    topics: { added: topicsAdded, submitted: topicsSubmitted },
    ledger: { income: ledgerIncome, expense: ledgerExpense, entries: ledgerInRange.length },
    observations,
    todoDetails,
    projectDetails,
  }
}
// ── Markdown 覆盤檔案組裝（交 Hermes agent 做深度檢討用）──

const fmt = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`

const STATE_LABEL: Record<ProjectDetail['state'], string> = { completed: '已完成', delayed: '延遲完成', open: '未完成' }
const SEVERITY_MARK: Record<RetroObservation['severity'], string> = { good: '✅', warn: '⚠️', info: 'ℹ️' }

/** 由報告模型＋原始資料組裝 Markdown 覆盤檔案；末尾附資料附錄與固定覆盤請求提示詞 */
export function buildRetroMarkdown(report: RetroReport, raw: {
  projects: Project[]; todos: Todo[]; milestones: Milestone[];
  routines: Routine[]; topics: Topic[]; ledger: LedgerEntry[];
}): string {
  const { range, todos: ts, projects: ps, ledger: ls } = report
  const net = round2(ls.income - ls.expense)
  const lines: string[] = []

  lines.push(`# 覆盤報告（${range.start} ～ ${range.end}）`, '')
  lines.push(`> 產生日期：${report.generatedLabel}｜資料來源：個人專案管理看板`, '')

  // 總覽
  lines.push('## 總覽', '')
  lines.push('| 指標 | 數值 |')
  lines.push('|---|---|')
  lines.push(`| 待辦完成率 | ${ts.completionRate}%（${ts.completedInRange}/${ts.dueInRange}） |`)
  lines.push(`| 準時完成率 | ${ts.onTimeRate}%（準時 ${ts.onTime}／延遲 ${ts.late}） |`)
  lines.push(`| 專案完成 | ${ps.completedInRange} 件（準時 ${ps.onTime}・延遲 ${ps.delayed}${ps.avgDelayDays > 0 ? `・平均延遲 ${ps.avgDelayDays} 天` : ''}） |`)
  lines.push(`| 逾期未結待辦 | ${ts.openOverdue} 項 |`)
  lines.push(`| 期間淨額 | ${fmt(net)}（收入 ${fmt(ls.income)} − 支出 ${fmt(ls.expense)}，${ls.entries} 筆） |`)
  lines.push(`| 活動／選題 | 活動 ${report.milestones.countInRange} 件・選題新增 ${report.topics.added}・交卷 ${report.topics.submitted} |`)
  lines.push(`| 流水帳勾選 | ${report.routines.checkedInRange} 次・豁免 ${report.routines.excusedInRange} 次（下限估計） |`, '')

  // 待辦明細（分組）
  lines.push('## 待辦執行', '')
  const groups: { title: string; state: TodoDetailState; render: (d: TodoDetail) => string }[] = [
    { title: '### ✅ 準時完成', state: 'ontime', render: d => `- ${d.name}（到期 ${d.due}・完成 ${d.completedOn}）` },
    { title: '### ⏰ 延遲完成', state: 'late', render: d => `- ${d.name}（到期 ${d.due}・完成 ${d.completedOn}・延遲 ${getDaysDiff(d.due!, d.completedOn!)} 天）` },
    { title: '### 🔴 逾期未結', state: 'open-overdue', render: d => `- ${d.name}（到期 ${d.due}・至今未結）` },
    { title: '### ⬜ 尚未到期', state: 'open', render: d => `- ${d.name}（到期 ${d.due}）` },
    { title: '### ✔ 無到期日完成', state: 'done-no-due', render: d => `- ${d.name}（完成 ${d.completedOn}）` },
  ]
  let anyTodo = false
  for (const g of groups) {
    const items = report.todoDetails.filter(d => d.state === g.state)
    if (items.length === 0) continue
    anyTodo = true
    lines.push(g.title, '', ...items.map(g.render), '')
  }
  if (!anyTodo) lines.push('（期間內無待辦紀錄）', '')

  // 專案明細
  lines.push('## 專案執行', '')
  if (report.projectDetails.length === 0) {
    lines.push('（期間內無專案）', '')
  } else {
    lines.push('| 專案 | 計劃結束 | 實際結束 | 延遲 | 狀態 |')
    lines.push('|---|---|---|---|---|')
    for (const d of report.projectDetails) {
      const delay = d.delayDays === null ? '—' : d.delayDays > 0 ? `+${d.delayDays}` : String(d.delayDays)
      lines.push(`| ${d.name} | ${d.plannedEnd} | ${d.actualEnd ?? '—'} | ${delay} | ${STATE_LABEL[d.state]} |`)
    }
    lines.push('')
  }

  // 其他類別
  lines.push('## 活動／選題／流水帳／記帳', '')
  lines.push(`- 活動：${report.milestones.countInRange} 件（檔期與期間重疊）`)
  lines.push(`- 選題庫：新增 ${report.topics.added}・交卷 ${report.topics.submitted}`)
  lines.push(`- 流水帳：勾選 ${report.routines.checkedInRange} 次・客觀豁免 ${report.routines.excusedInRange} 次（系統僅記錄最後勾選/豁免日、無完整歷史——次數為下限估計；豁免＝客觀條件不允許執行，不視為失誤）`)
  lines.push(`- 記帳：收入 ${fmt(ls.income)}・支出 ${fmt(ls.expense)}・淨額 ${fmt(net)}・${ls.entries} 筆`, '')

  // 自動觀察
  lines.push('## 自動觀察', '')
  if (report.observations.length === 0) lines.push('（無）')
  else for (const o of report.observations) lines.push(`- ${SEVERITY_MARK[o.severity]} ${o.text}`)
  lines.push('')

  // 資料附錄（供 Hermes 精算，不必再抓 GitHub）
  lines.push('## 資料附錄', '')
  lines.push('```json')
  lines.push(JSON.stringify(raw, null, 2))
  lines.push('```', '')

  // 覆盤請求（固定提示詞）
  lines.push('## 覆盤請求', '')
  lines.push('以下提示詞連同本檔一起貼給 Hermes agent：')
  lines.push('')
  lines.push('> 請根據以上執行資料進行覆盤檢討：1) 評估期間內的計劃品質與排程合理性；2) 找出執行瓶頸（延遲、逾期、中斷的模式）；3) 提出下一期間 3–5 條具體可執行建議；4) 若資料不足以下結論，直接列出需要補充的資訊。')
  lines.push('')

  return lines.join('\n')
}
