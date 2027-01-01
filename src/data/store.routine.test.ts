import { describe, it, expect, beforeAll } from 'vitest'

// 流水帳豁免 toggle 測試（20270101）：
// 勾選戳與豁免戳互斥——蓋一個自動清除另一張「今日」戳；歷史戳保留（隔天自動失效、無害）。

function installShim() {
  const store = new Map<string, string>()
  ;(globalThis as any).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, v) },
    removeItem: (k: string) => { store.delete(k) },
  }
  const listeners = new Map<string, Function[]>()
  ;(globalThis as any).window = {
    addEventListener: (t: string, f: Function) => {
      if (!listeners.has(t)) listeners.set(t, [])
      listeners.get(t)!.push(f)
    },
    removeEventListener: () => { /* noop */ },
    dispatchEvent: (e: any) => { (listeners.get(e.type) ?? []).forEach(f => f(e)) },
  }
  ;(globalThis as any).CustomEvent = class {
    detail: unknown
    constructor(public type: string, init?: { detail?: unknown }) { this.detail = init?.detail }
  }
}

const now = '2027-01-01T00:00:00.000Z'
const TODAY = '2027-01-01'
const HIST = '2026-12-31'
const mkRoutine = (id: string, over: Record<string, unknown> = {}) => ({
  id, name: id, weekdays: [], monthDays: [], tags: [], sort_order: 0,
  created_at: now, updated_at: now, ...over,
})

let projectStore: typeof import('@/data/localStorageStore')['projectStore']

beforeAll(async () => {
  installShim()
  localStorage.setItem('kanban_routines', JSON.stringify([
    mkRoutine('r1'),                                        // 乾淨
    mkRoutine('r2', { completed_date: TODAY }),             // 今日勾選戳
    mkRoutine('r3', { excused_date: HIST }),                // 歷史豁免戳
    mkRoutine('r4', { completed_date: HIST }),              // 歷史勾選戳
  ]))
  projectStore = (await import('@/data/localStorageStore')).projectStore
})

const get = (id: string) => projectStore.getRoutines().find(r => r.id === id)!

describe('toggleRoutineExcused（豁免）', () => {
  it('蓋豁免戳：excused_date = 今日；再點一次取消', () => {
    projectStore.toggleRoutineExcused('r1', TODAY)
    expect(get('r1').excused_date).toBe(TODAY)
    projectStore.toggleRoutineExcused('r1', TODAY)
    expect(get('r1').excused_date).toBeUndefined()
  })

  it('豁免時清除今日勾選戳（互斥）', () => {
    // r2 seed 有今日勾選戳
    projectStore.toggleRoutineExcused('r2', TODAY)
    expect(get('r2').excused_date).toBe(TODAY)
    expect(get('r2').completed_date).toBeUndefined()
  })

  it('歷史戳保留：豁免只清「今日」勾選戳，昨天的戳原樣留著', () => {
    projectStore.toggleRoutineExcused('r4', TODAY)   // r4 歷史勾選戳 2026-12-31
    expect(get('r4').excused_date).toBe(TODAY)
    expect(get('r4').completed_date).toBe(HIST)      // 保留
  })

  it('歷史豁免戳被今日豁免更新；取消後回到無戳', () => {
    projectStore.toggleRoutineExcused('r3', TODAY)   // r3 歷史豁免戳 → 今日
    expect(get('r3').excused_date).toBe(TODAY)
    projectStore.toggleRoutineExcused('r3', TODAY)   // 取消
    expect(get('r3').excused_date).toBeUndefined()
  })
})

describe('toggleRoutineDone（勾選）互斥', () => {
  it('蓋勾選戳清除今日豁免戳', () => {
    projectStore.toggleRoutineExcused('r1', TODAY)
    expect(get('r1').excused_date).toBe(TODAY)
    projectStore.toggleRoutineDone('r1', TODAY)
    expect(get('r1').completed_date).toBe(TODAY)
    expect(get('r1').excused_date).toBeUndefined()
  })

  it('取消勾選（同一日再點）→ 兩戳皆無', () => {
    projectStore.toggleRoutineDone('r1', TODAY)  // 取消今日勾
    expect(get('r1').completed_date).toBeUndefined()
    expect(get('r1').excused_date).toBeUndefined()
  })

  it('蓋今日勾選不動歷史豁免戳（r3 已無戳；用 r4 歷史戳驗證）', () => {
    // r4 現在有 excused=TODAY + completed=HIST（前段測試結果）
    projectStore.toggleRoutineDone('r4', TODAY)
    expect(get('r4').completed_date).toBe(TODAY)
    expect(get('r4').excused_date).toBeUndefined()   // 今日豁免戳被清
  })
})
