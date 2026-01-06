import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import QuizPage from './pages/QuizPage'
import ChatPage from './pages/ChatPage'
import ProgressPage from './pages/ProgressPage'
import SpellCheckerPage from './pages/SpellCheckerPage'
import TranslationPage from './pages/TranslationPage'
import LessonRecommendationPage from './pages/LessonRecommendationPage'
import OnboardingPage from './pages/OnboardingPage'
import './App.css'

function App() {
  const [userProfile, setUserProfile] = useState(null)

  useEffect(() => {
    // Check if user has already completed onboarding
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
  }, [])

  const handleOnboardingComplete = (profile) => {
    setUserProfile(profile)
  }

  const handleResetProfile = () => {
    localStorage.removeItem('userProfile')
    setUserProfile(null)
  }

  // Show onboarding if user hasn't completed it
  if (!userProfile || !userProfile.testPassed) {
    return <OnboardingPage onComplete={handleOnboardingComplete} />
  }

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <h1>🌍 Language Quest</h1>
          <div className="nav-user-info">
            <span className="user-language">
              Learning: <strong>{userProfile.targetLanguage}</strong> ({userProfile.level})
            </span>
            <button className="reset-btn" onClick={handleResetProfile} title="Reset Profile">
              ⚙️
            </button>
          </div>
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
            <Route path="/" element={<Dashboard userProfile={userProfile} />} />
            <Route path="/quiz" element={<QuizPage userProfile={userProfile} />} />
            <Route path="/spell-checker" element={<SpellCheckerPage userProfile={userProfile} />} />
            <Route path="/translation" element={<TranslationPage userProfile={userProfile} />} />
            <Route path="/lessons" element={<LessonRecommendationPage userProfile={userProfile} />} />
            <Route path="/chat" element={<ChatPage userProfile={userProfile} />} />
            <Route path="/progress" element={<ProgressPage userProfile={userProfile} />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
