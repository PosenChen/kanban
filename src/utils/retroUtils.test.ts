import { describe, it, expect } from 'vitest'
import { buildRetroReport } from './retroUtils'
import type { Project, Todo, Milestone, Routine, Topic, LedgerEntry } from '@/types/project'

// 覆盤計算（20261229）：buildRetroReport 為純函式（range/today 注入、不讀牆鐘）。
// 測試日期固定但全部注入——純函式無時間炸彈問題。

const TODAY = '2026-06-15'
const RANGE = { start: '2026-06-01', end: '2026-06-30' }

const T = (o: Partial<Todo>): Todo => ({ id: 't', name: 'todo', sort_order: 0, completed: false, created_at: '', updated_at: '', ...o })
const PJ = (o: Partial<Project>): Project => ({ id: 'p', name: 'proj', description: '', parent_id: null, sort_order: 0, start_date: '2026-06-01', end_date: '2026-06-30', status: 'preparation', tags: [], created_at: '', updated_at: '', ...o })
const M = (o: Partial<Milestone>): Milestone => ({ id: 'm', name: 'act', start_date: '2026-06-01', end_date: '2026-06-01', tags: [], created_at: '', updated_at: '', ...o })
const R = (o: Partial<Routine>): Routine => ({ id: 'r', name: 'routine', weekdays: [], monthDays: [], tags: [], sort_order: 0, created_at: '', updated_at: '', ...o })
const TP = (o: Partial<Topic>): Topic => ({ id: 'tp', title: 'topic', tags: [], status: 'pool', sort_order: 0, added_date: '2026-06-01', created_at: '', updated_at: '', ...o })
const L = (o: Partial<LedgerEntry>): LedgerEntry => ({ id: 'l', date: '2026-06-01', kind: 'expense', amount: 1, category: '餐飲', created_at: '', updated_at: '', ...o })

type Input = Parameters<typeof buildRetroReport>[0]
const baseInput = (over: Partial<Input> = {}): Input => ({
  range: RANGE, today: TODAY, projects: [], todos: [], milestones: [], routines: [], topics: [], ledger: [], ...over,
})

// ── 主 fixture（各類資料齊全，预期数字见各测试）──
const mainTodos = [
  T({ id: 't1', name: '準時完成', due_date: '2026-06-05', completed: true, completed_date: '2026-06-05' }),
  T({ id: 't2', name: '延遲完成', due_date: '2026-06-06', completed: true, completed_date: '2026-06-09' }),
  T({ id: 't3', name: '逾期未結', due_date: '2026-06-10', completed: false }),
  T({ id: 't4', name: '未來到期', due_date: '2026-06-20', completed: false }),
  T({ id: 't5', name: '無到期日完成', completed: true, completed_date: '2026-06-12' }),
  T({ id: 't6', name: '期間外完成', due_date: '2026-05-20', completed: true, completed_date: '2026-05-21' }),
  T({ id: 't7', name: '期間外到期', due_date: '2026-07-10', completed: false }),
]
const mainProjects = [
  PJ({ id: 'p1', name: '準時完工', start_date: '2026-06-01', end_date: '2026-06-30', status: 'completed', actual_end_date: '2026-06-28' }),
  PJ({ id: 'p2', name: '延遲完工', start_date: '2026-06-01', end_date: '2026-06-15', status: 'completed', actual_end_date: '2026-06-20' }),
  PJ({ id: 'p3', name: '期間外完成', start_date: '2026-05-01', end_date: '2026-05-20', status: 'completed', actual_end_date: '2026-05-18' }),
  PJ({ id: 'p4', name: '進行中', start_date: '2026-06-10', end_date: '2026-07-10', status: 'in_progress' }),
  PJ({ id: 'p5', name: '完成無實際日', start_date: '2026-06-05', end_date: '2026-06-08', status: 'completed' }),
  PJ({ id: 'p6', name: '未動工', start_date: '2026-06-01', end_date: '2026-06-30', status: 'preparation' }),
]

