import { describe, it, expect } from 'vitest'
import { buildTodayBoard } from '@/utils/todayUtils'
import type { Todo, Routine, Project, Milestone } from '@/types/project'

// buildTodayBoard 純函式測試（20261228 今日儀表板 P0）：
// 全部以固定 TODAY 字串注入，不依賴真實時鐘（無時間炸彈）。

const TODAY = '2026-12-28'
const NOW = '2026-12-28T08:00:00.000Z'

const mkTodo = (id: string, over: Partial<Todo> = {}): Todo => ({
  id, name: id, sort_order: 0, completed: false,
  created_at: NOW, updated_at: NOW, ...over,
})

const mkRoutine = (id: string, over: Partial<Routine> = {}): Routine => ({
  id, name: id, weekdays: [], monthDays: [], tags: [], sort_order: 0,
  created_at: NOW, updated_at: NOW, ...over,
})

const mkProject = (id: string, over: Partial<Project> = {}): Project => ({
  id, name: id, description: '', parent_id: null, sort_order: 0,
  start_date: '2026-12-01', end_date: '2026-12-31', status: 'in_progress',
  tags: [], created_at: NOW, updated_at: NOW, ...over,
})

const mkMilestone = (id: string, over: Partial<Milestone> = {}): Milestone => ({
  id, name: id, start_date: TODAY, end_date: TODAY, tags: [],
  created_at: NOW, updated_at: NOW, ...over,
})

describe('流水帳（routine）聚合', () => {
  it('今日觸發且未勾選 → routinesTodo', () => {
    const board = buildTodayBoard([], [mkRoutine('r1', { monthDays: [28] })], [], [], TODAY, new Set())
    expect(board.routinesTodo.map(r => r.id)).toEqual(['r1'])
    expect(board.routinesDone).toEqual([])
  })

  it('今日已勾選 → routinesDone 且不在 routinesTodo', () => {
    const board = buildTodayBoard([], [mkRoutine('r1', { monthDays: [28], completed_date: TODAY })], [], [], TODAY, new Set())
    expect(board.routinesTodo).toEqual([])
    expect(board.routinesDone.map(r => r.id)).toEqual(['r1'])
  })

  it('昨日勾選（今天重新觸發）→ 回到 routinesTodo', () => {
    const board = buildTodayBoard([], [mkRoutine('r1', { monthDays: [28], completed_date: '2026-12-27' })], [], [], TODAY, new Set())
    expect(board.routinesTodo.map(r => r.id)).toEqual(['r1'])
    expect(board.routinesDone).toEqual([])
  })

  it('今日未觸發但 completed_date = today → 仍進 routinesDone（只看勾選日）', () => {
    const board = buildTodayBoard([], [mkRoutine('r1', { monthDays: [1], completed_date: TODAY })], [], [], TODAY, new Set())
    expect(board.routinesTodo).toEqual([])
    expect(board.routinesDone.map(r => r.id)).toEqual(['r1'])
  })

  it('今日已豁免（excused_date = today）→ routinesExcused 且不在 routinesTodo', () => {
    const board = buildTodayBoard([], [mkRoutine('r1', { monthDays: [28], excused_date: TODAY })], [], [], TODAY, new Set())
    expect(board.routinesTodo).toEqual([])
    expect(board.routinesExcused.map(r => r.id)).toEqual(['r1'])
    expect(board.routinesDone).toEqual([])
  })

  it('昨日豁免（今天重新觸發）→ 回到 routinesTodo', () => {
    const board = buildTodayBoard([], [mkRoutine('r1', { monthDays: [28], excused_date: '2026-12-27' })], [], [], TODAY, new Set())
    expect(board.routinesTodo.map(r => r.id)).toEqual(['r1'])
    expect(board.routinesExcused).toEqual([])
  })

  it('豁免與勾選并存（理論上不該發生）→ 勾優先：進 routinesDone、不進 Todo/Excused', () => {
    const board = buildTodayBoard([], [mkRoutine('r1', { monthDays: [28], completed_date: TODAY, excused_date: TODAY })], [], [], TODAY, new Set())
    expect(board.routinesTodo).toEqual([])
    expect(board.routinesExcused).toEqual([])
    expect(board.routinesDone.map(r => r.id)).toEqual(['r1'])
  })

  it('標籤維度觸發：今日活動含相符標籤 → routinesTodo', () => {
    const m = mkMilestone('m1', { tags: ['工作'] })
    const board = buildTodayBoard([], [mkRoutine('rt', { tags: ['工作'] })], [], [m], TODAY, new Set(['工作']))
    expect(board.routinesTodo.map(r => r.id)).toEqual(['rt'])
  })
})

