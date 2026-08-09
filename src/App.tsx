import { HashRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import ScenarioList from './pages/ScenarioList'
import ScenarioChat from './pages/ScenarioChat'
import Courses from './pages/Courses'
import CoursePlayer from './pages/CoursePlayer'
import Glossary from './pages/Glossary'
import GlossaryEntryPage from './pages/GlossaryEntryPage'
import Scorecard from './pages/Scorecard'
import Settings from './pages/Settings'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/scenarios" element={<ScenarioList />} />
          <Route path="/scenario/:id" element={<ScenarioChat />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/course/:id" element={<CoursePlayer />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/glossary/:slug" element={<GlossaryEntryPage />} />
          <Route path="/scorecard" element={<Scorecard />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
