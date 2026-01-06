import React, { useEffect, useState } from 'react'
import { llamaApi } from '../services/llamaApi'

function QuizPage({ userProfile }) {
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [selectedAnswer, setSelectedAnswer] = useState(null)
    const [score, setScore] = useState(0)
    const [showResult, setShowResult] = useState(false)

    const [questions, setQuestions] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)

    const levelText = userProfile?.level || 'A1'
    const language = userProfile?.targetLanguage || 'Spanish'

    const loadQuiz = async () => {
        setIsLoading(true)
        setError(null)
        try {
            const result = await llamaApi.generateQuiz(language, levelText, 'general practice')
            const list = Array.isArray(result?.questions) ? result.questions : []
            if (list.length === 0) {
                throw new Error('Quiz generation returned no questions')
            }
            setQuestions(list)
            setCurrentQuestion(0)
            setSelectedAnswer(null)
            setScore(0)
            setShowResult(false)
        } catch (e) {
            setError(e?.message || 'Failed to generate quiz')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadQuiz()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleAnswerClick = (answer) => {
        setSelectedAnswer(answer)
    }

    const handleNextQuestion = () => {
        if (!questions[currentQuestion]) return
        if (selectedAnswer === questions[currentQuestion].correctAnswer) {
            setScore(score + 100)
        }

        if (currentQuestion + 1 < questions.length) {
            setCurrentQuestion(currentQuestion + 1)
            setSelectedAnswer(null)
        } else {
            setShowResult(true)
        }
    }

    const handleRestart = () => {
        loadQuiz()
    }

    if (showResult) {
        return (
            <div className="quiz-page">
                <div className="quiz-result">
                    <h1>🎉 Quiz Complete!</h1>
                    <p className="result-score">You earned {score} XP!</p>
                    <p>Correct answers: {score / 100} / {questions.length}</p>
                    <button className="btn-primary" onClick={handleRestart}>
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="quiz-page">
                <div className="quiz-result">
                    <h1>📝 {language} Quiz</h1>
                    <p>Generating your quiz...</p>
                </div>
            </div>
        )
    }

    if (error || questions.length === 0) {
        return (
            <div className="quiz-page">
                <div className="quiz-result">
                    <h1>📝 {language} Quiz</h1>
                    <p>{error || 'No quiz questions available.'}</p>
                    <button className="btn-primary" onClick={handleRestart}>
                        Retry
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="quiz-page">
            <div className="quiz-header">
                <h1>📝 {language} Quiz</h1>
                <p>Question {currentQuestion + 1} of {questions.length}</p>
                <p className="score">Score: {score} XP</p>
            </div>

            <div className="quiz-question">
                <h2>{questions[currentQuestion].question}</h2>

                <div className="quiz-options">
                    {questions[currentQuestion].options.map((option, index) => (
                        <button
                            key={index}
                            className={`quiz-option ${selectedAnswer === option ? 'selected' : ''}`}
                            onClick={() => handleAnswerClick(option)}
                        >
                            {option}
                        </button>
                    ))}
                </div>

                <button
                    className="btn-primary"
                    onClick={handleNextQuestion}
                    disabled={!selectedAnswer}
                >
                    {currentQuestion + 1 === questions.length ? 'Finish' : 'Next Question'}
                </button>
            </div>
        </div>
    )
}

export default QuizPage
