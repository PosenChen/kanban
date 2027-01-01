import { useState, useEffect, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useProjects } from '@/hooks/useProjects'
import { projectStore } from '@/data/localStorageStore'
import { buildTodayBoard } from '@/utils/todayUtils'
import { todayStr } from '@/utils/routineUtils'
import { getRemainingDays, formatMonthDay, getDayOfWeek } from '@/utils/dateUtils'
import { STATUS_CONFIG } from '@/types/project'

// 今日儀表板（20261228 Today-First）：登陸頁 =「今天有哪些事要做／做了哪些」。
// 資料聚合全部走 buildTodayBoard 純函式；任何資料變更事件進來即重算（version 驅動）。

const DONE_OPEN_KEY = '***'

function remainingLabel(dateStr: string): string {
  const r = getRemainingDays(dateStr)
  if (r === 0) return '今天到期'
  if (r > 0) return `剩 ${r} 天`
  return `已過 ${Math.abs(r)} 天`
}

function TodayPage() {
  const navigate = useNavigate()
  const { getAll } = useProjects()
  const projects = getAll()

  const today = todayStr()

  // 四類資料變更事件 → version+1 → 重算 board（照 GanttPage listener 模式）
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const bump = () => setVersion(v => v + 1)
    const events = [
      'kanban:data-change',
      'kanban:todo-change',
      'kanban:routine-change',
      'kanban:milestone-change',
    ]
    events.forEach(t => window.addEventListener(t, bump))
    return () => events.forEach(t => window.removeEventListener(t, bump))
  }, [])

  const board = useMemo(() => {
    const milestones = projectStore.getMilestones()
    // 今日進行中活動的標籤集合（供流水帳標籤條件比對）——演算法與 GanttPage 一致
    const todayTags = new Set<string>()
    milestones.forEach(m => {
      if (m.start_date <= today && (m.end_date || m.start_date) >= today) m.tags.forEach(t => todayTags.add(t))
    })
    return buildTodayBoard(
      projectStore.getTodos(),
      projectStore.getRoutines(),
      projects,
      milestones,
      today,
      todayTags,
    )
  }, [version, projects, today])

  // ── 快速新增待辦（due_date 預設今天）──
  const [newTodoName, setNewTodoName] = useState('')
  const handleQuickAddTodo = () => {
    if (!newTodoName.trim()) return
    projectStore.addTodo({
      name: newTodoName.trim(),
      completed: false,
      due_date: today,
    })
    setNewTodoName('')
  }

  // ──「今日已完成」收合狀態（持久化）──
  const [doneOpen, setDoneOpen] = useState<boolean>(() => localStorage.getItem(DONE_OPEN_KEY) !== '0')
  const toggleDoneOpen = () => {
    setDoneOpen(prev => {
      localStorage.setItem(DONE_OPEN_KEY, prev ? '0' : '1')
      return !prev
    })
  }

  const todoCount = board.todosOverdue.length + board.todosDueToday.length + board.routinesTodo.length
  const doneCount = board.todosDoneToday.length + board.routinesDone.length + board.projectsDoneToday.length

  return (
    <div className="space-y-4">
      {/* ── 頁首 ── */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">今日</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {formatMonthDay(today)}・週{getDayOfWeek(today)}
          {'・'}
          <span className="text-teal-600 dark:text-teal-400 font-medium"> {todoCount} 件待辦</span>
          {'・'}
          <span className="text-green-600 dark:text-green-400 font-medium"> {doneCount} 件已完成</span>
        </p>
        {/* 導覽列（本 app 無全域 header，各頁自帶導覽——照 GanttPage 工具列樣式） */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap mt-3">
          <Link to="/gantt" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="甘特圖總覽">
            📊 甘特圖
          </Link>
          <Link to="/board" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="看板四欄">
            📋 看板
          </Link>
          <Link to="/daily" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="日曆檢視其他日期">
            📅 日曆
          </Link>
          <Link to="/archive" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="已退場項目的歷史檔案">
            🗂️ 檔案庫
          </Link>
          <Link to="/retro" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="覆盤：審視期間執行程度">
            📋 覆盤
          </Link>
          <Link to="/settings" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="設定與同步">
            ⚙️ 設定
          </Link>
          <Link to="/memo" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="備忘錄">
            📝 備忘
          </Link>
          <Link to="/topics" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="選題庫（每日一文）">
            📚 選題
          </Link>
          <Link to="/ledger" className="px-2.5 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors" title="收支記帳">
            💰 記帳
          </Link>
        </div>
      </div>

      {/* ── 左右兩欄：今日待辦｜今日已完成（手機單欄堆疊）── */}
      <div className="flex flex-col md:flex-row md:gap-4 md:items-start">
        {/* ── 左欄：今日待辦 ── */}
        <div className="md:w-1/2 space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              📌 今日待辦
            </h2>

            {/* 空狀態（左欄完全沒東西且右欄也空時整頁顯示） */}
            {todoCount === 0 && board.todosUndated.length === 0 && board.projectsToday.length === 0 && board.milestonesToday.length === 0 && (
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-4">今天沒有排程 🎉</p>
            )}

            {/* 逾期待辦 */}
            {board.todosOverdue.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-red-500 mb-1.5">逾期（{board.todosOverdue.length}）</p>
                <div className="space-y-1.5">
                  {board.todosOverdue.map(t => (
                    <label key={t.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 cursor-pointer hover:border-red-300 transition-colors">
                      <input
                        type="checkbox"
                        checked={false}
                        onChange={() => projectStore.updateTodo(t.id, { completed: true })}
                        className="w-4 h-4 accent-teal-500 flex-shrink-0"
                      />
                      <span className="text-sm text-gray-800 dark:text-gray-100 flex-1 min-w-0 truncate">{t.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 flex-shrink-0 whitespace-nowrap">
                        逾期 {Math.abs(getRemainingDays(t.due_date!))} 天
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* 今日待辦 */}
            {board.todosDueToday.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-orange-500 mb-1.5">今天到期（{board.todosDueToday.length}）</p>
                <div className="space-y-1.5">
                  {board.todosDueToday.map(t => (
                    <label key={t.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={false}
                        onChange={() => projectStore.updateTodo(t.id, { completed: true })}
                        className="w-4 h-4 accent-teal-500 flex-shrink-0"
                      />
                      <span className="text-sm text-gray-800 dark:text-gray-100 flex-1 min-w-0 truncate">{t.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300 flex-shrink-0">
                        今天
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* 今日流水帳 */}
            {board.routinesTodo.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-purple-500 mb-1.5">流水帳（{board.routinesTodo.length}）</p>
                <div className="space-y-1.5">
                  {board.routinesTodo.map(r => (
                    <div key={r.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                      <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={false}
                          onChange={() => projectStore.toggleRoutineDone(r.id, today)}
                          className="w-4 h-4 accent-purple-500 flex-shrink-0"
                        />
                        <span className="text-sm text-gray-800 dark:text-gray-100 flex-1 min-w-0 truncate">{r.name}</span>
                      </label>
                      {r.tags.length > 0 && (
                        <span className="flex gap-0.5 flex-shrink-0">
                          {r.tags.map(tag => (
                            <span key={tag} className="text-[10px] text-purple-500 bg-purple-50 dark:bg-purple-950 px-1 rounded">{tag}</span>
                          ))}
                        </span>
                      )}
                      <button
                        onClick={() => projectStore.toggleRoutineExcused(r.id, today)}
                        title="客觀條件不允許執行（豁免）——如上班才能做的事但今天休假"
                        className="text-[10px] px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-600 text-gray-400 hover:border-gray-400 hover:text-gray-500 flex-shrink-0 transition-colors"
                      >
                        休
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 今日豁免（客觀條件不允許執行） */}
            {board.routinesExcused.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mb-1.5">今日豁免（{board.routinesExcused.length}）</p>
                <div className="space-y-1.5">
                  {board.routinesExcused.map(r => (
                    <div key={r.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-900">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex-shrink-0">休</span>
                      <span className="text-sm text-gray-400 dark:text-gray-500 line-through flex-1 min-w-0 truncate">{r.name}</span>
                      <button
                        onClick={() => projectStore.toggleRoutineExcused(r.id, today)}
                        title="取消豁免（回到流水帳待辦）"
                        className="text-[10px] px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-600 text-gray-400 hover:border-gray-400 hover:text-gray-500 flex-shrink-0 transition-colors"
                      >
                        撤銷
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 今日專案／活動精簡列 */}
            {(board.projectsToday.length > 0 || board.milestonesToday.length > 0) && (
              <div>
                <p className="text-xs font-medium text-blue-500 mb-1.5">今日專案／活動</p>
                <div className="space-y-1.5">
                  {board.projectsToday.map(p => (
                    <button
                      key={p.id}
                      onClick={() => navigate(`/project/${p.id}`)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-300 dark:hover:border-blue-700 text-left transition-colors"
                    >
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_CONFIG[p.status].bgColor}`} />
                      <span className="text-sm text-gray-800 dark:text-gray-100 flex-1 min-w-0 truncate">{p.name}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0 whitespace-nowrap">
                        {remainingLabel(p.end_date)}
                      </span>
                    </button>
                  ))}
                  {board.milestonesToday.map(m => (
                    <div key={m.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-900">
                      <span className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0" />
                      <span className="text-sm text-gray-600 dark:text-gray-300 flex-1 min-w-0 truncate">{m.name}</span>
                      {m.tags.length > 0 && (
                        <span className="flex gap-0.5 flex-shrink-0">
                          {m.tags.map(tag => (
                            <span key={tag} className="text-[10px] text-purple-500 bg-purple-50 dark:bg-purple-950 px-1 rounded">{tag}</span>
                          ))}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 無日期待辦提示列 */}
            {board.todosUndated.length > 0 && (
              <button
                onClick={() => navigate('/gantt')}
                className="mt-3 w-full text-left text-xs text-gray-400 dark:text-gray-500 hover:text-teal-500 dark:hover:text-teal-400 transition-colors"
              >
                另有 {board.todosUndated.length} 筆未定日期的待辦 →
              </button>
            )}
          </div>

          {/* 快速新增待辦 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-2">
            <div className="flex gap-2">
              <input
                value={newTodoName}
                onChange={e => setNewTodoName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleQuickAddTodo() }}
                placeholder="新增待辦（預設今天到期）…"
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
              <button
                onClick={handleQuickAddTodo}
                disabled={!newTodoName.trim()}
                className="px-3 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
              >
                ＋新增
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => navigate('/gantt')}
                className="ml-auto px-2.5 py-1 text-xs rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-purple-400 hover:text-purple-500 transition-colors"
              >
                ＋活動（至甘特頁）
              </button>
            </div>
          </div>
        </div>

        {/* ── 右欄：今日已完成 ── */}
        <div className="md:w-1/2">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <button onClick={toggleDoneOpen} className="w-full flex items-center justify-between mb-3 group">
              <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                ✅ 今日已完成
                {doneCount > 0 && (
                  <span className="ml-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full text-xs">
                    {doneCount}
                  </span>
                )}
              </h2>
              <span className="text-gray-400 dark:text-gray-500 text-xs group-hover:text-gray-600 transition-colors">
                {doneOpen ? '收合 ▴' : '展開 ▾'}
              </span>
            </button>

            {doneOpen && (
              doneCount === 0 ? (
                <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-4">今天還沒有完成項目</p>
              ) : (
                <div className="space-y-1.5">
                  {board.todosDoneToday.map(t => (
                    <label key={t.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked
                        onChange={() => projectStore.updateTodo(t.id, { completed: false })}
                        className="w-4 h-4 accent-teal-500 flex-shrink-0"
                      />
                      <span className="text-sm text-gray-400 dark:text-gray-500 line-through flex-1 min-w-0 truncate">{t.name}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0">待辦</span>
                    </label>
                  ))}
                  {board.routinesDone.map(r => (
                    <label key={r.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked
                        onChange={() => projectStore.toggleRoutineDone(r.id, today)}
                        className="w-4 h-4 accent-purple-500 flex-shrink-0"
                      />
                      <span className="text-sm text-gray-400 dark:text-gray-500 line-through flex-1 min-w-0 truncate">{r.name}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0">流水帳</span>
                    </label>
                  ))}
                  {board.projectsDoneToday.map(p => (
                    <button
                      key={p.id}
                      onClick={() => navigate(`/project/${p.id}`)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-900 hover:border-green-300 dark:hover:border-green-800 text-left transition-colors"
                    >
                      <span className="w-4 text-green-500 flex-shrink-0">✓</span>
                      <span className="text-sm text-gray-400 dark:text-gray-500 line-through flex-1 min-w-0 truncate">{p.name}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0">專案</span>
                    </button>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TodayPage