describe('buildRetroReport — 待辦', () => {
  it('到期/完成計數與完成率、準時率', () => {
    const r = buildRetroReport(baseInput({ todos: mainTodos }))
    expect(r.todos.dueInRange).toBe(4)        // t1-t4（t5 無到期日、t6/t7 期間外）
    expect(r.todos.completedInRange).toBe(3)  // t1、t2、t5
    expect(r.todos.onTime).toBe(1)            // t1
    expect(r.todos.late).toBe(1)              // t2
    expect(r.todos.completionRate).toBe(75)   // 3/4
    expect(r.todos.onTimeRate).toBe(50)       // 1/2
  })

  it('逾期未結：到期日已过且未完成（t3；t4 未來到期不計）', () => {
    const r = buildRetroReport(baseInput({ todos: mainTodos }))
    expect(r.todos.openOverdue).toBe(1)
  })

  it('分母為 0 → 比率 0、不 NaN', () => {
    const r = buildRetroReport(baseInput())
    expect(r.todos.completionRate).toBe(0)
    expect(r.todos.onTimeRate).toBe(0)
    expect(Number.isNaN(r.todos.completionRate)).toBe(false)
  })

  it('todoDetails：狀態分組與排序（逾期未結→延遲→準時→未結→無到期完成）', () => {
    const r = buildRetroReport(baseInput({ todos: mainTodos }))
    const byName = Object.fromEntries(r.todoDetails.map(d => [d.name, d.state]))
    expect(byName).toEqual({
      '準時完成': 'ontime', '延遲完成': 'late', '逾期未結': 'open-overdue',
      '未來到期': 'open', '無到期日完成': 'done-no-due',
    })
    expect(r.todoDetails).toHaveLength(5)  // t6/t7 期間外不列入
    expect(r.todoDetails[0].name).toBe('逾期未結')  // 可行動的最優先
  })
})

describe('buildRetroReport — 專案', () => {
  it('活躍/完成計數（重疊定義＋actual_end 或 status+end 兩路完成判定）', () => {
    const r = buildRetroReport(baseInput({ projects: mainProjects }))
    expect(r.projects.activeInRange).toBe(5)  // p1,p2,p4,p5,p6（p3 全期間外）
    expect(r.projects.completedInRange).toBe(3)  // p1,p2（actual在期間內）、p5（status+end）
  })

  it('準時/延遲與平均延遲天數（只算有 actual_end 的完成件）', () => {
    const r = buildRetroReport(baseInput({ projects: mainProjects }))
    expect(r.projects.onTime).toBe(1)       // p1（-2天）
    expect(r.projects.delayed).toBe(1)      // p2（+5天）
    expect(r.projects.avgDelayDays).toBe(5) // 只有 p2 延遲
  })

  it('無延遲 → avgDelayDays 0', () => {
    const r = buildRetroReport(baseInput({ projects: [PJ({ id: 'x', status: 'completed', actual_end_date: '2026-06-01', end_date: '2026-06-30', start_date: '2026-06-01' })] }))
    expect(r.projects.avgDelayDays).toBe(0)
    expect(r.projects.onTime).toBe(1)
    expect(r.projects.delayed).toBe(0)
  })

  it('stillOpen：活躍但未完成（p4、p6）', () => {
    const r = buildRetroReport(baseInput({ projects: mainProjects }))
    expect(r.projects.stillOpen).toBe(2)
  })

  it('projectDetails：狀態與延遲天數（p3 期間外不列入）', () => {
    const r = buildRetroReport(baseInput({ projects: mainProjects }))
    expect(r.projectDetails).toHaveLength(5)
    const p2 = r.projectDetails.find(d => d.name === '延遲完工')!
    expect(p2.state).toBe('delayed')
    expect(p2.delayDays).toBe(5)
    const p1 = r.projectDetails.find(d => d.name === '準時完工')!
    expect(p1.state).toBe('completed')
    expect(p1.delayDays).toBe(-2)
    const p5 = r.projectDetails.find(d => d.name === '完成無實際日')!
    expect(p5.state).toBe('completed')
    expect(p5.delayDays).toBeNull()
    expect(r.projectDetails[0].state).toBe('delayed')  // 延遲最優先
  })
})

