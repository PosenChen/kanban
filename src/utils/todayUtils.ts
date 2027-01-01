import type { Todo, Routine, Project, Milestone } from '@/types/project'
import { getActiveRoutines, isDoneToday, isExcusedToday } from '@/utils/routineUtils'
import { dateToStr } from '@/utils/dateUtils'

// 今日儀表板聚合純函式（20261228 Today-First）。
// 所有日期比較以注入的 today 字串（YYYY-MM-DD）為準，不依賴真實時鐘——可單測、無時間炸彈。

export interface TodayBoard {
  routinesTodo: Routine[]      // 今日觸發 && 未勾選 && 未豁免（sort_order 續用 getActiveRoutines 排序）
  routinesDone: Routine[]      // completed_date === today（只看勾選日，獨立於今日是否觸發）
  routinesExcused: Routine[]   // 今日觸發 && excused_date === today（客觀條件不允許執行；不進待辦計數）
  todosOverdue: Todo[]         // !completed && due_date < today（最逾期先）
  todosDueToday: Todo[]        // !completed && due_date === today（sort_order 升冪）
  todosDoneToday: Todo[]       // completed && completed_date === today（updated_at 新→舊）
  todosUndated: Todo[]         // !completed && 無 due_date（今日頁只顯示計數提示，不混入清單）
  projectsToday: Project[]     // 橫跨今日 && 未完成 && 未退場 && 非父專案（只列實際執行的子專案；sort_order 升冪）
  projectsDoneToday: Project[] // status completed && (actual_end_date === today || fallback updated_at 今日)
  milestonesToday: Milestone[] // 橫跨今日 && 未退場（start 早的先）
}

/** updated_at（ISO-8601, UTC）轉本地日期比對——與蓋戳語意一致（蓋戳用 todayStr 本地日） */
function updatedOnToday(iso: string, today: string): boolean {
  return dateToStr(new Date(iso)) === today
}

export function buildTodayBoard(
  todos: Todo[],
  routines: Routine[],
  projects: Project[],
  milestones: Milestone[],
  today: string,
  todayTags: Set<string>,
): TodayBoard {
  // ── 流水帳 ──
  const active = getActiveRoutines(routines, new Date(today + 'T00:00:00'), todayTags)
  const routinesTodo = active.filter(r => !isDoneToday(r, today) && !isExcusedToday(r, today))
  // 防衛：store 層保證勾選/豁免互斥；若舊資料兩戳并存，勾優先（不進豁免清單）
  const routinesExcused = active.filter(r => isExcusedToday(r, today) && !isDoneToday(r, today))
  const routinesDone = routines
    .filter(r => isDoneToday(r, today))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  // ── 待辦 ──
  const open = todos.filter(t => !t.completed && !t.archived_at)
  const todosOverdue = open
    .filter(t => t.due_date !== undefined && t.due_date < today)
    .sort((a, b) => (a.due_date! < b.due_date! ? -1 : a.due_date! > b.due_date! ? 1 : 0))
  const todosDueToday = open
    .filter(t => t.due_date === today)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  const todosUndated = open
    .filter(t => t.due_date === undefined)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  const todosDoneToday = todos
    .filter(t => t.completed && !t.archived_at && t.completed_date === today)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  // ── 專案 ──
  const live = projects.filter(p => !p.archived_at)
  // 父專案不進今日清單：父專案是容器（日期範圍彙合子專案），今日頁聚焦實際執行的子專案。
  // 子專案全部退場時父專案變回可顯示（parentIds 只從 live 計算）。
  const parentIds = new Set(live.map(p => p.parent_id).filter((x): x is string => x !== null))
  const projectsToday = live
    .filter(p => p.status !== 'completed' && p.start_date <= today && p.end_date >= today && !parentIds.has(p.id))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  const projectsDoneToday = live
    .filter(p =>
      p.status === 'completed' &&
      (p.actual_end_date === today ||
        (p.actual_end_date === undefined && updatedOnToday(p.updated_at, today))))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  // ── 活動 ──
  const milestonesToday = milestones
    .filter(m => !m.archived_at && m.start_date <= today && m.end_date >= today)
    .sort((a, b) => a.start_date.localeCompare(b.start_date))

  return {
    routinesTodo, routinesDone, routinesExcused,
    todosOverdue, todosDueToday, todosDoneToday, todosUndated,
    projectsToday, projectsDoneToday, milestonesToday,
  }
}