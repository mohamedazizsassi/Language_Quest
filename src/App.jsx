import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import QuizPage from './pages/QuizPage'
import ChatPage from './pages/ChatPage'
import ProgressPage from './pages/ProgressPage'
import SpellCheckerPage from './pages/SpellCheckerPage'
import TranslationPage from './pages/TranslationPage'
import LessonRecommendationPage from './pages/LessonRecommendationPage'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <h1>🌍 Language Quest</h1>
          <ul className="nav-links">
            <li><Link to="/">Dashboard</Link></li>
            <li><Link to="/quiz">Quiz</Link></li>
            <li><Link to="/spell-checker">Spell Check</Link></li>
            <li><Link to="/translation">Translation</Link></li>
            <li><Link to="/lessons">Lessons</Link></li>
            <li><Link to="/chat">Chat</Link></li>
            <li><Link to="/progress">Progress</Link></li>
          </ul>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/spell-checker" element={<SpellCheckerPage />} />
            <Route path="/translation" element={<TranslationPage />} />
            <Route path="/lessons" element={<LessonRecommendationPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/progress" element={<ProgressPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
