import type { Project, ProjectStatus, ProjectPriority } from '@/types/project'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/types/project'
import { sortByStartDate } from '@/utils/exportUtils'
import { dateToStr } from '@/utils/dateUtils'

// PowerPoint 報告匯出（20261228 向長官報告需求）：
// buildReportModel 為純函式（日期注入、可單測）；renderReportPptx 用 pptxgenjs 動態匯入產 Blob。
// 版面：封面 → 執行摘要（統計卡）→ 已完成項目 → 專案明細表（依開始日期排序、分頁）。

export const ROWS_PER_SLIDE = 14
export const DONE_PER_SLIDE = 12

const FONT = 'Microsoft JhengHei'
const NAVY = '1E3A5F'
const ACCENT = '3B82F6'
const INK = '1E293B'
const GRAY = '64748B'
const LIGHT_GRAY = '94A3B8'
const CARD_BG = 'F8FAFC'
const CARD_BORDER = 'E2E8F0'
const ZEBRA = 'F1F5F9'

/** 簡報用狀態色（有別於 UI 的 Tailwind class） */
const STATUS_PPT_COLOR: Record<ProjectStatus, string> = {
  preparation: 'CA8A04',
  waiting: 'C2410C',
  in_progress: '1D4ED8',
  completed: '15803D',
}

export interface ReportRow {
  name: string      // 含深度縮排（全角空格）
  start: string
  end: string
  status: ProjectStatus
  progress: number
  priority: ProjectPriority
}

export interface CompletedItem {
  name: string      // 含深度縮排
  end: string
}

export interface ReportStats {
  total: number
  completed: number
  inProgress: number
  waiting: number
  preparation: number
  avgProgress: number
}

export interface ReportModel {
  title: string            // 根專案名
  subtitle: string         // 「專案進度報告」
  periodLabel: string      // 「2026-03-01 ～ 2026-03-31」
  generatedLabel: string   // 產生日期（YYYY-MM-DD）
  stats: ReportStats
  rows: ReportRow[]        // 依開始日期排序
  rowChunks: ReportRow[][]
  completedItems: CompletedItem[]  // 依結束日期降序（最新成果先）
  completedChunks: CompletedItem[][]
}

/** 深度縮排：往上數到根（與 Word 匯出一致） */
function depthOf(id: string, subtree: Project[]): number {
  let d = 0
  let cur = subtree.find(p => p.id === id)
  while (cur && cur.parent_id) {
    d++
    cur = subtree.find(p => p.id === cur!.parent_id)
  }
  return d
}

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

/** 由根專案＋子樹組裝簡報資料模型（純函式：now 注入、不讀牆鐘） */
export function buildReportModel(root: Project, subtree: Project[], now: Date = new Date()): ReportModel {
  const sorted = sortByStartDate(subtree)
  const rows: ReportRow[] = sorted.map(p => ({
    name: '　'.repeat(depthOf(p.id, subtree)) + p.name,
    start: p.start_date,
    end: p.end_date,
    status: p.status,
    progress: p.progress,
    priority: p.priority,
  }))
  const total = subtree.length
  const completed = subtree.filter(p => p.status === 'completed').length
  const inProgress = subtree.filter(p => p.status === 'in_progress').length
  const waiting = subtree.filter(p => p.status === 'waiting').length
  const preparation = subtree.filter(p => p.status === 'preparation').length
  const avgProgress = total > 0 ? Math.round(subtree.reduce((s, p) => s + p.progress, 0) / total) : 0
  const completedItems: CompletedItem[] = sorted
    .filter(p => p.status === 'completed')
    .map(p => ({ name: '　'.repeat(depthOf(p.id, subtree)) + p.name, end: p.end_date }))
    .sort((a, b) => b.end.localeCompare(a.end))
  return {
    title: root.name,
    subtitle: '專案進度報告',
    periodLabel: `${root.start_date} ～ ${root.end_date}`,
    generatedLabel: dateToStr(now),
    stats: { total, completed, inProgress, waiting, preparation, avgProgress },
    rows,
    rowChunks: chunk(rows, ROWS_PER_SLIDE),
    completedItems,
    completedChunks: chunk(completedItems, DONE_PER_SLIDE),
  }
}

