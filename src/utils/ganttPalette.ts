// ── Gantt 調色盤：純函式，style × theme 四組合 ──
// GanttPage 的 SVG 使用硬編碼 hex（CSS 變數層管不到），此模組依
// data-style（classic/paper）與 dark 回傳表面色。Classic 值锁定為
// 原硬編碼 hex（回归測試保护 → classic 模式零视觉变化）；paper 值與
// index.css 的 token 層對齊（暖紙中性色＋墨藍）。
//
// 語義紅線：狀態黃/橘/綠與里程碑紫在四組合皆相同；今日標記紅保留。
// paper 的 in_progress 內移為墨藍（與 --color-blue-500 paper 重對映一致）；
// paper dark 用較亮墨藍確保深色紙面上的对比。

import type { StyleMode } from './styleMode'

export interface GanttPalette {
  /** 資料列背景（偶數列） */
  rowEven: string
  /** 資料列背景（奇數列） */
  rowOdd: string
  /** 日期表頭底條 */
  headerBg: string
  /** 表頭平日儲存格 */
  headerCellBg: string
  /** 表頭週末儲存格 */
  headerWeekendBg: string
  /** 表頭日期文字 */
  headerText: string
  /** 表頭今日日期文字（語義紅） */
  headerTodayText: string
  /** 網格細線 */
  gridLine: string
  /** 月初格線（較深） */
  gridLineMonthStart: string
  /** 凍結側欄右边框 */
  sidebarBorder: string
  /** 月份标签文字 */
  monthLabel: string
  /** 里程碑（活動）列底色——紫系身份色，隨主题深淺 adaptation */
  milestoneRowBg: string
  /** 里程碑菱形描边（贴合列背景） */
  diamondStroke: string
  /** 拖曳幽靈填充 */
  dragGhostFill: string
  /** 拖曳幽靈描边 */
  dragGhostStroke: string
  /** 拖曳幽靈日期文字 */
  dragGhostText: string
  /** 狀態色（key: preparation/in_progress/waiting/completed/milestone） */
  statusColors: Record<string, string>
}

/** 語義狀態色——黃/橘/綠/紫四組合恒定（紅線） */
const STATUS_CLASSIC: Record<string, string> = {
  preparation: '#FBBF24',
  in_progress: '#3B82F6',
  waiting: '#F97316',
  completed: '#10B981',
  milestone: '#A855F7',
}

/** paper light：進行中內移為墨藍（對齊 --color-blue-500 paper） */
const STATUS_PAPER_LIGHT: Record<string, string> = {
  ...STATUS_CLASSIC,
  in_progress: '#3D5A80',
}

/** paper dark：墨藍調亮（L≈51%）確保深色紙面上 desaturate 後仍可辨 */
const STATUS_PAPER_DARK: Record<string, string> = {
  ...STATUS_CLASSIC,
  in_progress: '#5B7EA6',
}

/** Classic light——锁定原硬編碼值（回归测试保护） */
const CLASSIC_LIGHT: GanttPalette = {
  rowEven: '#ffffff',
  rowOdd: '#fafafa',
  headerBg: '#f9fafb',
  headerCellBg: '#fff',
  headerWeekendBg: '#f3f4f6',
  headerText: '#4b5563',
  headerTodayText: '#ef4444',
  gridLine: '#e5e7eb',
  gridLineMonthStart: '#d1d5db',
  sidebarBorder: '#e5e7eb',
  monthLabel: '#2563eb',
  milestoneRowBg: '#faf5ff',
  diamondStroke: '#ffffff',
  dragGhostFill: '#3b82f6',
  dragGhostStroke: '#2563eb',
  dragGhostText: '#1d4ed8',
  statusColors: STATUS_CLASSIC,
}

/** Classic dark——锁定原硬編碼值（回归测试保护） */
const CLASSIC_DARK: GanttPalette = {
  rowEven: '#1f2937',
  rowOdd: '#111827',
  headerBg: '#1f2937',
  headerCellBg: '#1f2937',
  headerWeekendBg: '#111827',
  headerText: '#9ca3af',
  headerTodayText: '#ef4444',
  gridLine: '#374151',
  gridLineMonthStart: '#4b5563',
  sidebarBorder: '#374151',
  monthLabel: '#60a5fa',
  milestoneRowBg: '#2e1065',
  diamondStroke: '#111827',
  dragGhostFill: '#60a5fa',
  dragGhostStroke: '#2563eb',
  dragGhostText: '#bfdbfe',
  statusColors: STATUS_CLASSIC,
}

/** Paper light——暖紙中性色＋墨藍（對齊 index.css token 層） */
const PAPER_LIGHT: GanttPalette = {
  rowEven: '#fffdf8',
  rowOdd: '#f6f1e6',
  headerBg: '#f4efe3',
  headerCellBg: '#fffdf8',
  headerWeekendBg: '#ece5d4',
  headerText: '#625a4b',
  headerTodayText: '#ef4444',
  gridLine: '#e7dfcf',
  gridLineMonthStart: '#d5cab4',
  sidebarBorder: '#e7dfcf',
  monthLabel: '#33496a',
  milestoneRowBg: '#f2ecf5',
  diamondStroke: '#fffdf8',
  dragGhostFill: '#3d5a80',
  dragGhostStroke: '#2b3d59',
  dragGhostText: '#2b3d59',
  statusColors: STATUS_PAPER_LIGHT,
}

/** Paper dark——夜读紙（暖深紙＋亮墨藍） */
const PAPER_DARK: GanttPalette = {
  rowEven: '#2a251d',
  rowOdd: '#1c1913',
  headerBg: '#2a251d',
  headerCellBg: '#2a251d',
  headerWeekendBg: '#1c1913',
  headerText: '#968d7b',
  headerTodayText: '#ef4444',
  gridLine: '#453f33',
  gridLineMonthStart: '#5d5647',
  sidebarBorder: '#453f33',
  monthLabel: '#8aa5c2',
  milestoneRowBg: '#322052',
  diamondStroke: '#1c1913',
  dragGhostFill: '#8aa5c2',
  dragGhostStroke: '#56789e',
  dragGhostText: '#c5ced9',
  statusColors: STATUS_PAPER_DARK,
}

export function ganttPalette(style: StyleMode, dark: boolean): GanttPalette {
  if (style === 'paper') return dark ? PAPER_DARK : PAPER_LIGHT
  return dark ? CLASSIC_DARK : CLASSIC_LIGHT
}