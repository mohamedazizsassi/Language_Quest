import React, { useState } from 'react'

function LessonRecommendationPage() {
    const [userLevel, setUserLevel] = useState('beginner')
    const [completedLessons, setCompletedLessons] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('all')

    // Static lesson data
    const lessons = {
        beginner: [
            {
                id: 'b1',
                title: 'Basic Greetings',
                category: 'vocabulary',
                xpReward: 50,
                difficulty: 'beginner',
                description: 'Learn common Spanish greetings',
                isRecommended: true,
                completed: false
            },
            {
                id: 'b2',
                title: 'Numbers 1-20',
                category: 'vocabulary',
                xpReward: 50,
                difficulty: 'beginner',
                description: 'Master basic numbers in Spanish',
                isRecommended: true,
                completed: false
            },
            {
                id: 'b3',
                title: 'Present Tense Basics',
                category: 'grammar',
                xpReward: 75,
                difficulty: 'beginner',
                description: 'Introduction to present tense verbs',
                isRecommended: false,
                completed: false
            }
        ],
        intermediate: [
            {
                id: 'i1',
                title: 'Past Tense (Preterite)',
                category: 'grammar',
                xpReward: 100,
                difficulty: 'intermediate',
                description: 'Learn how to talk about past events',
                isRecommended: true,
                completed: false
            },
            {
                id: 'i2',
                title: 'Conversational Phrases',
                category: 'conversation',
                xpReward: 100,
                difficulty: 'intermediate',
                description: 'Common phrases for everyday situations',
                isRecommended: true,
                completed: false
            },
            {
                id: 'i3',
                title: 'Food & Restaurant Vocabulary',
                category: 'vocabulary',
                xpReward: 75,
                difficulty: 'intermediate',
                description: 'Order food and navigate menus',
                isRecommended: false,
                completed: false
            }
        ],
        advanced: [
            {
                id: 'a1',
                title: 'Subjunctive Mood',
                category: 'grammar',
                xpReward: 150,
                difficulty: 'advanced',
                description: 'Master the subjunctive tense',
                isRecommended: true,
                completed: false
            },
            {
                id: 'a2',
                title: 'Business Spanish',
                category: 'vocabulary',
                xpReward: 150,
                difficulty: 'advanced',
                description: 'Professional vocabulary and phrases',
                isRecommended: false,
                completed: false
            },
            {
                id: 'a3',
                title: 'Complex Sentence Structures',
                category: 'grammar',
                xpReward: 150,
                difficulty: 'advanced',
                description: 'Build sophisticated sentences',
                isRecommended: true,
                completed: false
            }
        ]
    }

    const toggleLessonComplete = (lessonId) => {
        if (completedLessons.includes(lessonId)) {
            setCompletedLessons(completedLessons.filter(id => id !== lessonId))
        } else {
            setCompletedLessons([...completedLessons, lessonId])
        }
    }

    const getLessonsForLevel = () => {
        const levelLessons = lessons[userLevel]
        if (selectedCategory === 'all') {
            return levelLessons
        }
        return levelLessons.filter(lesson => lesson.category === selectedCategory)
    }

    const getRecommendedLessons = () => {
        return lessons[userLevel].filter(lesson =>
            lesson.isRecommended && !completedLessons.includes(lesson.id)
        )
    }

    return (
        <div className="lesson-recommendation-page">
            <div className="recommendation-header">
                <h1>📚 Personalized Lesson Recommendations</h1>
                <p>AI-powered adaptive learning path based on your progress</p>
            </div>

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

            {getRecommendedLessons().length > 0 && (
                <div className="recommended-section">
                    <h2>🎯 Recommended for You</h2>
                    <div className="lessons-grid">
                        {getRecommendedLessons().map(lesson => (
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
                    {getLessonsForLevel().map(lesson => (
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
                <p>Total XP Available: {getLessonsForLevel().reduce((acc, lesson) => acc + lesson.xpReward, 0)}</p>
                <p>XP Earned: {getLessonsForLevel()
                    .filter(lesson => completedLessons.includes(lesson.id))
                    .reduce((acc, lesson) => acc + lesson.xpReward, 0)
                }</p>
            </div>
        </div>
    )
}

export default LessonRecommendationPage
