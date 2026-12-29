import { describe, it, expect } from 'vitest'
import { ganttPalette } from './ganttPalette'

// 紅線測試：狀態語義色（黃/橘/綠/紫）與今日紅在四組合恒定；
// classic 值锁定原硬編碼 hex（回归保护 → classic 零视觉变化）。

const COMBOS = [
  ['classic', false],
  ['classic', true],
  ['paper', false],
  ['paper', true],
] as const

describe('ganttPalette', () => {
  it('classic light 锁定原硬編碼值（回归保护）', () => {
    const p = ganttPalette('classic', false)
    expect(p.rowEven).toBe('#ffffff')
    expect(p.rowOdd).toBe('#fafafa')
    expect(p.headerBg).toBe('#f9fafb')
    expect(p.headerCellBg).toBe('#fff')
    expect(p.headerWeekendBg).toBe('#f3f4f6')
    expect(p.headerText).toBe('#4b5563')
    expect(p.gridLine).toBe('#e5e7eb')
    expect(p.gridLineMonthStart).toBe('#d1d5db')
    expect(p.sidebarBorder).toBe('#e5e7eb')
    expect(p.monthLabel).toBe('#2563eb')
    expect(p.milestoneRowBg).toBe('#faf5ff')
    expect(p.diamondStroke).toBe('#ffffff')
    expect(p.dragGhostFill).toBe('#3b82f6')
    expect(p.dragGhostStroke).toBe('#2563eb')
    expect(p.dragGhostText).toBe('#1d4ed8')
    expect(p.statusColors).toEqual({
      preparation: '#FBBF24',
      in_progress: '#3B82F6',
      waiting: '#F97316',
      completed: '#10B981',
      milestone: '#A855F7',
    })
  })

  it('classic dark 锁定原硬編碼值（回归保护）', () => {
    const p = ganttPalette('classic', true)
    expect(p.rowEven).toBe('#1f2937')
    expect(p.rowOdd).toBe('#111827')
    expect(p.headerBg).toBe('#1f2937')
    expect(p.headerText).toBe('#9ca3af')
    expect(p.gridLine).toBe('#374151')
    expect(p.gridLineMonthStart).toBe('#4b5563')
    expect(p.sidebarBorder).toBe('#374151')
    expect(p.monthLabel).toBe('#60a5fa')
    expect(p.diamondStroke).toBe('#111827')
    expect(p.dragGhostFill).toBe('#60a5fa')
    expect(p.dragGhostText).toBe('#bfdbfe')
    expect(p.statusColors.in_progress).toBe('#3B82F6')
  })

  it('paper 兩組合與 classic 不同（换肤生效）', () => {
    const cl = ganttPalette('classic', false)
    const pl = ganttPalette('paper', false)
    const cd = ganttPalette('classic', true)
    const pd = ganttPalette('paper', true)
    expect(pl.rowEven).not.toBe(cl.rowEven)
    expect(pl.headerBg).not.toBe(cl.headerBg)
    expect(pl.monthLabel).not.toBe(cl.monthLabel)
    expect(pd.rowEven).not.toBe(cd.rowEven)
    expect(pd.rowEven).not.toBe(pl.rowEven) // dark≠light
  })

  it('狀態語義色紅線：黃/橘/綠/紫四組合恒定', () => {
    for (const [style, dark] of COMBOS) {
      const s = ganttPalette(style, dark).statusColors
      expect(s.preparation).toBe('#FBBF24') // 黃＝準備中
      expect(s.waiting).toBe('#F97316') // 橘＝等待中
      expect(s.completed).toBe('#10B981') // 綠＝已完成
      expect(s.milestone).toBe('#A855F7') // 紫＝里程碑
    }
  })

  it('進行中＝藍系：classic 電子藍、paper 墨藍（語義保持、色相內移）', () => {
    expect(ganttPalette('classic', false).statusColors.in_progress).toBe('#3B82F6')
    expect(ganttPalette('classic', true).statusColors.in_progress).toBe('#3B82F6')
    expect(ganttPalette('paper', false).statusColors.in_progress).toBe('#3D5A80')
    expect(ganttPalette('paper', true).statusColors.in_progress).toBe('#5B7EA6')
  })

  it('今日標記紅四組合恒定', () => {
    for (const [style, dark] of COMBOS) {
      expect(ganttPalette(style, dark).headerTodayText).toBe('#ef4444')
    }
  })

  it('四組合所有欄位皆為非空 hex（无 undefined 漏接）', () => {
    const hexRe = /^#[0-9a-fA-F]{3,8}$/
    for (const [style, dark] of COMBOS) {
      const p = ganttPalette(style, dark)
      for (const [key, val] of Object.entries(p)) {
        if (key === 'statusColors') {
          for (const [sk, sv] of Object.entries(val)) {
            expect(sv, `${style}/${dark} statusColors.${sk}`).toMatch(hexRe)
          }
        } else {
          expect(val, `${style}/${dark} ${key}`).toMatch(hexRe)
        }
      }
    }
  })
})