import React, { useState } from 'react'

function TranslationPage() {
    const [currentTranslation, setCurrentTranslation] = useState(0)
    const [userInput, setUserInput] = useState('')
    const [feedback, setFeedback] = useState(null)
    const [score, setScore] = useState(0)
    const [streak, setStreak] = useState(0)
    const [showResult, setShowResult] = useState(false)

    // Static translation exercises
    const translations = [
        {
            id: 1,
            english: "Good morning, how are you?",
            spanish: "Buenos días, ¿cómo estás?",
            alternatives: ["Buenos días, ¿cómo está?", "Buen día, ¿cómo estás?"],
            difficulty: "beginner"
        },
        {
            id: 2,
            english: "I would like a cup of coffee, please.",
            spanish: "Me gustaría una taza de café, por favor.",
            alternatives: ["Quisiera una taza de café, por favor.", "Quiero una taza de café, por favor."],
            difficulty: "beginner"
        },
        {
            id: 3,
            english: "Where is the nearest train station?",
            spanish: "¿Dónde está la estación de tren más cercana?",
            alternatives: ["¿Dónde queda la estación de tren más cercana?"],
            difficulty: "intermediate"
        }
    ]

    const checkTranslation = () => {
        const userAnswer = userInput.toLowerCase().trim()
        const correctAnswer = translations[currentTranslation].spanish.toLowerCase()
        const alternatives = translations[currentTranslation].alternatives.map(alt => alt.toLowerCase())

        // Simple similarity check (exact match or alternative)
        const isExactMatch = userAnswer === correctAnswer
        const isAlternative = alternatives.some(alt => userAnswer === alt)

        // Calculate similarity score (simplified - in real app would use embeddings)
        const similarity = calculateSimilarity(userAnswer, correctAnswer)

        if (isExactMatch || isAlternative) {
            const xpEarned = 100 + (streak * 10)
            setScore(score + xpEarned)
            setStreak(streak + 1)
            setFeedback({
                correct: true,
                message: "Perfect translation! 🎉",
                xpEarned,
                similarity: 100
            })
        } else if (similarity > 70) {
            const xpEarned = 50
            setScore(score + xpEarned)
            setStreak(0)
            setFeedback({
                correct: true,
                message: "Good attempt! Very close! 👍",
                xpEarned,
                similarity
            })
        } else {
            setStreak(0)
            setFeedback({
                correct: false,
                message: "Not quite right. Try again!",
                xpEarned: 0,
                similarity
            })
        }
    }

    const calculateSimilarity = (str1, str2) => {
        // Simple word overlap similarity (in real app would use embeddings)
        const words1 = str1.split(' ')
        const words2 = str2.split(' ')
        const commonWords = words1.filter(word => words2.includes(word))
        return Math.round((commonWords.length / Math.max(words1.length, words2.length)) * 100)
    }

    const nextTranslation = () => {
        if (currentTranslation + 1 < translations.length) {
            setCurrentTranslation(currentTranslation + 1)
            setUserInput('')
            setFeedback(null)
        } else {
            setShowResult(true)
        }
    }

    const restart = () => {
        setCurrentTranslation(0)
        setUserInput('')
        setFeedback(null)
        setScore(0)
        setStreak(0)
        setShowResult(false)
    }

    if (showResult) {
        return (
            <div className="translation-page">
                <div className="translation-result">
                    <h1>🎉 Translation Exercise Complete!</h1>
                    <p className="result-score">Total XP: {score}</p>
                    <p>Translations Completed: {translations.length}</p>
                    <button className="btn-primary" onClick={restart}>
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="translation-page">
            <div className="translation-header">
                <h1>🌐 Translation Checker</h1>
                <p>Translate the following sentences to Spanish</p>
                <div className="translation-stats">
                    <span className="score">Score: {score} XP</span>
                    <span className="streak">🔥 Streak: {streak}</span>
                </div>
            </div>

            <div className="translation-content">
                <div className="sentence-counter">
                    Translation {currentTranslation + 1} of {translations.length}
                    <span className={`difficulty ${translations[currentTranslation].difficulty}`}>
                        {translations[currentTranslation].difficulty}
                    </span>
                </div>

                <div className="source-sentence">
                    <h3>English:</h3>
                    <p className="sentence-text">{translations[currentTranslation].english}</p>
                </div>

                <div className="translation-input">
                    <h3>Spanish translation:</h3>
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type your translation here..."
                        className="translation-field"
                    />
                </div>

                {feedback && (
                    <div className={`feedback ${feedback.correct ? 'correct' : 'incorrect'}`}>
                        <p>{feedback.message}</p>
                        {feedback.similarity !== undefined && (
                            <p className="similarity">Similarity: {feedback.similarity}%</p>
                        )}
                        {feedback.correct && feedback.xpEarned > 0 && (
                            <p className="xp-earned">+{feedback.xpEarned} XP</p>
                        )}
                        {!feedback.correct && (
                            <div className="correct-answer">
                                <p><strong>Correct answer:</strong> {translations[currentTranslation].spanish}</p>
                                {translations[currentTranslation].alternatives.length > 0 && (
                                    <div className="alternatives">
                                        <strong>Also accepted:</strong>
                                        <ul>
                                            {translations[currentTranslation].alternatives.map((alt, idx) => (
                                                <li key={idx}>{alt}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                <div className="translation-actions">
                    <button
                        className="btn-primary"
                        onClick={checkTranslation}
                        disabled={!userInput.trim()}
                    >
                        Check Translation
                    </button>
                    {feedback && (
                        <button className="btn-primary" onClick={nextTranslation}>
                            {currentTranslation + 1 === translations.length ? 'Finish' : 'Next Translation'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default TranslationPage
