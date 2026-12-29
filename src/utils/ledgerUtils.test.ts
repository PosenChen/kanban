import { describe, it, expect } from 'vitest'
import { monthKeyOf, round2, sumMonth, categoryBreakdown, topNoteSuggestions, mergeNoteSuggestions } from '@/utils/ledgerUtils'
import type { LedgerEntry } from '@/types/project'

const now = '2026-09-02T00:00:00.000Z'
const e = (id: string, date: string, kind: 'income' | 'expense', amount: number, category: string): LedgerEntry =>
  ({ id, date, kind, amount, category, created_at: now, updated_at: now })

const entries = [
  e('1', '2026-09-01', 'income', 50000, '工資'),
  e('2', '2026-09-03', 'expense', 250.5, '餐飲'),
  e('3', '2026-09-03', 'expense', 100, '餐飲'),
  e('4', '2026-08-20', 'expense', 500, '訂閱'),
]

describe('monthKeyOf', () => {
  it('slices YYYY-MM', () => expect(monthKeyOf('2026-09-03')).toBe('2026-09'))
})

describe('round2', () => {
  it('0.1+0.2 → 0.3', () => expect(round2(0.1 + 0.2)).toBe(0.3))
})

describe('sumMonth', () => {
  it('totals income/expense/net for a month', () => {
    expect(sumMonth(entries, '2026-09')).toEqual({ income: 50000, expense: 350.5, net: 49649.5 })
  })
  it('empty month → zeros', () => {
    expect(sumMonth(entries, '2026-07')).toEqual({ income: 0, expense: 0, net: 0 })
  })
})

describe('categoryBreakdown', () => {
  it('expense-only, sorted desc by total', () => {
    expect(categoryBreakdown(entries, '2026-09')).toEqual([
      { category: '餐飲', total: 350.5 },
    ])
    expect(categoryBreakdown(entries, '2026-08')).toEqual([
      { category: '訂閱', total: 500 },
    ])
  })
})

// ── 備註快速候選（20261229 輸入效率需求）──
const withNote = (id: string, date: string, note?: string): LedgerEntry =>
  ({ ...e(id, date, 'expense', 100, '餐飲'), note })

describe('topNoteSuggestions', () => {
  it('依使用次數聚合備註、同次數以最近使用日期優先', () => {
    const list = [
      withNote('1', '2026-09-01', '午餐'),
      withNote('2', '2026-09-02', '午餐'),
      withNote('3', '2026-09-05', '交通費'),
      withNote('4', '2026-08-01', '午餐'),   // 第3次但最舊
      withNote('5', '2026-09-10', '辦公用品'),
    ]
    // 午餐(3次)第一；交通費與辦公用品同為1次 → 最近使用（09-10）優先
    expect(topNoteSuggestions(list, 8)).toEqual(['午餐', '辦公用品', '交通費'])
  })

  it('忽略空備註與純空白、去重', () => {
    const list = [
      withNote('1', '2026-09-01', '午餐'),
      withNote('2', '2026-09-02', '  '),
      withNote('3', '2026-09-03', undefined),
      withNote('4', '2026-09-04', '午餐'),
    ]
    expect(topNoteSuggestions(list, 8)).toEqual(['午餐'])
  })

  it('limit 截斷、無備註回空陣列', () => {
    const list = [withNote('1', '2026-09-01', 'A'), withNote('2', '2026-09-02', 'B'), withNote('3', '2026-09-03', 'C')]
    // 同次數（各1次）以日期新→舊：C(09-03)、B(09-02) 優先於 A
    expect(topNoteSuggestions(list, 2)).toEqual(['C', 'B'])
    expect(topNoteSuggestions([], 8)).toEqual([])
  })
})

describe('mergeNoteSuggestions', () => {
  it('手動預設優先、自動建議補位、去重、总量受 limit', () => {
    const manual = ['固定備註', '午餐']
    const auto = ['午餐', '交通費', '娛樂', '其他']
    expect(mergeNoteSuggestions(manual, auto, 10)).toEqual(['固定備註', '午餐', '交通費', '娛樂', '其他'])
    expect(mergeNoteSuggestions(manual, auto, 3)).toEqual(['固定備註', '午餐', '交通費'])
  })

  it('空輸入回空陣列', () => {
    expect(mergeNoteSuggestions([], [], 10)).toEqual([])
  })
})
