import { describe, it, expect, beforeAll } from 'vitest'

// completed_date 蓋戳回歸測試（20261228 今日儀表板 P0）：
// updateTodo 在標記完成時自動蓋 completed_date = 今天、取消完成時清除；
// addTodo 通過 due_date（可選欄位，spread 直接帶入）。
// 日期斷言相對於「測試執行當下的 todayStr()」，不嵌死日期（避免時間炸彈）。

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

const now = '2026-09-02T00:00:00.000Z'
const mkTodo = (id: string, extra: Record<string, unknown> = {}) => ({
  id, name: id, priority: 'medium' as const, sort_order: 0, completed: false,
  created_at: now, updated_at: now, ...extra,
})

let projectStore: typeof import('@/data/localStorageStore')['projectStore']
let todayStr: (d?: Date) => string

beforeAll(async () => {
  installShim()
  localStorage.setItem('kanban_todos', JSON.stringify([
    mkTodo('t1'), mkTodo('t2'), mkTodo('t3'),
  ]))
  projectStore = (await import('@/data/localStorageStore')).projectStore
  ;({ todayStr } = await import('@/utils/routineUtils'))
})

const findTodo = (id: string) => projectStore.getTodos().find(t => t.id === id)

describe('updateTodo completed_date 自動蓋戳', () => {
  it('標記完成 → 蓋 completed_date 為今天', () => {
    projectStore.updateTodo('t1', { completed: true })
    expect(findTodo('t1')!.completed).toBe(true)
    expect(findTodo('t1')!.completed_date).toBe(todayStr())
  })

  it('取消完成 → 清除 completed_date', () => {
    projectStore.updateTodo('t1', { completed: true })
    projectStore.updateTodo('t1', { completed: false })
    expect(findTodo('t1')!.completed_date).toBeUndefined()
  })

  it('未觸碰 completed 的更新不動 completed_date', () => {
    projectStore.updateTodo('t2', { completed: true })
    const stamped = findTodo('t2')!.completed_date
    projectStore.updateTodo('t2', { name: 'rename' })
    expect(findTodo('t2')!.completed_date).toBe(stamped)
    expect(findTodo('t2')!.name).toBe('rename')
  })
})

describe('addTodo due_date 通過', () => {
  it('due_date 原樣存入', () => {
    const t = projectStore.addTodo({ name: 'withDue', priority: 'high', completed: false, due_date: '2026-12-28' })
    expect(findTodo(t.id)!.due_date).toBe('2026-12-28')
  })

  it('無 due_date → undefined（不蓋今天）', () => {
    const t = projectStore.addTodo({ name: 'noDue', priority: 'low', completed: false })
    expect(findTodo(t.id)!.due_date).toBeUndefined()
  })
})