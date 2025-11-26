import React from 'react'

function ProgressPage() {
  // Static progress data
  const badges = [
    { name: 'First Steps', icon: '👣', earned: true },
    { name: 'Word Master', icon: '📚', earned: true },
    { name: '7-Day Streak', icon: '🔥', earned: true },
    { name: '100 Correct', icon: '💯', earned: false },
    { name: 'Chat Expert', icon: '💬', earned: false },
    { name: 'Grammar Guru', icon: '✍️', earned: false }
  ]

  const progressHistory = [
    { date: 'Nov 20', xpGained: 150 },
    { date: 'Nov 21', xpGained: 200 },
    { date: 'Nov 22', xpGained: 180 },
    { date: 'Nov 23', xpGained: 220 },
    { date: 'Nov 24', xpGained: 190 },
    { date: 'Nov 25', xpGained: 250 },
    { date: 'Nov 26', xpGained: 300 }
  ]

  const maxXP = Math.max(...progressHistory.map(p => p.xpGained))

  return (
    <div className="progress-page">
      <h1>📊 Your Progress</h1>

      <div className="badges-section">
        <h2>🏆 Badges</h2>
        <div className="badges-grid">
          {badges.map((badge, index) => (
            <div
              key={index}
              className={`badge-card ${badge.earned ? 'earned' : 'locked'}`}
            >
              <div className="badge-icon">{badge.icon}</div>
              <p>{badge.name}</p>
              {!badge.earned && <span className="locked-badge">🔒</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="history-section">
        <h2>📈 Weekly Progress</h2>
        <div className="progress-chart">
          {progressHistory.map((day, index) => (
            <div key={index} className="chart-bar">
              <div 
                className="bar-fill" 
                style={{ height: `${(day.xpGained / maxXP) * 100}%` }}
              >
                <span className="bar-value">{day.xpGained}</span>
              </div>
              <span className="bar-label">{day.date}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="stats-summary">
        <h2>📊 Statistics</h2>
        <div className="summary-cards">
          <div className="summary-card">
            <h3>Total XP Earned</h3>
            <p className="summary-value">1,490 XP</p>
          </div>
          <div className="summary-card">
            <h3>Badges Earned</h3>
            <p className="summary-value">3 / 6</p>
          </div>
          <div className="summary-card">
            <h3>Current Streak</h3>
            <p className="summary-value">7 Days 🔥</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgressPage
