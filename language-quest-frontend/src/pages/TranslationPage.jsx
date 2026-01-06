import React, { useEffect, useState } from 'react'
import { llamaApi } from '../services/llamaApi'

function TranslationPage({ userProfile }) {
    const [currentTranslation, setCurrentTranslation] = useState(0)
    const [userInput, setUserInput] = useState('')
    const [feedback, setFeedback] = useState(null)
    const [score, setScore] = useState(0)
    const [streak, setStreak] = useState(0)
    const [showResult, setShowResult] = useState(false)

    const [translations, setTranslations] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [isChecking, setIsChecking] = useState(false)
    const [error, setError] = useState(null)

    const toLanguage = userProfile?.targetLanguage || 'Spanish'
    const levelText = userProfile?.level || 'A1'

    const loadExercises = async () => {
        setIsLoading(true)
        setError(null)
        try {
            const result = await llamaApi.generateTranslationExercises('English', toLanguage, levelText)
            const list = Array.isArray(result?.exercises) ? result.exercises : []
            if (list.length === 0) throw new Error('No translation exercises generated')

            // Normalize fields to match existing UI expectations
            const normalized = list.map((ex, idx) => ({
                id: ex.id || String(idx + 1),
                english: ex.source,
                spanish: ex.target,
                alternatives: Array.isArray(ex.alternatives) ? ex.alternatives : [],
                difficulty: ex.difficulty || 'beginner'
            }))
            setTranslations(normalized)
            setCurrentTranslation(0)
            setUserInput('')
            setFeedback(null)
            setScore(0)
            setStreak(0)
            setShowResult(false)
        } catch (e) {
            setError(e?.message || 'Failed to generate exercises')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadExercises()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const checkTranslation = async () => {
        if (!translations[currentTranslation] || isChecking) return
        setIsChecking(true)
        setError(null)

        const ex = translations[currentTranslation]

        try {
            const result = await llamaApi.checkTranslation({
                source: ex.english,
                from: 'English',
                to: toLanguage,
                userTranslation: userInput,
                expected: ex.spanish,
                alternatives: ex.alternatives
            })

            const correct = Boolean(result?.correct)
            const similarity = typeof result?.similarity === 'number' ? result.similarity : undefined
            const message = result?.message || (correct ? 'Correct!' : 'Not quite right. Try again!')

            if (correct) {
                const xpEarned = 100 + (streak * 10)
                setScore(score + xpEarned)
                setStreak(streak + 1)
                setFeedback({ correct: true, message, xpEarned, similarity })
            } else {
                setStreak(0)
                setFeedback({ correct: false, message, xpEarned: 0, similarity })
            }
        } catch (e) {
            setError(e?.message || 'Failed to check translation')
        } finally {
            setIsChecking(false)
        }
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
        loadExercises()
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

    if (isLoading) {
        return (
            <div className="translation-page">
                <div className="translation-result">
                    <h1>🌐 Translation Checker</h1>
                    <p>Generating translation exercises...</p>
                </div>
            </div>
        )
    }

    if (error || translations.length === 0) {
        return (
            <div className="translation-page">
                <div className="translation-result">
                    <h1>🌐 Translation Checker</h1>
                    <p>{error || 'No exercises available.'}</p>
                    <button className="btn-primary" onClick={restart}>
                        Retry
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="translation-page">
            <div className="translation-header">
                <h1>🌐 Translation Checker</h1>
                <p>Translate the following sentences to {toLanguage}</p>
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
                    <h3>{toLanguage} translation:</h3>
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type your translation here..."
                        className="translation-field"
                        disabled={isChecking}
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
                        disabled={!userInput.trim() || isChecking}
                    >
                        {isChecking ? 'Checking...' : 'Check Translation'}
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
