import { HashRouter, Routes, Route } from 'react-router-dom'
import GanttPage from './pages/GanttPage'
import TodayPage from './pages/TodayPage'
import RetroPage from './pages/RetroPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import DailyPage from './pages/DailyPage'
import ArchivePage from './pages/ArchivePage'
import LedgerPage from './pages/LedgerPage'
import MemoPage from './pages/MemoPage'
import TopicsPage from './pages/TopicsPage'
import SettingsPage from './pages/SettingsPage'
import KanbanBoard from './pages/KanbanBoard'
import ThemeToggle from './components/ThemeToggle'
import StyleToggle from './components/StyleToggle'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/gantt" element={<GanttPage />} />
        <Route path="/board" element={<KanbanBoard />} />
        <Route path="/project/:id" element={<ProjectDetailPage />} />
        <Route path="/daily/:date?" element={<DailyPage />} />
        <Route path="/ledger" element={<LedgerPage />} />
        <Route path="/memo" element={<MemoPage />} />
        <Route path="/topics" element={<TopicsPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/retro" element={<RetroPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
      <ThemeToggle />
      <StyleToggle />
    </HashRouter>
  )
}

export default App
