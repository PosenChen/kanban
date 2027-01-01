// ── 子專案模板（20270101）──
// 專案詳情頁「＋新增子專案」選單的可重複子專案形狀（名稱／說明／工期／狀態／標籤）。
// 屬個人偏好（同 tagPresets）：純本地 localStorage（kanban_subproject_templates）、不上 GitHub。
// 日期語意與 JSON 模板匯入一致：建立時以今日為起點重錨定、保留相對工期。

import type { Project, SubProjectTemplate } from '@/types/project'
import { getDaysDiff, addDays } from '@/utils/dateUtils'

const STORAGE_KEY = 'kanban_subproject_templates'

/** 含首尾的工期天數：1/1–1/15 = 15 天、同日 = 1 天（異常輸入夾到最小 1） */
export function inclusiveDays(start: string, end: string): number {
  return Math.max(1, getDaysDiff(start, end) + 1)
}

/** 由現有專案抽取模板欄位（純函式；工期採含首日語意） */
export function templateFromProject(p: Project): Omit<SubProjectTemplate, 'id' | 'created_at' | 'updated_at'> {
  return {
    name: p.name,
    description: p.description,
    duration_days: inclusiveDays(p.start_date, p.end_date),
    status: p.status,
    tags: [...p.tags],
  }
}

/** 模板＋起始日 → 起訖日（end = start + duration − 1，含首日；純函式） */
export function datesFromTemplate(
  t: Pick<SubProjectTemplate, 'duration_days'>,
  startDate: string,
): { start_date: string; end_date: string } {
  const duration = Math.max(1, Math.floor(t.duration_days) || 1)
  return { start_date: startDate, end_date: addDays(startDate, duration - 1) }
}

export function getSubProjectTemplates(): SubProjectTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? (list as SubProjectTemplate[]) : []
  } catch {
    return []
  }
}

function save(list: SubProjectTemplate[]): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)) } catch { /* ignore */ }
}

/** 新增模板（工期夾到 ≥1 整數；回傳含 id/時間戳的完整物件） */
export function addSubProjectTemplate(data: Omit<SubProjectTemplate, 'id' | 'created_at' | 'updated_at'>): SubProjectTemplate {
  const now = new Date().toISOString()
  const t: SubProjectTemplate = {
    ...data,
    duration_days: Math.max(1, Math.floor(data.duration_days) || 1),
    id: `st${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`,
    created_at: now,
    updated_at: now,
  }
  save([...getSubProjectTemplates(), t])
  return t
}

/** 更新模板（工期同夾 ≥1；updated_at 刷新） */
export function updateSubProjectTemplate(
  id: string,
  updates: Partial<Omit<SubProjectTemplate, 'id' | 'created_at' | 'updated_at'>>,
): SubProjectTemplate | undefined {
  const list = getSubProjectTemplates()
  const idx = list.findIndex(t => t.id === id)
  if (idx === -1) return undefined
  const updated: SubProjectTemplate = {
    ...list[idx],
    ...updates,
    duration_days: Math.max(1, Math.floor(updates.duration_days ?? list[idx].duration_days) || 1),
    updated_at: new Date().toISOString(),
  }
  const next = [...list]
  next[idx] = updated
  save(next)
  return updated
}

/** 刪除模板（回傳是否真的刪到） */
export function removeSubProjectTemplate(id: string): boolean {
  const list = getSubProjectTemplates()
  const next = list.filter(t => t.id !== id)
  if (next.length === list.length) return false
  save(next)
  return true
}