describe('待辦（todo）聚合', () => {
  it('due_date = today 未完成 → todosDueToday（sort_order 升冪）', () => {
    const board = buildTodayBoard([
      mkTodo('lo', { due_date: TODAY, sort_order: 2 }),
      mkTodo('hi', { due_date: TODAY, sort_order: 0 }),
      mkTodo('md', { due_date: TODAY, sort_order: 1 }),
    ], [], [], [], TODAY, new Set())
    expect(board.todosDueToday.map(t => t.id)).toEqual(['hi', 'md', 'lo'])
    expect(board.todosOverdue).toEqual([])
    expect(board.todosDoneToday).toEqual([])
  })

  it('due_date < today 未完成 → todosOverdue（最逾期先）', () => {
    const board = buildTodayBoard([
      mkTodo('a', { due_date: '2026-12-20' }),
      mkTodo('b', { due_date: '2026-12-27' }),
    ], [], [], [], TODAY, new Set())
    expect(board.todosOverdue.map(t => t.id)).toEqual(['a', 'b'])
    expect(board.todosDueToday).toEqual([])
  })

  it('無 due_date 未完成 → todosUndated（不進其他待辦清單）', () => {
    const board = buildTodayBoard([mkTodo('t1')], [], [], [], TODAY, new Set())
    expect(board.todosUndated.map(t => t.id)).toEqual(['t1'])
    expect(board.todosDueToday).toEqual([])
    expect(board.todosOverdue).toEqual([])
  })

  it('due_date 在未来 → 三個清單都不進（今日頁不顯示未來待辦）', () => {
    const board = buildTodayBoard([mkTodo('future', { due_date: '2027-01-05' })], [], [], [], TODAY, new Set())
    expect(board.todosDueToday).toEqual([])
    expect(board.todosOverdue).toEqual([])
    expect(board.todosUndated).toEqual([])
  })

  it('completed 且 completed_date = today → todosDoneToday（updated_at 新→舊）', () => {
    const board = buildTodayBoard([
      mkTodo('d1', { completed: true, completed_date: TODAY, updated_at: '2026-12-28T01:00:00.000Z' }),
      mkTodo('d2', { completed: true, completed_date: TODAY, updated_at: '2026-12-28T05:00:00.000Z' }),
      mkTodo('old', { completed: true, completed_date: '2026-12-20' }),
      mkTodo('legacy', { completed: true }), // 舊資料無戳記 → 不進
      mkTodo('open', { due_date: TODAY }),
    ], [], [], [], TODAY, new Set())
    expect(board.todosDoneToday.map(t => t.id)).toEqual(['d2', 'd1'])
    expect(board.todosDueToday.map(t => t.id)).toEqual(['open'])
  })
})

describe('專案／活動聚合', () => {
  it('橫跨今日未完成 → projectsToday（sort_order 升冪）', () => {
    const board = buildTodayBoard([], [], [
      mkProject('lo', { sort_order: 1 }),
      mkProject('hi', { sort_order: 0 }),
      mkProject('future', { start_date: '2027-01-01', end_date: '2027-01-31' }),
      mkProject('done', { status: 'completed', actual_end_date: TODAY }),
    ], [], TODAY, new Set())
    expect(board.projectsToday.map(p => p.id)).toEqual(['hi', 'lo'])
    expect(board.projectsDoneToday.map(p => p.id)).toEqual(['done'])
  })

  it('completed＋actual_end_date = today → projectsDoneToday', () => {
    const board = buildTodayBoard([], [], [
      mkProject('p1', { status: 'completed', actual_end_date: TODAY }),
    ], [], TODAY, new Set())
    expect(board.projectsDoneToday.map(p => p.id)).toEqual(['p1'])
    expect(board.projectsToday).toEqual([])
  })

  it('completed＋無 actual_end_date＋updated_at 今日 → fallback 進 projectsDoneToday', () => {
    const board = buildTodayBoard([], [], [
      mkProject('p1', { status: 'completed', updated_at: '2026-12-28T09:00:00.000Z' }),
      mkProject('p2', { status: 'completed', actual_end_date: '2026-12-27', updated_at: '2026-12-27T09:00:00.000Z' }),
    ], [], TODAY, new Set())
    expect(board.projectsDoneToday.map(p => p.id)).toEqual(['p1'])
  })

  it('父專案不進 projectsToday（父子同列時只留子專案）', () => {
    const board = buildTodayBoard([], [], [
      mkProject('parent'),
      mkProject('childA', { parent_id: 'parent' }),
      mkProject('childB', { parent_id: 'parent' }),
    ], [], TODAY, new Set())
    expect(board.projectsToday.map(p => p.id)).toEqual(['childA', 'childB'])
  })

  it('子專案全部退場 → 父專案變回可顯示', () => {
    const board = buildTodayBoard([], [], [
      mkProject('parent'),
      mkProject('child', { parent_id: 'parent', archived_at: TODAY }),
    ], [], TODAY, new Set())
    expect(board.projectsToday.map(p => p.id)).toEqual(['parent'])
  })

  it('活動：橫跨今日（含多日）→ milestonesToday（start 早的先）；未來日不進', () => {
    const board = buildTodayBoard([], [], [], [
      mkMilestone('m1', { start_date: '2026-12-20', end_date: '2026-12-30' }),
      mkMilestone('m2', { start_date: '2027-01-01', end_date: '2027-01-05' }),
      mkMilestone('m3', { start_date: TODAY, end_date: TODAY }),
    ], TODAY, new Set())
    expect(board.milestonesToday.map(m => m.id)).toEqual(['m1', 'm3'])
  })

  it('archived 專案／活動不出現', () => {
    const board = buildTodayBoard(
      [], [],
      [mkProject('pa', { archived_at: TODAY })],
      [mkMilestone('ma', { archived_at: TODAY })],
      TODAY, new Set(),
    )
    expect(board.projectsToday).toEqual([])
    expect(board.milestonesToday).toEqual([])
  })
})

it('全空輸入 → 全部空陣列', () => {
  const board = buildTodayBoard([], [], [], [], TODAY, new Set())
  expect(board).toEqual({
    routinesTodo: [], routinesDone: [], routinesExcused: [],
    todosOverdue: [], todosDueToday: [], todosDoneToday: [], todosUndated: [],
    projectsToday: [], projectsDoneToday: [], milestonesToday: [],
  })
})