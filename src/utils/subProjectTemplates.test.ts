import { describe, it, expect, beforeEach } from 'vitest'
import {
  inclusiveDays, templateFromProject, datesFromTemplate,
  getSubProjectTemplates, addSubProjectTemplate, updateSubProjectTemplate, removeSubProjectTemplate,
} from './subProjectTemplates'
import type { Project } from '@/types/project'

// 子專案模板測試（20270101）：純函式（工期/日期推導）＋ localStorage CRUD。
// 所有日期皆注入、不讀牆鐘——無時間炸彈。

function installShim() {
  const store = new Map<string, string>()
  ;(globalThis as any).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, v) },
    removeItem: (k: string) => { store.delete(k) },
  }
}

const mkProject = (o: Partial<Project> = {}): Project => ({
  id: 'p1', name: '子專案', description: '說明', parent_id: 'root', sort_order: 0,
  start_date: '2027-03-01', end_date: '2027-03-15', status: 'preparation',
  tags: ['工作', '採購'], created_at: '', updated_at: '', ...o,
})

const tplData = (o: Partial<ReturnType<typeof templateFromProject>> = {}) => ({
  name: '需求訪談', description: '', duration_days: 3, status: 'preparation' as const, tags: [], ...o,
})

beforeEach(installShim)

describe('inclusiveDays（含首尾工期）', () => {
  it('同日 = 1 天；跨日 = 差＋1', () => {
    expect(inclusiveDays('2027-03-01', '2027-03-01')).toBe(1)
    expect(inclusiveDays('2027-03-01', '2027-03-15')).toBe(15)
  })

  it('異常輸入（end < start）夾到最小 1', () => {
    expect(inclusiveDays('2027-03-15', '2027-03-01')).toBe(1)
  })
})

describe('templateFromProject（由現有子專案建立模板）', () => {
  it('抽取名稱/說明/狀態/標籤，工期採含首日語意', () => {
    const t = templateFromProject(mkProject())
    expect(t.name).toBe('子專案')
    expect(t.description).toBe('說明')
    expect(t.duration_days).toBe(15)   // 3/1–3/15 含首尾
    expect(t.status).toBe('preparation')
    expect(t.tags).toEqual(['工作', '採購'])
  })

  it('tags 為複製而非 reference（改模板不影響原專案）', () => {
    const p = mkProject()
    const t = templateFromProject(p)
    t.tags.push('新標籤')
    expect(p.tags).toEqual(['工作', '採購'])
  })
})

describe('datesFromTemplate（模板＋起始日 → 起訖日）', () => {
  it('start=今日、end=start+duration−1（含首日）', () => {
    const d = datesFromTemplate({ duration_days: 1 }, '2027-01-01')
    expect(d).toEqual({ start_date: '2027-01-01', end_date: '2027-01-01' })
    const d7 = datesFromTemplate({ duration_days: 7 }, '2027-01-01')
    expect(d7).toEqual({ start_date: '2027-01-01', end_date: '2027-01-07' })
  })

  it('duration 異常值（0/負數/小數）夾到 ≥1', () => {
    expect(datesFromTemplate({ duration_days: 0 }, '2027-01-01').end_date).toBe('2027-01-01')
    expect(datesFromTemplate({ duration_days: -5 }, '2027-01-01').end_date).toBe('2027-01-01')
    expect(datesFromTemplate({ duration_days: 2.9 }, '2027-01-01').end_date).toBe('2027-01-02')
  })
})

describe('CRUD（localStorage）', () => {
  it('空 → 空陣列；add → 完整物件入庫', () => {
    expect(getSubProjectTemplates()).toEqual([])
    const t = addSubProjectTemplate(tplData())
    expect(t.id).toMatch(/^st/)
    expect(t.created_at).toBeTruthy()
    const list = getSubProjectTemplates()
    expect(list).toHaveLength(1)
    expect(list[0].name).toBe('需求訪談')
  })

  it('add 夾工期：0 → 1', () => {
    const t = addSubProjectTemplate(tplData({ duration_days: 0 }))
    expect(t.duration_days).toBe(1)
  })

  it('update 改欄位＋刷 updated_at；不存在 → undefined', () => {
    const t = addSubProjectTemplate(tplData())
    const u = updateSubProjectTemplate(t.id, { name: '改名', duration_days: 10 })
    expect(u?.name).toBe('改名')
    expect(u?.duration_days).toBe(10)
    expect(getSubProjectTemplates()[0].name).toBe('改名')
    expect(updateSubProjectTemplate('nope', { name: 'x' })).toBeUndefined()
  })

  it('remove：刪到 → true 且列表短了；不存在 → false', () => {
    const t = addSubProjectTemplate(tplData())
    addSubProjectTemplate(tplData({ name: '第二個' }))
    expect(removeSubProjectTemplate(t.id)).toBe(true)
    expect(getSubProjectTemplates()).toHaveLength(1)
    expect(removeSubProjectTemplate('nope')).toBe(false)
  })

  it('損壞 JSON → 空陣列不拋錯', () => {
    localStorage.setItem('kanban_subproject_templates', '{不是JSON')
    expect(getSubProjectTemplates()).toEqual([])
  })
})
