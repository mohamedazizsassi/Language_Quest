import React, { useState } from 'react'

function SpellCheckerPage() {
    const [currentSentence, setCurrentSentence] = useState(0)
    const [userInput, setUserInput] = useState('')
    const [feedback, setFeedback] = useState(null)
    const [score, setScore] = useState(0)
    const [showResult, setShowResult] = useState(false)

    // Static sentences with errors
    const sentences = [
        {
            id: 1,
            incorrect: "She don't likes pizza",
            correct: "She doesn't like pizza",
            errors: ["don't → doesn't", "likes → like"],
            hint: "Check subject-verb agreement"
        },
        {
            id: 2,
            incorrect: "He go to school everyday",
            correct: "He goes to school every day",
            errors: ["go → goes", "everyday → every day"],
            hint: "Remember the third person singular form"
        },
        {
            id: 3,
            incorrect: "They was playing football yesterday",
            correct: "They were playing football yesterday",
            errors: ["was → were"],
            hint: "Check the plural form of past tense 'to be'"
        }
    ]

    const checkAnswer = () => {
        const currentCorrect = sentences[currentSentence].correct.toLowerCase().trim()
        const userAnswer = userInput.toLowerCase().trim()

        if (userAnswer === currentCorrect) {
            setFeedback({
                correct: true,
                message: "Perfect! 🎉 You corrected all the errors!",
                xpEarned: 100
            })
            setScore(score + 100)
        } else {
            setFeedback({
                correct: false,
                message: "Not quite right. Try again!",
                xpEarned: 0
            })
        }
    }

    const nextSentence = () => {
        if (currentSentence + 1 < sentences.length) {
            setCurrentSentence(currentSentence + 1)
            setUserInput('')
            setFeedback(null)
        } else {
            setShowResult(true)
        }
    }

    const restart = () => {
        setCurrentSentence(0)
        setUserInput('')
        setFeedback(null)
        setScore(0)
        setShowResult(false)
    }

    if (showResult) {
        return (
            <div className="spell-checker-page">
                <div className="checker-result">
                    <h1>🎉 Exercise Complete!</h1>
                    <p className="result-score">Total XP: {score}</p>
                    <p>Sentences Corrected: {score / 100} / {sentences.length}</p>
                    <button className="btn-primary" onClick={restart}>
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="spell-checker-page">
            <div className="checker-header">
                <h1>✍️ Spell & Grammar Checker</h1>
                <p>Find and correct the errors in these sentences</p>
                <p className="score">Score: {score} XP</p>
            </div>

            <div className="checker-content">
                <div className="sentence-counter">
                    Sentence {currentSentence + 1} of {sentences.length}
                </div>

                <div className="incorrect-sentence">
                    <h3>Find the errors:</h3>
                    <p className="sentence-text">{sentences[currentSentence].incorrect}</p>
                </div>

                <div className="hint-box">
                    <p>💡 Hint: {sentences[currentSentence].hint}</p>
                    <div className="errors-list">
                        <strong>Errors to fix:</strong>
                        <ul>
                            {sentences[currentSentence].errors.map((error, index) => (
                                <li key={index}>{error}</li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="correction-input">
                    <h3>Your correction:</h3>
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type the corrected sentence here..."
                        className="correction-field"
                    />
                </div>

                {feedback && (
                    <div className={`feedback ${feedback.correct ? 'correct' : 'incorrect'}`}>
                        <p>{feedback.message}</p>
                        {feedback.correct && <p className="xp-earned">+{feedback.xpEarned} XP</p>}
                        {!feedback.correct && (
                            <p className="correct-answer">
                                Correct answer: {sentences[currentSentence].correct}
                            </p>
                        )}
                    </div>
                )}

                <div className="checker-actions">
                    <button
                        className="btn-primary"
                        onClick={checkAnswer}
                        disabled={!userInput.trim()}
                    >
                        Check Answer
                    </button>
                    {feedback && (
                        <button className="btn-primary" onClick={nextSentence}>
                            {currentSentence + 1 === sentences.length ? 'Finish' : 'Next Sentence'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default SpellCheckerPage
