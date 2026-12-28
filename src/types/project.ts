export type ProjectStatus = 'preparation' | 'in_progress' | 'waiting' | 'completed'

export type ProjectPriority = 'high' | 'medium' | 'low'

export interface Milestone {
  id: string
  name: string
  start_date: string // YYYY-MM-DD — when activity starts
  end_date: string   // YYYY-MM-DD — when activity ends (defaults to start_date if same)
  tags: string[]
  description?: string
  created_at: string
  updated_at: string
  archived_at?: string // YYYY-MM-DD — 退場日；undefined = 仍在總覽
}

export interface Project {
  id: string
  name: string
  description: string
  parent_id: string | null
  sort_order: number  // 0 = top, higher = lower; used for reordering within same level
  start_date: string // YYYY-MM-DD
  end_date: string   // YYYY-MM-DD
  status: ProjectStatus
  priority: ProjectPriority
  tags: string[]
  progress: number // 0-100
  created_at: string // ISO-8601
  updated_at: string // ISO-8601
  actual_start_date?: string
  actual_end_date?: string
  archived_at?: string // YYYY-MM-DD — 退場日；undefined = 仍在總覽
}

export type ProjectStatusLabel = {
  key: ProjectStatus
  label: string
  color: string
  bgColor: string
}

export const STATUS_CONFIG: Record<ProjectStatus, ProjectStatusLabel> = {
  preparation: { key: 'preparation', label: '準備中', color: 'text-yellow-700 dark:text-yellow-400', bgColor: 'bg-yellow-400' },
  in_progress: { key: 'in_progress', label: '進行中', color: 'text-blue-700 dark:text-blue-400', bgColor: 'bg-blue-500' },
  waiting:     { key: 'waiting',     label: '等待中', color: 'text-orange-700 dark:text-orange-400', bgColor: 'bg-orange-400' },
  completed:   { key: 'completed',   label: '已完成', color: 'text-green-700 dark:text-green-400', bgColor: 'bg-green-500' },
}

export type PriorityLabel = {
  key: ProjectPriority
  label: string
  color: string
}

export const PRIORITY_CONFIG: Record<ProjectPriority, PriorityLabel> = {
  high:    { key: 'high',    label: '高',    color: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-950' },
  medium:  { key: 'medium',  label: '中',    color: 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-950' },
  low:     { key: 'low',     label: '低',    color: 'text-gray-500 bg-gray-100 dark:text-gray-400 dark:bg-gray-700' },
}

export interface Todo {
  id: string
  name: string
  priority: ProjectPriority
  sort_order: number  // 0 = top, higher = lower
  description?: string
  completed: boolean
  due_date?: string       // YYYY-MM-DD — 到期日；undefined = 無日期（不進「今日待辦」）
  completed_date?: string // YYYY-MM-DD — 完成日；標記完成時蓋戳、取消完成時清除
  created_at: string
  updated_at: string
  archived_at?: string // YYYY-MM-DD — 退場日；undefined = 仍在總覽
}

// Quick-pick tags offered as one-tap buttons in project & activity forms
export const QUICK_TAGS: string[] = ['工作', '採購', '上課', '會議', '研究', '考試']

// ── Daily Routine (流水帳) ──
// 觸發語意（使用者確認）：同一維度內 OR、跨維度 OR、全空條件 = 不出現
export interface Routine {
  id: string
  name: string
  weekdays: number[]      // 0=日 1=一 ... 6=六
  monthDays: number[]     // 1..31
  tags: string[]          // 今日活動（milestone）含任一標籤即觸發
  sort_order: number
  completed_date?: string // YYYY-MM-DD，最後勾選日；隔天自動失效
  created_at: string
  updated_at: string
}

// 星期顯示（index 0..6）
export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六']

// ── Ledger（記帳／收支）──
export type LedgerKind = 'income' | 'expense'

/** 記帳一筆：amount 恆正，方向由 kind 決定 */
export interface LedgerEntry {
  id: string
  date: string          // YYYY-MM-DD
  kind: LedgerKind
  amount: number      // > 0，單位 TWD
  category: string    // 餐飲/交通/工資…
  note?: string
  created_at: string
  updated_at: string
}

export const LEDGER_KIND_LABELS: Record<LedgerKind, string> = { income: '收入', expense: '支出' }
export const LEDGER_QUICK_CATEGORIES = ['餐飲', '交通', '購物', '訂閱', '醫療', '工資', '獎金', '其他']

// ── Memo（備忘錄／便條）──
export interface Memo {
  id: string
  title: string       // 簡短標題（沒填時由內文截斷補）
  content: string     // 內文（可空）；title/content 至少一非空
  tags: string[]
  date: string        // YYYY-MM-DD 記錄日（預設今日）
  pinned?: boolean    // 置頂
  created_at: string
  updated_at: string
}

export const MEMO_QUICK_TAGS = ['待跟進', '靈感', '電話', '約', '帳務', '其他']

// ── Topic（選題庫／每日一文）──
export type TopicStatus = 'pool' | 'writing' | 'done'

export interface Topic {
  id: string
  title: string          // 主題（必填）
  outline?: string      // 可選大綱／靈感正文
  tags: string[]
  status: TopicStatus   // pool 儲備 / writing 撰寫中（黏住今日題）/ done 已交卷
  sort_order: number    // 池內輪流順序（0 = 隊首，先寫）
  added_date: string    // YYYY-MM-DD 入庫日
  done_date?: string    // YYYY-MM-DD 交卷日；undefined = 未交卷
  created_at: string
  updated_at: string
}

export const TOPIC_QUICK_TAGS = ['散文', '技術', '隨筆', '評論', '教學', '其他']
export const TOPIC_STATUS_LABELS: Record<TopicStatus, string> = { pool: '儲備', writing: '撰寫中', done: '已完成' }
