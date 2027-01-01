import { useState } from 'react'
import { STATUS_CONFIG, type Project, type ProjectStatus, type SubProjectTemplate } from '@/types/project'
import {
  getSubProjectTemplates, addSubProjectTemplate, updateSubProjectTemplate,
  removeSubProjectTemplate, templateFromProject,
} from '@/utils/subProjectTemplates'
import { getTagPresets } from '@/utils/tagPresets'
import { formatMonthDay } from '@/utils/dateUtils'

// 子專案模板管理彈窗（20270101）：列表＋編輯／刪除＋「從現有子專案建立」。
// 模板屬個人偏好：純本地 localStorage（同預設標籤）、不上雲端。

interface SubProjectTemplateManagerProps {
  onClose: () => void
  /** 目前專案的子專案清單（「從現有子專案建立」的來源） */
  sourceChildren: Project[]
  /** 模板清單有變時的回呼（詳情頁重新整理選單用） */
  onChanged?: () => void
}

type EditorState =
  | { mode: 'new' }
  | { mode: 'edit'; id: string }
  | { mode: 'fromProject'; projectId: string }
  | null

function SubProjectTemplateManager({ onClose, sourceChildren, onChanged }: SubProjectTemplateManagerProps) {
  const [templates, setTemplates] = useState<SubProjectTemplate[]>(() => getSubProjectTemplates())
  const [editor, setEditor] = useState<EditorState>(null)

  // 編輯表單欄位
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('7')
  const [status, setStatus] = useState<ProjectStatus>('preparation')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [quickTags] = useState<string[]>(() => getTagPresets().project)

  const refresh = () => {
    setTemplates(getSubProjectTemplates())
    onChanged?.()
  }

  const openEditor = (state: EditorState) => {
    setTagInput('')
    if (state?.mode === 'edit') {
      const t = templates.find(x => x.id === state.id)
      if (!t) return
      setName(t.name); setDescription(t.description)
      setDuration(String(t.duration_days)); setStatus(t.status); setTags([...t.tags])
    } else if (state?.mode === 'fromProject') {
      const p = sourceChildren.find(x => x.id === state.projectId)
      if (!p) return
      const t = templateFromProject(p)
      setName(t.name); setDescription(t.description)
      setDuration(String(t.duration_days)); setStatus(t.status); setTags([...t.tags])
    } else {
      setName(''); setDescription(''); setDuration('7'); setStatus('preparation'); setTags([])
    }
    setEditor(state)
  }

  const handleSave = () => {
    if (!name.trim()) return
    const d = Math.max(1, Math.floor(Number(duration)) || 1)
    const payload = {
      name: name.trim(),
      description: description.trim(),
      duration_days: d,
      status,
      tags,
    }
    if (editor?.mode === 'edit') updateSubProjectTemplate(editor.id, payload)
    else addSubProjectTemplate(payload)
    refresh()
    setEditor(null)
  }

  const handleDelete = (t: SubProjectTemplate) => {
    if (confirm(`確定刪除模板「${t.name}」？`)) {
      removeSubProjectTemplate(t.id)
      refresh()
    }
  }

  const handleAddTag = () => {
    const v = tagInput.trim()
    if (v && !tags.includes(v)) {
      setTags([...tags, v])
      setTagInput('')
    }
  }

  const editorTitle =
    editor?.mode === 'edit' ? '編輯模板'
    : editor?.mode === 'fromProject' ? '由子專案建立模板'
    : '新模板'

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {editor ? editorTitle : '📋 子專案模板'}
          </h2>
          <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {editor === null ? (
          <div className="p-4 space-y-4">
            {/* ── 模板列表 ── */}
            <div>
              {templates.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 py-2">
                  尚未有模板——可手動建立，或從現有子專案一鍵建立
                </p>
              ) : (
                <div className="space-y-2">
                  {templates.map(t => (
                    <div key={t.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{t.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex-shrink-0">
                            {t.duration_days} 天
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${STATUS_CONFIG[t.status].color} flex-shrink-0`}>
                            {STATUS_CONFIG[t.status].label}
                          </span>
                        </div>
                        {t.description && (
                          <p className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">{t.description}</p>
                        )}
                        {t.tags.length > 0 && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {t.tags.map(tag => (
                              <span key={tag} className="text-[10px] text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-950 px-1 rounded">#{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => openEditor({ mode: 'edit', id: t.id })}
                        className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 flex-shrink-0 transition-colors"
                      >
                        ✏️ 編輯
                      </button>
                      <button
                        onClick={() => handleDelete(t)}
                        className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-red-400 hover:text-red-500 flex-shrink-0 transition-colors"
                      >
                        🗑
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button
                onClick={() => openEditor({ mode: 'new' })}
                className="mt-2 w-full py-2 border-2 border-dashed border-blue-300 dark:border-blue-700 rounded-lg text-blue-500 hover:border-blue-400 transition-colors text-sm"
              >
                ＋ 新模板
              </button>
            </div>

            {/* ── 從現有子專案建立 ── */}
            <div className="border-t border-gray-100 dark:border-gray-700 pt-3">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">從現有子專案建立模板</p>
              {sourceChildren.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-gray-500 py-1">此專案尚無子專案</p>
              ) : (
                <div className="space-y-1.5">
                  {sourceChildren.map(c => (
                    <div key={c.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900">
                      <span className="text-sm text-gray-700 dark:text-gray-200 flex-1 min-w-0 truncate">{c.name}</span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0">
                        {formatMonthDay(c.start_date)}～{formatMonthDay(c.end_date)}
                      </span>
                      <button
                        onClick={() => openEditor({ mode: 'fromProject', projectId: c.id })}
                        className="text-xs px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-400 hover:text-blue-500 flex-shrink-0 transition-colors"
                      >
                        建立模板
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="text-[10px] text-gray-400 dark:text-gray-500">
              模板存於本機（不上雲端）；由模板建立子專案時，日期以今日為起點、依模板工期重錨定
            </p>
          </div>
        ) : (
          /* ── 編輯表單 ── */
          <form
            className="p-4 space-y-4"
            onSubmit={e => { e.preventDefault(); handleSave() }}
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">模板名稱 <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="輸入模板名稱"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">說明</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={2}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm resize-y"
                placeholder="模板說明..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">工期（天、含首日）</label>
                <input
                  type="number"
                  min={1}
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">狀態</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as ProjectStatus)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="preparation">準備中</option>
                  <option value="waiting">等待中</option>
                  <option value="in_progress">進行中</option>
                  <option value="completed">已完成</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">標籤</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag() } }}
                  className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                  placeholder="輸入後按 Enter"
                />
                <button type="button" onClick={handleAddTag} className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 text-sm">
                  新增
                </button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {quickTags.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTags(tags.includes(tag) ? tags.filter(x => x !== tag) : [...tags, tag])}
                    className={`px-2 py-0.5 text-xs rounded-full border transition-colors ${
                      tags.includes(tag)
                        ? 'bg-blue-500 text-white border-blue-500'
                        : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-400'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {tags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 dark:text-blue-300 rounded-full text-xs">
                      #{tag}
                      <button type="button" onClick={() => setTags(tags.filter(x => x !== tag))} className="ml-0.5 text-blue-500 hover:text-red-500">
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={!name.trim()}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                儲存模板
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default SubProjectTemplateManager