describe('buildRetroReport — 其他類別', () => {
  it('活動檔期重疊計數', () => {
    const r = buildRetroReport(baseInput({
      milestones: [
        M({ id: 'm1', start_date: '2026-06-05', end_date: '2026-06-07' }),
        M({ id: 'm2', start_date: '2026-05-01', end_date: '2026-05-31' }),
        M({ id: 'm3', start_date: '2026-06-28', end_date: '2026-07-05' }),  // 跨界重疊
      ],
    }))
    expect(r.milestones.countInRange).toBe(2)
  })

  it('流水帳：期間內勾選數與豁免數（只有最後戳記日，下限估計）', () => {
    const r = buildRetroReport(baseInput({
      routines: [
        R({ id: 'r1', completed_date: '2026-06-10' }),
        R({ id: 'r2', completed_date: '2026-05-31' }),   // 期間外
        R({ id: 'r4', excused_date: '2026-06-15' }),     // 期間內豁免
        R({ id: 'r5', excused_date: '2026-05-20' }),     // 期間外豁免
        R({ id: 'r3' }),
      ],
    }))
    expect(r.routines.checkedInRange).toBe(1)
    expect(r.routines.excusedInRange).toBe(1)
  })

  it('選題：入庫/交卷計數', () => {
    const r = buildRetroReport(baseInput({
      topics: [
        TP({ id: 'tp1', added_date: '2026-06-02', status: 'done', done_date: '2026-06-12' }),
        TP({ id: 'tp2', added_date: '2026-05-20' }),
        TP({ id: 'tp3', added_date: '2026-06-20' }),
      ],
    }))
    expect(r.topics.added).toBe(2)
    expect(r.topics.submitted).toBe(1)
  })

  it('記帳：期間收支與筆數（round2）', () => {
    const r = buildRetroReport(baseInput({
      ledger: [
        L({ id: 'l1', date: '2026-06-03', kind: 'income', amount: 1000.5 }),
        L({ id: 'l2', date: '2026-06-04', kind: 'expense', amount: 200.25 }),
        L({ id: 'l3', date: '2026-06-04', kind: 'expense', amount: 0.5 }),
        L({ id: 'l4', date: '2026-05-31', kind: 'expense', amount: 999 }),
      ],
    }))
    expect(r.ledger).toEqual({ income: 1000.5, expense: 200.75, entries: 3 })
  })
})

describe('buildRetroReport — 自動觀察（明文規則）', () => {
  it('主 fixture：平均延遲≥3天＋逾期未結 → 恰好兩條 warn', () => {
    const r = buildRetroReport(baseInput({
      todos: mainTodos, projects: mainProjects,
      milestones: [M({ id: 'm1', start_date: '2026-06-10', end_date: '2026-06-12' })],
    }))
    expect(r.observations).toHaveLength(2)
    expect(r.observations.every(o => o.severity === 'warn')).toBe(true)
    expect(r.observations.some(o => o.text.includes('延遲'))).toBe(true)
    expect(r.observations.some(o => o.text.includes('逾期'))).toBe(true)
  })

  it('完成率≥80 → good', () => {
    const todos = [
      T({ id: 'a', due_date: '2026-06-05', completed: true, completed_date: '2026-06-05' }),
      T({ id: 'b', due_date: '2026-06-06', completed: true, completed_date: '2026-06-06' }),
      T({ id: 'c', due_date: '2026-06-07', completed: true, completed_date: '2026-06-07' }),
      T({ id: 'd', due_date: '2026-06-08', completed: true, completed_date: '2026-06-08' }),
      T({ id: 'e', due_date: '2026-06-20', completed: false }),  // 未來到期，不觸發逾期 warn
    ]
    const r = buildRetroReport(baseInput({ todos }))
    expect(r.todos.completionRate).toBe(80)
    expect(r.observations.some(o => o.severity === 'good' && o.text.includes('80%'))).toBe(true)
  })

  it('完成率<50 且到期≥5 → warn', () => {
    const todos = Array.from({ length: 5 }, (_, i) => T({ id: `d${i}`, due_date: `2026-06-0${i + 1}`, completed: i < 2, completed_date: i < 2 ? '2026-06-01' : undefined }))
    const r = buildRetroReport(baseInput({ todos }))
    expect(r.todos.completionRate).toBe(40)
    expect(r.observations.some(o => o.severity === 'warn' && o.text.includes('完成率'))).toBe(true)
  })

  it('空期間：三類無記錄 → info、其餘歸零不拋錯', () => {
    const r = buildRetroReport(baseInput())
    const infos = r.observations.filter(o => o.severity === 'info')
    expect(infos).toHaveLength(3)  // 待辦／專案／活動
    expect(r.todos.completionRate).toBe(0)
    expect(r.ledger.entries).toBe(0)
  })
})
// ── buildRetroMarkdown：匯出檔組裝（交 Hermes 覆盤用）──
import { buildRetroMarkdown } from './retroUtils'

const rawFixture = {
  projects: mainProjects, todos: mainTodos,
  milestones: [M({ id: 'm1', start_date: '2026-06-10', end_date: '2026-06-12' })],
  routines: [R({ id: 'r1', completed_date: '2026-06-10' })],
  topics: [TP({ id: 'tp1', added_date: '2026-06-02', status: 'done', done_date: '2026-06-12' })],
  ledger: [L({ id: 'l1', date: '2026-06-03', kind: 'income', amount: 1000.5 }), L({ id: 'l2', date: '2026-06-04', kind: 'expense', amount: 200 })],
}

describe('buildRetroMarkdown', () => {
  const md = buildRetroMarkdown(
    buildRetroReport(baseInput({ ...rawFixture })),
    rawFixture,
  )

  it('含期間標題、產生日期與總覽關鍵數字', () => {
    expect(md).toContain('2026-06-01 ～ 2026-06-30')
    expect(md).toContain('2026-06-15')
    expect(md).toContain('75%')   // 完成率
    expect(md).toContain('50%')   // 準時率
    expect(md).toContain('800.5') // 淨額 1000.5 − 200
  })

  it('待辦明細分組：準時/延遲/逾期未結各自成節、含日期', () => {
    expect(md).toContain('### ✅ 準時完成')
    expect(md).toContain('### ⏰ 延遲完成')
    expect(md).toContain('### 🔴 逾期未結')
    expect(md).toContain('準時完成')
    expect(md).toContain('2026-06-05')  // 到期日出現
  })

  it('專案明細表含計劃vs實際與延遲天數', () => {
    expect(md).toContain('## 專案執行')
    expect(md).toContain('延遲完工')
    expect(md).toContain('+5')  // 延遲天數
  })

  it('自動觀察逐條列出、severity 前綴 ✅/⚠️/ℹ️', () => {
    expect(md).toContain('## 自動觀察')
    expect(md).toContain('⚠️')  // 主 fixture 有兩條 warn
  })

  it('檔尾含資料附錄（可解析 JSON）與固定覆盤請求提示詞', () => {
    expect(md).toContain('## 資料附錄')
    expect(md).toContain('## 覆盤請求')
    expect(md).toContain('3–5 條具體可執行建議')
    const jsonMatch = md.match(/## 資料附錄\n\n```json\n([\s\S]*?)\n```/)
    expect(jsonMatch).not.toBeNull()
    const parsed = JSON.parse(jsonMatch![1])
    expect(parsed.todos).toHaveLength(7)
    expect(parsed.projects).toHaveLength(6)
  })

  it('流水帳節標註「下限估計」限制', () => {
    expect(md).toContain('下限估計')
  })

  it('空報告仍產出合法 Markdown 不拋錯', () => {
    const empty = buildRetroMarkdown(buildRetroReport(baseInput()), { projects: [], todos: [], milestones: [], routines: [], topics: [], ledger: [] })
    expect(empty).toContain('# 覆盤報告')
    expect(empty).toContain('## 覆盤請求')
  })
})
