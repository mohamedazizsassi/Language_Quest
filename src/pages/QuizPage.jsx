import React, { useState } from 'react'

function QuizPage() {
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [selectedAnswer, setSelectedAnswer] = useState(null)
    const [score, setScore] = useState(0)
    const [showResult, setShowResult] = useState(false)

    // Static quiz data
    const questions = [
        {
            id: '1',
            question: 'La ____ es grande.',
            options: ['casa', 'gato', 'comer', 'agua'],
            correctAnswer: 'casa'
        },
        {
            id: '2',
            question: 'El ____ es negro.',
            options: ['perro', 'gato', 'libro', 'mesa'],
            correctAnswer: 'gato'
        },
        {
            id: '3',
            question: 'Yo quiero ____.',
            options: ['dormir', 'comer', 'hablar', 'escribir'],
            correctAnswer: 'comer'
        }
    ]

    const handleAnswerClick = (answer) => {
        setSelectedAnswer(answer)
    }

    const handleNextQuestion = () => {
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
        setCurrentQuestion(0)
        setSelectedAnswer(null)
        setScore(0)
        setShowResult(false)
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

    return (
        <div className="quiz-page">
            <div className="quiz-header">
                <h1>📝 Spanish Quiz</h1>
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
