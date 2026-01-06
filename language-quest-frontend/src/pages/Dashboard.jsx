import React from 'react'
import { useNavigate } from 'react-router-dom'

function Dashboard({ userProfile }) {
    const navigate = useNavigate()

    // Static data
    const user = {
        username: 'Learner',
        xp: 1250,
        level: 5,
        streak: 7
    }

    return (
        <div className="dashboard">
            <h1>Welcome back, {user.username}! 👋</h1>
            {userProfile && (
                <p style={{ color: 'white', textAlign: 'center', marginTop: '-1rem', marginBottom: '2rem', fontSize: '1.1rem' }}>
                    You're learning <strong>{userProfile.targetLanguage}</strong> at level <strong>{userProfile.level}</strong>
                </p>
            )}

            <div className="stats-container">
                <div className="stat-card">
                    <h3>⭐ Level</h3>
                    <p className="stat-value">{user.level}</p>
                </div>

                <div className="stat-card">
                    <h3>💎 XP</h3>
                    <p className="stat-value">{user.xp}</p>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: '65%' }}></div>
                    </div>
                    <p className="progress-text">650 / 1000 to next level</p>
                </div>

                <div className="stat-card">
                    <h3>🔥 Streak</h3>
                    <p className="stat-value">{user.streak} days</p>
                </div>
            </div>

            <div className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="action-cards">
                    <div className="action-card">
                        <h3>📝 Daily Quiz</h3>
                        <p>Test your knowledge</p>
                        <button className="btn-primary" onClick={() => navigate('/quiz')}>
                            Start Quiz
                        </button>
                    </div>

                    <div className="action-card">
                        <h3>✍️ Spell Check</h3>
                        <p>Fix grammar errors</p>
                        <button className="btn-primary" onClick={() => navigate('/spell-checker')}>
                            Practice Now
                        </button>
                    </div>

                    <div className="action-card">
                        <h3>🌐 Translation</h3>
                        <p>Test your translation skills</p>
                        <button className="btn-primary" onClick={() => navigate('/translation')}>
                            Start Translating
                        </button>
                    </div>

                    <div className="action-card">
                        <h3>📚 Lessons</h3>
                        <p>Personalized learning path</p>
                        <button className="btn-primary" onClick={() => navigate('/lessons')}>
                            View Lessons
                        </button>
                    </div>

                    <div className="action-card">
                        <h3>💬 Practice Chat</h3>
                        <p>Conversation practice</p>
                        <button className="btn-primary" onClick={() => navigate('/chat')}>
                            Start Chat
                        </button>
                    </div>

                    <div className="action-card">
                        <h3>📊 View Progress</h3>
                        <p>Track your journey</p>
                        <button className="btn-primary" onClick={() => navigate('/progress')}>
                            View Stats
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
