import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { projectStore } from '@/data/localStorageStore'
import { dateToStr, addDays } from '@/utils/dateUtils'
import { buildRetroReport, buildRetroMarkdown, type RetroRange, type TodoDetailState } from '@/utils/retroUtils'
import { downloadBlob } from '@/utils/exportUtils'

// 覆盤頁（20261229）：對選定期間的執行程度做客觀審視。
// 資料來源＝live＋archived 合併（完成的專案 14 天後自動退場，只餵 live 會讓歷史消失）。
// 深度檢討與建議：匯出 Markdown 覆盤檔案交 Hermes agent（或直接在聊天指定期間）。

type RangeKey = 'last7' | 'last30' | 'thisMonth' | 'lastMonth' | 'custom'

const fmt = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`

function monthStartEnd(offset: number): { start: string; end: string } {
  const now = new Date()
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const last = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0)
  return { start: dateToStr(first), end: dateToStr(last) }
}

const RANGE_LABELS: { key: RangeKey; label: string }[] = [
  { key: 'last7', label: '最近7天' },
  { key: 'last30', label: '最近30天' },
  { key: 'thisMonth', label: '本月' },
  { key: 'lastMonth', label: '上月' },
  { key: 'custom', label: '自訂' },
]

const TODO_GROUPS: { title: string; state: TodoDetailState; cls: string }[] = [
  { title: '✅ 準時完成', state: 'ontime', cls: 'text-emerald-600 dark:text-emerald-400' },
  { title: '⏰ 延遲完成', state: 'late', cls: 'text-orange-600 dark:text-orange-400' },
  { title: '🔴 逾期未結', state: 'open-overdue', cls: 'text-red-600 dark:text-red-400' },
  { title: '⬜ 尚未到期', state: 'open', cls: 'text-gray-500 dark:text-gray-400' },
  { title: '✔ 無到期日完成', state: 'done-no-due', cls: 'text-teal-600 dark:text-teal-400' },
]

function RetroPage() {
  const today = dateToStr(new Date())
  const [rangeKey, setRangeKey] = useState<RangeKey>('last30')
  const [customStart, setCustomStart] = useState(() => addDays(dateToStr(new Date()), -29))
  const [customEnd, setCustomEnd] = useState(today)

  const range: RetroRange = useMemo(() => {
    switch (rangeKey) {
      case 'last7': return { start: addDays(today, -6), end: today }
      case 'thisMonth': return monthStartEnd(0)
      case 'lastMonth': return monthStartEnd(-1)
      case 'custom': return customStart <= customEnd ? { start: customStart, end: customEnd } : { start: customEnd, end: customStart }
      default: return { start: addDays(today, -29), end: today }
    }
  }, [rangeKey, customStart, customEnd, today])

  // live＋archived 合併、去重 by id（兩個 getter 的過濾條件互斥，仍防御性去重）
  // 完成的專案 14 天後自動退場——只餵 live 會讓上個月完成的專案永遠消失
  const merged = useMemo(() => {
    const dedup = <T extends { id: string }>(live: T[], archived: T[]): T[] => {
      const seen = new Set<string>()
      const out: T[] = []
      for (const x of [...live, ...archived]) if (!seen.has(x.id)) { seen.add(x.id); out.push(x) }
      return out
    }
    const arch = projectStore.getArchived()
    return {
      projects: dedup(projectStore.getAll(), arch.projects),
      todos: dedup(projectStore.getTodos(), arch.todos),
      milestones: dedup(projectStore.getMilestones(), arch.milestones),
      routines: projectStore.getRoutines(),
      topics: projectStore.getTopics(),
      ledger: projectStore.getLedger(),
    }
  }, [today]) // eslint-disable-line react-hooks/exhaustive-deps

  const report = useMemo(() => buildRetroReport({ range, today, ...merged }), [range, today, merged])

  const exportMd = () => {
    downloadBlob(`覆盤報告-${range.start}-${range.end}.md`, buildRetroMarkdown(report, merged), 'text/markdown')
  }

  const { todos: ts, projects: ps, ledger: ls } = report
  const net = ls.income - ls.expense
  const sevCls = { good: 'text-emerald-700 dark:text-emerald-300', warn: 'text-red-700 dark:text-red-300', info: 'text-gray-500 dark:text-gray-400' } as const
  const sevMark = { good: '✅', warn: '⚠️', info: 'ℹ️' } as const

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Link to="/" className="text-sm text-gray-500 dark:text-gray-400 hover:text-blue-500">← 返回</Link>
        <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100 ml-auto">📋 覆盤</h1>
      </div>

      {/* Range picker */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {RANGE_LABELS.map(r => (
            <button key={r.key} onClick={() => setRangeKey(r.key)}
              className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${rangeKey === r.key
                ? 'bg-blue-500 text-white border-blue-500'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-400'}`}>
              {r.label}
            </button>
          ))}
        </div>
        {rangeKey === 'custom' && (
          <div className="flex items-center gap-2 mt-2 text-sm">
            <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)}
              className="px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100" />
            <span className="text-gray-400">～</span>
            <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)}
              className="px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100" />
          </div>
        )}
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          期間：{range.start} ～ {range.end}（含首尾）
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-3">
          <div className="text-xs text-blue-600 dark:text-blue-400">待辦完成率</div>
          <div className="text-lg font-bold text-blue-700 dark:text-blue-300">{ts.completionRate}%</div>
          <div className="text-xs text-gray-400">{ts.completedInRange}/{ts.dueInRange} 項</div>
        </div>
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 p-3">
          <div className="text-xs text-emerald-600 dark:text-emerald-400">準時完成率</div>
          <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{ts.onTimeRate}%</div>
          <div className="text-xs text-gray-400">準時 {ts.onTime}・延遲 {ts.late}</div>
        </div>
        <div className="rounded-lg bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 p-3">
          <div className="text-xs text-orange-600 dark:text-orange-400">專案延遲</div>
          <div className="text-lg font-bold text-orange-700 dark:text-orange-300">{ps.avgDelayDays > 0 ? `${ps.avgDelayDays} 天` : '—'}</div>
          <div className="text-xs text-gray-400">完成 {ps.completedInRange}・延遲 {ps.delayed}・未結 {ps.stillOpen}</div>
        </div>
        <div className={`rounded-lg border p-3 ${net >= 0 ? 'bg-teal-50 dark:bg-teal-950 border-teal-200 dark:border-teal-800' : 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800'}`}>
          <div className={`text-xs ${net >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-600 dark:text-red-400'}`}>期間淨額</div>
          <div className={`text-lg font-bold ${net >= 0 ? 'text-teal-700 dark:text-teal-300' : 'text-red-700 dark:text-red-300'}`}>{fmt(net)}</div>
          <div className="text-xs text-gray-400">{ls.entries} 筆・支出 {fmt(ls.expense)}</div>
        </div>
      </div>

      {/* Observations */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 mb-4">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">自動觀察（明文規則）</h2>
        {report.observations.length === 0 ? (
          <p className="text-sm text-gray-400">（無）</p>
        ) : (
          <ul className="space-y-1.5">
            {report.observations.map((o, i) => (
              <li key={i} className={`text-sm ${sevCls[o.severity]}`}>{sevMark[o.severity]} {o.text}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Todo details */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 mb-4">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">待辦執行明細</h2>
        {report.todoDetails.length === 0 ? (
          <p className="text-sm text-gray-400">這個期間沒有待辦紀錄</p>
        ) : (
          <div className="space-y-3">
            {TODO_GROUPS.map(g => {
              const items = report.todoDetails.filter(d => d.state === g.state)
              if (items.length === 0) return null
              return (
                <div key={g.state}>
                  <div className={`text-xs font-medium mb-1 ${g.cls}`}>{g.title}（{items.length}）</div>
                  <ul className="text-sm text-gray-700 dark:text-gray-200 space-y-0.5">
                    {items.map((d, i) => (
                      <li key={i} className="flex items-baseline gap-2">
                        <span className="flex-1 truncate">{d.name}</span>
                        <span className="text-xs text-gray-400 flex-shrink-0">
                          {d.state === 'done-no-due' ? `完成 ${d.completedOn}`
                            : d.state === 'open' ? `到期 ${d.due}`
                            : d.state === 'open-overdue' ? `到期 ${d.due}・未結`
                            : `到期 ${d.due}・完成 ${d.completedOn}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Project details */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 mb-4">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">專案執行明細</h2>
        {report.projectDetails.length === 0 ? (
          <p className="text-sm text-gray-400">這個期間沒有專案</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-200 dark:border-gray-700">
                  <th className="py-1.5 pr-2 font-medium">專案</th>
                  <th className="py-1.5 pr-2 font-medium">計劃結束</th>
                  <th className="py-1.5 pr-2 font-medium">實際結束</th>
                  <th className="py-1.5 pr-2 font-medium">延遲</th>
                  <th className="py-1.5 font-medium">狀態</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 dark:text-gray-200">
                {report.projectDetails.map((d, i) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-700/50 last:border-b-0">
                    <td className="py-1.5 pr-2 max-w-[10rem] truncate">{d.name}</td>
                    <td className="py-1.5 pr-2 text-xs text-gray-500">{d.plannedEnd}</td>
                    <td className="py-1.5 pr-2 text-xs text-gray-500">{d.actualEnd ?? '—'}</td>
                    <td className={`py-1.5 pr-2 text-xs font-medium ${d.delayDays !== null && d.delayDays > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-400'}`}>
                      {d.delayDays === null ? '—' : d.delayDays > 0 ? `+${d.delayDays}天` : `${d.delayDays}天`}
                    </td>
                    <td className="py-1.5 text-xs">
                      {d.state === 'delayed' ? '延遲完成' : d.state === 'completed' ? '已完成' : '未完成'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Other kinds */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 mb-4">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">活動／選題／流水帳</h2>
        <ul className="text-sm text-gray-700 dark:text-gray-200 space-y-1">
          <li>活動：{report.milestones.countInRange} 件（檔期與期間重疊）</li>
          <li>選題庫：新增 {report.topics.added}・交卷 {report.topics.submitted}</li>
          <li>流水帳：勾選 {report.routines.checkedInRange} 次・豁免 {report.routines.excusedInRange} 次
            <span className="text-xs text-gray-400">（僅記錄最後勾選/豁免日，無完整歷史——下限估計；豁免＝客觀條件不允許，不視為失誤）</span></li>
        </ul>
      </div>

      {/* Export */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
        <button onClick={exportMd}
          className="w-full py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium">
          ⬇️ 匯出覆盤檔案 (.md)
        </button>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          匯出後貼給 Hermes agent（或直接告訴它期間），即可獲得覆盤檢討與具體建議。檔案含總覽、明細、自動觀察、原始資料附錄與覆盤請求提示詞。
        </p>
      </div>
    </div>
  )
}

export default RetroPage