/** 渲染簡報回 Blob（動態匯入 pptxgenjs，不加重主包） */
export async function renderReportPptx(model: ReportModel): Promise<Blob> {
  const PptxGenJS = (await import('pptxgenjs')).default
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE' // 13.33 × 7.5 吋
  pptx.title = `${model.title} ${model.subtitle}`
  pptx.author = '個人專案管理看板'

  const { stats } = model

  // ── 封面 ──
  const cover = pptx.addSlide()
  cover.background = { color: NAVY }
  cover.addShape(pptx.ShapeType.rect, { x: 0.8, y: 1.95, w: 2.0, h: 0.07, fill: { color: ACCENT } })
  cover.addText(model.title, {
    x: 0.8, y: 2.15, w: 11.7, h: 1.3, fontSize: 40, bold: true, color: 'FFFFFF', fontFace: FONT,
  })
  cover.addText(model.subtitle, {
    x: 0.8, y: 3.5, w: 11.7, h: 0.6, fontSize: 22, color: '93C5FD', fontFace: FONT,
  })
  cover.addText([
    { text: `專案期間：${model.periodLabel}`, options: { breakLine: true } },
    { text: `報告產生日期：${model.generatedLabel}`, options: {} },
  ], { x: 0.8, y: 4.5, w: 11.7, h: 1.0, fontSize: 15, color: 'CBD5E1', fontFace: FONT, lineSpacingMultiple: 1.4 })
  cover.addText(
    `共 ${stats.total} 個專案　·　已完成 ${stats.completed}　·　進行中 ${stats.inProgress}　·　平均進度 ${stats.avgProgress}%`,
    { x: 0.8, y: 6.7, w: 11.7, h: 0.4, fontSize: 13, color: LIGHT_GRAY, fontFace: FONT },
  )

  // ── 執行摘要（統計卡）──
  const summary = pptx.addSlide()
  summary.background = { color: 'FFFFFF' }
  summary.addShape(pptx.ShapeType.rect, { x: 0.6, y: 0.62, w: 0.14, h: 0.52, fill: { color: ACCENT } })
  summary.addText('執行摘要', { x: 0.9, y: 0.5, w: 8, h: 0.75, fontSize: 28, bold: true, color: NAVY, fontFace: FONT })
  summary.addText(`${model.title}　·　${model.periodLabel}`, { x: 0.9, y: 1.25, w: 11.8, h: 0.4, fontSize: 13, color: GRAY, fontFace: FONT })

  const cards: { label: string; value: string; color: string; highlight?: boolean }[] = [
    { label: '專案總數', value: String(stats.total), color: NAVY },
    { label: '已完成', value: String(stats.completed), color: STATUS_PPT_COLOR.completed },
    { label: '進行中', value: String(stats.inProgress), color: STATUS_PPT_COLOR.in_progress },
    { label: '等待中', value: String(stats.waiting), color: STATUS_PPT_COLOR.waiting },
    { label: '準備中', value: String(stats.preparation), color: STATUS_PPT_COLOR.preparation },
    { label: '平均進度', value: `${stats.avgProgress}%`, color: 'FFFFFF', highlight: true },
  ]
  const CW = 1.93, GAP = 0.15, CX0 = 0.6, CY = 2.1, CH = 1.9
  cards.forEach((c, i) => {
    const x = CX0 + i * (CW + GAP)
    summary.addShape(pptx.ShapeType.roundRect, {
      x, y: CY, w: CW, h: CH, rectRadius: 0.08,
      fill: { color: c.highlight ? NAVY : CARD_BG },
      line: { color: c.highlight ? NAVY : CARD_BORDER, width: 1 },
    })
    summary.addText([
      { text: c.value, options: { fontSize: 34, bold: true, color: c.highlight ? 'FFFFFF' : c.color, breakLine: true } },
      { text: c.label, options: { fontSize: 13, color: c.highlight ? 'CBD5E1' : GRAY } },
    ], { x: x + 0.05, y: CY + 0.15, w: CW - 0.1, h: CH - 0.3, align: 'center', valign: 'middle', fontFace: FONT, lineSpacingMultiple: 1.3 })
  })

  // 平均進度條
  summary.addText('整體平均進度', { x: 0.6, y: 4.55, w: 4, h: 0.4, fontSize: 14, bold: true, color: INK, fontFace: FONT })
  summary.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 5.05, w: 12.13, h: 0.34, rectRadius: 0.17, fill: { color: 'E2E8F0' }, line: { type: 'none' } })
  const pw = Math.max(0.34, Math.min(12.13, 12.13 * stats.avgProgress / 100))
  summary.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 5.05, w: pw, h: 0.34, rectRadius: 0.17, fill: { color: ACCENT }, line: { type: 'none' } })
  summary.addText(`${stats.avgProgress}%`, { x: 0.7 + pw, y: 4.98, w: 1.2, h: 0.48, fontSize: 14, bold: true, color: ACCENT, fontFace: FONT })
  summary.addText(`已完成 ${stats.completed}／${stats.total} 個專案`, { x: 0.6, y: 5.7, w: 12, h: 0.4, fontSize: 12, color: GRAY, fontFace: FONT })
  summary.slideNumber = { x: 12.55, y: 7.02, w: 0.55, h: 0.35, fontSize: 10, color: LIGHT_GRAY, fontFace: FONT, align: 'right' }

  // ── 已完成項目（向長官報告「做了哪些事」）──
  model.completedChunks.forEach((items, ci) => {
    const s = pptx.addSlide()
    s.background = { color: 'FFFFFF' }
    s.addShape(pptx.ShapeType.rect, { x: 0.6, y: 0.62, w: 0.14, h: 0.52, fill: { color: STATUS_PPT_COLOR.completed } })
    s.addText(`已完成項目${model.completedChunks.length > 1 ? `（${ci + 1}/${model.completedChunks.length}）` : ''}`, {
      x: 0.9, y: 0.5, w: 10, h: 0.75, fontSize: 28, bold: true, color: NAVY, fontFace: FONT,
    })
    items.forEach((it, i) => {
      const y = 1.7 + i * 0.44
      s.addText([
        { text: '✓ ', options: { color: STATUS_PPT_COLOR.completed, bold: true } },
        { text: it.name, options: { color: INK } },
        { text: `　竣工 ${it.end}`, options: { color: LIGHT_GRAY, fontSize: 12 } },
      ], { x: 0.9, y, w: 11.8, h: 0.42, fontSize: 16, fontFace: FONT, valign: 'middle' })
      if (i < items.length - 1) {
        s.addShape(pptx.ShapeType.rect, { x: 0.9, y: y + 0.42, w: 11.8, h: 0.012, fill: { color: CARD_BORDER }, line: { type: 'none' } })
      }
    })
    s.slideNumber = { x: 12.55, y: 7.02, w: 0.55, h: 0.35, fontSize: 10, color: LIGHT_GRAY, fontFace: FONT, align: 'right' }
  })

  // ── 專案明細表（依開始日期排序）──
  model.rowChunks.forEach((rows, ri) => {
    const s = pptx.addSlide()
    s.background = { color: 'FFFFFF' }
    s.addShape(pptx.ShapeType.rect, { x: 0.6, y: 0.62, w: 0.14, h: 0.52, fill: { color: ACCENT } })
    s.addText(`專案明細${model.rowChunks.length > 1 ? `（${ri + 1}/${model.rowChunks.length}）` : ''}`, {
      x: 0.9, y: 0.5, w: 8, h: 0.75, fontSize: 28, bold: true, color: NAVY, fontFace: FONT,
    })
    s.addText('依開始日期排序', { x: 9.0, y: 0.72, w: 3.7, h: 0.4, fontSize: 12, color: LIGHT_GRAY, fontFace: FONT, align: 'right' })

    const header = ['專案', '開始', '結束', '狀態', '進度', '優先級'].map((t, i) => ({
      text: t,
      options: { fill: { color: NAVY }, color: 'FFFFFF', bold: true, align: (i === 0 ? 'left' : 'center') as 'left' | 'center', fontSize: 13 },
    }))
    const body = rows.map((r, idx) => {
      const bg = idx % 2 === 1 ? ZEBRA : 'FFFFFF'
      const cell = (text: string, extra: { align?: 'left' | 'center' | 'right'; bold?: boolean; color?: string } = {}) => ({
        text,
        options: { fill: { color: bg }, color: INK, align: 'center' as const, fontSize: 12, ...extra },
      })
      return [
        cell(r.name, { align: 'left', bold: !r.name.startsWith('　') }),
        cell(r.start),
        cell(r.end),
        cell(STATUS_CONFIG[r.status].label, { color: STATUS_PPT_COLOR[r.status], bold: true }),
        cell(`${r.progress}%`),
        cell(PRIORITY_CONFIG[r.priority].label),
      ]
    })
    s.addTable([header, ...body], {
      x: 0.5, y: 1.55, w: 12.33,
      colW: [5.53, 1.7, 1.7, 1.3, 1.1, 1.0],
      border: { type: 'solid', pt: 0.5, color: CARD_BORDER },
      fontFace: FONT,
      rowH: 0.34,
      valign: 'middle',
      margin: 0.06,
    })
    s.slideNumber = { x: 12.55, y: 7.02, w: 0.55, h: 0.35, fontSize: 10, color: LIGHT_GRAY, fontFace: FONT, align: 'right' }
  })

  return (await pptx.write({ outputType: 'blob' })) as Blob
}