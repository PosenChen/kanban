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
  routines: { checkedInRange: number }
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
    routines: { checkedInRange: routineChecked },
    topics: { added: topicsAdded, submitted: topicsSubmitted },
    ledger: { income: ledgerIncome, expense: ledgerExpense, entries: ledgerInRange.length },
    observations,
    todoDetails,
    projectDetails,
  }
}