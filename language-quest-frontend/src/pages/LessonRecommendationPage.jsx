import React, { useEffect, useMemo, useState } from 'react'
import { llamaApi } from '../services/llamaApi'

function LessonRecommendationPage({ userProfile }) {
    const [userLevel, setUserLevel] = useState('beginner')
    const [completedLessons, setCompletedLessons] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('all')

    const [lessons, setLessons] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)

    const language = userProfile?.targetLanguage || 'Spanish'

    const mapProfileLevelToBucket = (lvl) => {
        const t = String(lvl || '').toUpperCase()
        if (t.startsWith('A')) return 'beginner'
        if (t.startsWith('B')) return 'intermediate'
        if (t.startsWith('C')) return 'advanced'
        return 'beginner'
    }

    useEffect(() => {
        if (userProfile?.level) {
            setUserLevel(mapProfileLevelToBucket(userProfile.level))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const loadLessons = async () => {
        setIsLoading(true)
        setError(null)
        try {
            const interests = selectedCategory === 'all' ? 'general practice' : selectedCategory
            const result = await llamaApi.recommendLessons(language, userLevel, interests)
            const list = Array.isArray(result?.lessons) ? result.lessons : []
            if (list.length === 0) throw new Error('No lessons returned')
            setLessons(list)
        } catch (e) {
            setError(e?.message || 'Failed to load lessons')
            setLessons([])
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadLessons()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userLevel, selectedCategory])

    const toggleLessonComplete = (lessonId) => {
        if (completedLessons.includes(lessonId)) {
            setCompletedLessons(completedLessons.filter(id => id !== lessonId))
        } else {
            setCompletedLessons([...completedLessons, lessonId])
        }
    }

    const filteredLessons = useMemo(() => {
        if (selectedCategory === 'all') return lessons
        return lessons.filter((l) => l.category === selectedCategory)
    }, [lessons, selectedCategory])

    const recommendedLessons = useMemo(() => {
        return lessons.filter((lesson) => lesson.isRecommended && !completedLessons.includes(lesson.id))
    }, [lessons, completedLessons])

    return (
        <div className="lesson-recommendation-page">
            <div className="recommendation-header">
                <h1>📚 Personalized Lesson Recommendations</h1>
                <p>AI-powered adaptive learning path based on your progress</p>
            </div>

            {isLoading && (
                <div className="progress-summary">
                    <p>Loading recommendations...</p>
                </div>
            )}

            {error && (
                <div className="progress-summary">
                    <p>{error}</p>
                    <button className="btn-primary" onClick={loadLessons}>
                        Retry
                    </button>
                </div>
            )}

            <div className="level-selector">
                <h3>Your Level:</h3>
                <div className="level-buttons">
                    <button
                        className={`level-btn ${userLevel === 'beginner' ? 'active' : ''}`}
                        onClick={() => setUserLevel('beginner')}
                    >
                        🌱 Beginner
                    </button>
                    <button
                        className={`level-btn ${userLevel === 'intermediate' ? 'active' : ''}`}
                        onClick={() => setUserLevel('intermediate')}
                    >
                        🌿 Intermediate
                    </button>
                    <button
                        className={`level-btn ${userLevel === 'advanced' ? 'active' : ''}`}
                        onClick={() => setUserLevel('advanced')}
                    >
                        🌳 Advanced
                    </button>
                </div>
            </div>

            <div className="category-filter">
                <h3>Filter by Category:</h3>
                <div className="filter-buttons">
                    <button
                        className={`filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
                        onClick={() => setSelectedCategory('all')}
                    >
                        All
                    </button>
                    <button
                        className={`filter-btn ${selectedCategory === 'vocabulary' ? 'active' : ''}`}
                        onClick={() => setSelectedCategory('vocabulary')}
                    >
                        📖 Vocabulary
                    </button>
                    <button
                        className={`filter-btn ${selectedCategory === 'grammar' ? 'active' : ''}`}
                        onClick={() => setSelectedCategory('grammar')}
                    >
                        ✍️ Grammar
                    </button>
                    <button
                        className={`filter-btn ${selectedCategory === 'conversation' ? 'active' : ''}`}
                        onClick={() => setSelectedCategory('conversation')}
                    >
                        💬 Conversation
                    </button>
                </div>
            </div>

            {recommendedLessons.length > 0 && (
                <div className="recommended-section">
                    <h2>🎯 Recommended for You</h2>
                    <div className="lessons-grid">
                        {recommendedLessons.map(lesson => (
                            <div key={lesson.id} className="lesson-card recommended">
                                <div className="lesson-header">
                                    <h3>{lesson.title}</h3>
                                    <span className="recommended-badge">⭐ Recommended</span>
                                </div>
                                <p className="lesson-description">{lesson.description}</p>
                                <div className="lesson-meta">
                                    <span className="category-badge">{lesson.category}</span>
                                    <span className="xp-reward">+{lesson.xpReward} XP</span>
                                </div>
                                <button
                                    className={`btn-primary ${completedLessons.includes(lesson.id) ? 'completed' : ''}`}
                                    onClick={() => toggleLessonComplete(lesson.id)}
                                >
                                    {completedLessons.includes(lesson.id) ? '✓ Completed' : 'Start Lesson'}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="all-lessons-section">
                <h2>All {userLevel.charAt(0).toUpperCase() + userLevel.slice(1)} Lessons</h2>
                <div className="lessons-grid">
                    {filteredLessons.map(lesson => (
                        <div
                            key={lesson.id}
                            className={`lesson-card ${completedLessons.includes(lesson.id) ? 'completed' : ''}`}
                        >
                            <div className="lesson-header">
                                <h3>{lesson.title}</h3>
                                {completedLessons.includes(lesson.id) && (
                                    <span className="completed-badge">✓ Done</span>
                                )}
                            </div>
                            <p className="lesson-description">{lesson.description}</p>
                            <div className="lesson-meta">
                                <span className="category-badge">{lesson.category}</span>
                                <span className="xp-reward">+{lesson.xpReward} XP</span>
                            </div>
                            <button
                                className={`btn-primary ${completedLessons.includes(lesson.id) ? 'completed' : ''}`}
                                onClick={() => toggleLessonComplete(lesson.id)}
                            >
                                {completedLessons.includes(lesson.id) ? '✓ Completed' : 'Start Lesson'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="progress-summary">
                <h3>Your Progress</h3>
                <p>Completed Lessons: {completedLessons.length}</p>
                <p>Total XP Available: {filteredLessons.reduce((acc, lesson) => acc + (Number(lesson.xpReward) || 0), 0)}</p>
                <p>XP Earned: {filteredLessons
                    .filter(lesson => completedLessons.includes(lesson.id))
                    .reduce((acc, lesson) => acc + (Number(lesson.xpReward) || 0), 0)
                }</p>
            </div>
        </div>
    )
}

export default LessonRecommendationPage
