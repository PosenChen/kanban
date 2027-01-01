import { useParams, useNavigate } from 'react-router-dom'
import { useProjects } from '@/hooks/useProjects'
import { projectStore } from '@/data/localStorageStore'
import { STATUS_CONFIG, type Project } from '@/types/project'
import { getRemainingDays, getDaysDiff, formatMonthDay, dateToStr, addDays } from '@/utils/dateUtils'
import ProjectForm from '@/components/ProjectForm'
import ProjectCard from '@/components/ProjectCard'
import { useState } from 'react'
import { buildTemplate, collectSubtree, sortByStartDate, buildWordHtml, downloadBlob, downloadBlobFile } from '@/utils/exportUtils'
import { buildReportModel, renderReportPptx } from '@/utils/pptxUtils'
import { getSubProjectTemplates, datesFromTemplate } from '@/utils/subProjectTemplates'
import SubProjectTemplateManager from '@/components/SubProjectTemplateManager'

function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  if (!id) return <div className="flex items-center justify-center h-64 text-gray-400 dark:text-gray-500"><p>找不到專案 ID</p></div>
  const navigate = useNavigate()
  const { getById, update, remove, add, getByParent, getAll } = useProjects()

  const project = getById(id)
  const [showForm, setShowForm] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [pptxGenerating, setPptxGenerating] = useState(false)
  // ── 新增子專案（模板選單）──
  const [showTplMenu, setShowTplMenu] = useState(false)
  const [showTplManager, setShowTplManager] = useState(false)
  const [tplVersion, setTplVersion] = useState(0)  // 模板變更 → 選單重讀
  const [childForm, setChildForm] = useState<{ initial?: Partial<Project>; start: string; end: string } | null>(null)

  // 子專案依開始日期升冪（與 Word/PPT 匯出同一排序函式，tie-break 結束日期→sort_order）
  const children = sortByStartDate(getByParent(id))

  if (!project) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 dark:text-gray-500">
        <div className="text-center">
          <p className="text-lg mb-2">找不到此專案</p>
          <button onClick={() => navigate('/gantt')} className="text-blue-500 hover:underline">
            返回總覽
          </button>
        </div>
      </div>
    )
  }

  const statusCfg = STATUS_CONFIG[project.status]
  const remaining = getRemainingDays(project.end_date)
  const totalDays = getDaysDiff(project.start_date, project.end_date)
  const rootProjects = getAll().filter(p => p.parent_id === null)

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    if (!val) return
    update(id, { status: val as Project['status'] })
  }

  const handleDelete = () => {
    if (confirmDelete) {
      remove(id)
      navigate('/gantt')
    } else {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
    }
  }

  const handleUpdate = (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    update(id, data)
    setShowForm(false)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/gantt')}
          className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回總覽
        </button>
        {project.parent_id && (() => {
          const parent = getById(project.parent_id)
          return (
            <button
              onClick={() => navigate(`/project/${project.parent_id}`)}
              className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-700 dark:hover:text-blue-400"
              title={`返回上層：${parent?.name ?? '父專案'}`}
            >
              ↳ 返回父專案{parent ? `：${parent.name}` : ''}
            </button>
          )
        })()}
      </div>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{project.name}</h1>
              <span className={`inline-block px-2.5 py-1 rounded-full text-sm font-medium ${statusCfg.bgColor} ${statusCfg.color}`}>
                {statusCfg.label}
              </span>
            </div>

            {project.description && (
              <p className="text-gray-600 dark:text-gray-300 mt-1">{project.description}</p>
            )}

            {/* Tags */}
            {project.tags.length > 0 && (
              <div className="flex gap-1.5 mt-2 flex-wrap">
                {project.tags.map((tag: string) => (
                  <span key={tag} className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full text-xs">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 ml-4">
            <button
              onClick={() => setShowForm(true)}
              className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              編輯
            </button>
            <button
              onClick={() => {
                const result = projectStore.copyProject(id)
                if (result) {
                  const childText = result.childCount > 0
                    ? `（含 ${result.childCount} 個子專案）`
                    : ''
                  alert(`已複製專案「${result.project.name}」${childText}`)
                }
              }}
              className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-200 dark:bg-gray-700"
            >
              複製
            </button>
            {/* 匯出下拉 */}
            <div className="relative">
              <button
                onClick={() => setShowExportMenu(v => !v)}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800"
              >
                匯出 ▾
              </button>
              {showExportMenu && (
                <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-30 overflow-hidden">
                  <button
                    onClick={() => {
                      const tpl = buildTemplate(getAll(), id, new Date())
                      downloadBlob(`${project.name}-專案模板.json`, JSON.stringify(tpl, null, 2), 'application/json')
                      setShowExportMenu(false)
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    📤 JSON 模板（含子專案）
                  </button>
                  <button
                    onClick={() => {
                      const sub = collectSubtree(getAll(), id)
                      downloadBlob(`${project.name}.doc`, buildWordHtml(project, sub), 'application/msword')
                      setShowExportMenu(false)
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    📄 Word 文件 (.doc)
                  </button>
                  <button
                    disabled={pptxGenerating}
                    onClick={async () => {
                      if (pptxGenerating) return
                      setPptxGenerating(true)
                      try {
                        const sub = collectSubtree(getAll(), id)
                        const model = buildReportModel(project, sub, new Date())
                        const blob = await renderReportPptx(model)
                        downloadBlobFile(`${project.name}-進度報告.pptx`, blob)
                        setShowExportMenu(false)
                      } catch (e) {
                        alert(`PPT 匯出失敗：${e instanceof Error ? e.message : String(e)}`)
                      } finally {
                        setPptxGenerating(false)
                      }
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-wait"
                  >
                    {pptxGenerating ? '⏳ 簡報產生中…' : '📊 PowerPoint 簡報 (.pptx)'}
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={handleDelete}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                confirmDelete
                  ? 'bg-red-500 text-white border-red-500'
                  : 'border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-red-400 hover:text-red-500'
              }`}
            >
              {confirmDelete ? '再按確認刪除' : '刪除'}
            </button>
          </div>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500">起始日期</div>
            <div className="text-sm font-medium mt-0.5">{formatMonthDay(project.start_date)}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500">結束日期</div>
            <div className="text-sm font-medium mt-0.5">{formatMonthDay(project.end_date)}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500">天數</div>
            <div className="text-sm font-medium mt-0.5">{totalDays} 天</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500">剩餘天數</div>
            <div className={`text-sm font-medium mt-0.5 ${
              remaining < 0 && project.status !== 'completed' ? 'text-red-500' :
              remaining === 0 ? 'text-orange-500' : 'text-gray-700 dark:text-gray-200'
            }`}>
              {remaining < 0 && project.status !== 'completed' ? `已逾期 ${Math.abs(remaining)} 天` : remaining === 0 ? '今天到期！' : `剩 ${remaining} 天`}
            </div>
          </div>
        </div>

      </div>

      {/* Children / Sub-projects（＋新增子專案選單：空白／模板／管理模板） */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">子專案（{children.length}）</h2>
          <div className="relative">
            <button
              onClick={() => setShowTplMenu(v => !v)}
              className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              ＋ 新增子專案 ▾
            </button>
            {showTplMenu && (() => {
              const templates = getSubProjectTemplates()  // 每次開選單重讀（模板可能剛在管理彈窗增刪改）
              const today = dateToStr(new Date())
              const close = () => setShowTplMenu(false)
              return (
                <div className="absolute right-0 mt-1 w-72 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-30 overflow-hidden">
                  <button
                    onClick={() => {
                      setChildForm({ start: today, end: addDays(today, 6) })
                      close()
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    ＋ 空白子專案
                  </button>
                  {templates.length > 0 && (
                    <>
                      <div className="px-4 py-1 text-[10px] text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700">
                        模板（日期以今日重錨定）
                      </div>
                      {templates.map(t => (
                        <button
                          key={t.id}
                          onClick={() => {
                            const { start_date, end_date } = datesFromTemplate(t, today)
                            setChildForm({
                              initial: { name: t.name, description: t.description, status: t.status, tags: [...t.tags] },
                              start: start_date,
                              end: end_date,
                            })
                            close()
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <span className="truncate">{t.name}</span>
                          <span className="text-xs text-gray-400 dark:text-gray-500 ml-1.5">{t.duration_days} 天</span>
                        </button>
                      ))}
                    </>
                  )}
                  <div className="border-t border-gray-100 dark:border-gray-700" />
                  <button
                    onClick={() => { setShowTplManager(true); close() }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    📋 管理模板…
                  </button>
                </div>
              )
            })()}
          </div>
        </div>
        {children.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 py-2">尚無子專案——右上角「＋新增子專案」可空白建立或由模板建立</p>
        ) : (
          <div className="space-y-3">
            {children.map((child: Project) => {
              return (
              <div key={child.id} onClick={() => navigate(`/project/${child.id}`)} className="cursor-pointer">
                <ProjectCard
                  project={child}
                  onClick={() => navigate(`/project/${child.id}`)}
                  onDelete={() => {
                    if (confirm('確定刪除此子專案？')) {
                      remove(child.id)
                    }
                  }}
                />
              </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Project Form Modal（編輯本專案） */}
      {showForm && (
        <ProjectForm
          onClose={() => setShowForm(false)}
          onSubmit={handleUpdate}
          editProject={project}
          rootProjects={rootProjects}
        />
      )}

      {/* 新增子專案表單（模板預填／空白；父專案鎖定本專案） */}
      {childForm && (
        <ProjectForm
          onClose={() => setChildForm(null)}
          onSubmit={(data) => { add(data); setChildForm(null) }}
          rootProjects={rootProjects}
          initial={childForm.initial}
          lockedParent={{ id: project.id, name: project.name }}
          defaultStartDate={childForm.start}
          defaultEndDate={childForm.end}
        />
      )}

      {/* 子專案模板管理彈窗 */}
      {showTplManager && (
        <SubProjectTemplateManager
          onClose={() => setShowTplManager(false)}
          sourceChildren={children}
          onChanged={() => setTplVersion(v => v + 1)}
        />
      )}
    </div>
  )
}

export default ProjectDetailPage
