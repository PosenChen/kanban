import { useState, useMemo, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useProjects } from '@/hooks/useProjects'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/types/project'
import type { Project, ProjectStatus } from '@/types/project'

// ── Kanban column configuration (excludes milestone and milestone) ──
const COLUMNS: { key: 'preparation' | 'waiting' | 'in_progress' | 'completed'; label: string; color: string; borderColor: string }[] = [
  { key: 'preparation', label: '準備中',   color: 'bg-yellow-50',   borderColor: 'border-yellow-400' },
  { key: 'waiting',     label: '等待中',   color: 'bg-orange-50',   borderColor: 'border-orange-400' },
  { key: 'in_progress', label: '進行中',   color: 'bg-blue-50',     borderColor: 'border-blue-400' },
  { key: 'completed',   label: '已完成',   color: 'bg-green-50',    borderColor: 'border-green-400' },
]

function ProjectCard({ project, onEdit }: { project: Project; onEdit: (id: string) => void }) {
  const statusConfig = STATUS_CONFIG[project.status]
  const priorityConfig = PRIORITY_CONFIG[project.priority]
  const remainingDays = (() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const target = new Date(project.end_date)
    target.setHours(0, 0, 0, 0)
    return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  })()

  const progressPercent = Math.min(Math.max(project.progress, 0), 100)

  return (
    <div
      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3 mb-2 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all group"
      onClick={() => onEdit(project.id)}
    >
      {/* Project name */}
      <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-2 text-sm leading-tight">{project.name}</h4>
      
      {/* Priority badge */}
      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-2 ${priorityConfig.color}`}>
        {priorityConfig.label}
      </span>
      
      {/* Progress bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-2">
        <div
          className="bg-blue-500 h-1.5 rounded-full transition-all"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      
      {/* Dates and status */}
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>
          {project.start_date} ~ {project.end_date}
        </span>
        <span className={`${statusConfig.color}`}>
          {statusConfig.label}
        </span>
      </div>
      
      {/* Remaining days indicator */}
      {remainingDays > 0 && (
        <div className="mt-1 text-xs text-orange-600">
          剩餘 {remainingDays} 天
        </div>
      )}
    </div>
  )
}

function KanbanBoard() {
  const navigate = useNavigate()
  const { projects, remove } = useProjects()
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)

  // Group projects by status
  const projectsByStatus = useMemo(() => {
    const groups: Record<ProjectStatus, Project[]> = {
      preparation: [],
      waiting: [],
      in_progress: [],
      completed: [],
    }
    projects.forEach(project => {
      if (groups[project.status]) {
        groups[project.status].push(project)
      }
    })
    return groups
  }, [projects])

  const handleEditProject = useCallback((id: string) => {
    navigate(`/project/${id}`) // 原本導向 /edit/:id——App.tsx 無此路由（點擊白屏），改導實際存在的專案詳細頁
  }, [navigate])

  const handleDeleteProject = useCallback((id: string) => {
    if (confirm('確定刪除此專案？')) {
      remove(id)
      if (showDeleteConfirm === id) {
        setShowDeleteConfirm(null)
      }
    }
  }, [remove, showDeleteConfirm])

  // Count projects in each status
  const totalProjects = projects.length
  const activeProjects = projects.filter(p => ['in_progress', 'waiting'].includes(p.status)).length
  const completedProjects = projects.filter(p => p.status === 'completed').length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">專案看板</h1>
          <Link
            to="/"
            title="返回今日儀表板"
            className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium border border-gray-300 dark:border-gray-600 transition-colors"
          >
            🏠 今日
          </Link>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
          <span>總計: {totalProjects} 個專案</span>
          <span>進行中: {activeProjects}</span>
          <span>已完成: {completedProjects}</span>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map(column => {
          const columnProjects = projectsByStatus[column.key] || []
          return (
            <div
              key={column.key}
              className={`flex-shrink-0 w-72 ${column.color} rounded-lg border ${column.borderColor} p-3`}
            >
              {/* Column header */}
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100">{column.label}</h3>
                <span className="bg-white dark:bg-gray-800 px-2 py-0.5 rounded-full text-xs font-medium text-gray-600 dark:text-gray-300">
                  {columnProjects.length}
                </span>
              </div>
              
              {/* Project cards */}
              <div className="space-y-2">
                {columnProjects.map((project: Project) => (
                  <div key={project.id} className="relative group">
                    <ProjectCard
                      project={project}
                      onEdit={handleEditProject}
                    />
                    
                    {/* Delete button */}
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteProject(project.id)
                        }}
                        className="p-1 text-gray-400 dark:text-gray-500 hover:text-red-500 transition-colors"
                        title="刪除專案"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Empty state */}
              {columnProjects.length === 0 && (
                <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
                  尚無專案
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default KanbanBoard
