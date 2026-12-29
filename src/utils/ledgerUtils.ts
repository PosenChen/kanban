import type { LedgerEntry } from '@/types/project'

/** YYYY-MM-DD → YYYY-MM */
export function monthKeyOf(dateStr: string): string {
  return dateStr.slice(0, 7)
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export interface MonthTotals { income: number; expense: number; net: number }

export function sumMonth(entries: LedgerEntry[], monthKey: string): MonthTotals {
  let income = 0, expense = 0
  for (const it of entries) {
    if (monthKeyOf(it.date) !== monthKey) continue
    if (it.kind === 'income') income += it.amount
    else expense += it.amount
  }
  return { income: round2(income), expense: round2(expense), net: round2(income - expense) }
}

export interface CategoryTotal { category: string; total: number }

/**
 * 備註快速候選（20261229）：彙總所有紀錄的備註文字，依使用次數聚合；
 * 同次數以最近使用日期優先（新→舊）。忽略空值／純空白。
 */
export function topNoteSuggestions(entries: LedgerEntry[], limit: number): string[] {
  const stats = new Map<string, { count: number; lastDate: string }>()
  for (const it of entries) {
    const note = (it.note ?? '').trim()
    if (!note) continue
    const cur = stats.get(note)
    if (cur) {
      cur.count++
      if (it.date > cur.lastDate) cur.lastDate = it.date
    } else {
      stats.set(note, { count: 1, lastDate: it.date })
    }
  }
  return [...stats.entries()]
    .sort((a, b) => b[1].count - a[1].count || b[1].lastDate.localeCompare(a[1].lastDate))
    .slice(0, limit)
    .map(([note]) => note)
}

/** 手動預設優先、自動建議補位；去重、總量受 limit 截斷 */
export function mergeNoteSuggestions(manual: string[], auto: string[], limit: number): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const t of [...manual, ...auto]) {
    const v = t.trim()
    if (!v || seen.has(v)) continue
    seen.add(v)
    out.push(v)
    if (out.length >= limit) break
  }
  return out
}

/** 指定月份的支出依類別統計，金額由大到小 */
export function categoryBreakdown(entries: LedgerEntry[], monthKey: string): CategoryTotal[] {
  const map = new Map<string, number>()
  for (const it of entries) {
    if (it.kind !== 'expense' || monthKeyOf(it.date) !== monthKey) continue
    map.set(it.category, round2((map.get(it.category) ?? 0) + it.amount))
  }
  return [...map.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
}
