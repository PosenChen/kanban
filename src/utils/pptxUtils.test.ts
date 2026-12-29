import { describe, it, expect } from 'vitest'
import { buildReportModel, renderReportPptx, ROWS_PER_SLIDE } from './pptxUtils'
import type { Project } from '@/types/project'

// PowerPoint 報告匯出測試（20261228 向長官報告需求）：
// buildReportModel 為純函式（日期注入、可單測）；renderReportPptx 為整合測試（真實產檔、驗 PK magic）。

const P = (o: Partial<Project>): Project => ({
  id: 'p1', name: 'n', description: '', parent_id: null, sort_order: 0,
  start_date: '2026-01-01', end_date: '2026-01-31', status: 'preparation',
  priority: 'medium', tags: [], progress: 0, created_at: '', updated_at: '', ...o,
})

const tree: Project[] = [
  P({ id: 'r', name: '年度採購', start_date: '2026-03-01', end_date: '2026-03-31', status: 'in_progress', progress: 60 }),
  P({ id: 'c1', parent_id: 'r', name: '發包', start_date: '2026-03-05', end_date: '2026-03-10', status: 'completed', progress: 100 }),
  P({ id: 'c2', parent_id: 'c1', name: '核可', start_date: '2026-03-08', end_date: '2026-03-09', status: 'in_progress', progress: 50 }),
  P({ id: 'c3', parent_id: 'r', name: '比價', start_date: '2026-03-02', end_date: '2026-03-28', status: 'waiting', progress: 20 }),
  P({ id: 'c4', parent_id: 'r', name: '驗收', start_date: '2026-03-20', end_date: '2026-03-25', status: 'preparation', progress: 0 }),
]

describe('buildReportModel', () => {
  it('rows 依開始日期排序、名稱依深度縮排', () => {
    const m = buildReportModel(tree[0], tree, new Date(2026, 11, 28))
    expect(m.rows.map(r => r.name)).toEqual(['年度採購', '　比價', '　發包', '　　核可', '　驗收'])
  })

  it('統計：各狀態計數與平均進度', () => {
    const m = buildReportModel(tree[0], tree, new Date(2026, 11, 28))
    expect(m.stats).toEqual({ total: 5, completed: 1, inProgress: 2, waiting: 1, preparation: 1, avgProgress: 46 })
  })

  it('期間與產生日期標籤', () => {
    const m = buildReportModel(tree[0], tree, new Date(2026, 11, 28))
    expect(m.periodLabel).toBe('2026-03-01 ～ 2026-03-31')
    expect(m.generatedLabel).toBe('2026-12-28')
  })

  it('rowChunks 每頁不超過 ROWS_PER_SLIDE、總數守恒', () => {
    const many: Project[] = [
      P({ id: 'r2', name: 'r2', start_date: '2026-04-01' }),
      ...Array.from({ length: 29 }, (_, i) =>
        P({ id: `x${i}`, name: `x${i}`, start_date: `2026-05-${String(i + 1).padStart(2, '0')}`, parent_id: i % 2 ? 'r2' : null })),
    ]
    const m = buildReportModel(many[0], many, new Date(2026, 11, 28))
    expect(m.rowChunks.length).toBe(Math.ceil(30 / ROWS_PER_SLIDE))
    expect(m.rowChunks.flat().length).toBe(30)
    m.rowChunks.forEach(c => expect(c.length).toBeLessThanOrEqual(ROWS_PER_SLIDE))
  })

  it('completedItems 依結束日期降序（最新成果先）', () => {
    const m = buildReportModel(tree[0], tree, new Date())
    expect(m.completedItems.map(c => c.name)).toEqual(['　發包'])
    const t2 = [
      P({ id: 'a', name: 'a', status: 'completed', end_date: '2026-02-01' }),
      P({ id: 'b', name: 'b', status: 'completed', end_date: '2026-05-01' }),
    ]
    const m2 = buildReportModel(t2[0], t2, new Date())
    expect(m2.completedItems.map(c => c.name)).toEqual(['b', 'a'])
  })
})

describe('renderReportPptx（整合：真實 pptxgenjs 產檔）', () => {
  it('產出有效 pptx（PK magic、合理體積）', async () => {
    const m = buildReportModel(tree[0], tree, new Date(2026, 11, 28))
    const blob = await renderReportPptx(m)
    const buf = Buffer.from(await blob.arrayBuffer())
    expect(buf.subarray(0, 2).toString()).toBe('PK')
    expect(buf.length).toBeGreaterThan(5000)
  }, 20000)

  it('僅根專案（無子項、無已完成項）仍產出有效檔', async () => {
    const m = buildReportModel(tree[0], [tree[0]], new Date(2026, 11, 28))
    const blob = await renderReportPptx(m)
    const buf = Buffer.from(await blob.arrayBuffer())
    expect(buf.subarray(0, 2).toString()).toBe('PK')
  }, 20000)
})