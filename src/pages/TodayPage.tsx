import { todayStr } from '@/utils/routineUtils'
import { formatMonthDay, getDayOfWeek } from '@/utils/dateUtils'

// 今日儀表板（20261228 Today-First）——登陸頁。
// Task 4 先放佔位讓路由通，Task 5 填肉（buildTodayBoard 渲染）。

function TodayPage() {
  const today = todayStr()
  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">今日</h1>
        <p className="text-gray-500 dark:text-gray-400">
          {formatMonthDay(today)}・週{getDayOfWeek(today)}
        </p>
        <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">儀表板建置中（Task 5）</p>
      </div>
    </div>
  )
}

export default TodayPage