import { useState } from 'react';
import { llamaApi } from '../services/llamaApi';
import './OnboardingPage.css';

const OnboardingPage = ({ onComplete }) => {
    const [step, setStep] = useState('language'); // 'language', 'test', 'result'
    const [targetLanguage, setTargetLanguage] = useState('');
    const [level, setLevel] = useState('');
    const [nativeLanguage, setNativeLanguage] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [score, setScore] = useState(0);
    const [questions, setQuestions] = useState([]);
    const [isLoadingTest, setIsLoadingTest] = useState(false);
    const [testError, setTestError] = useState(null);

    const languages = [
        'English', 'French', 'Spanish', 'German', 'Italian',
        'Portuguese', 'Chinese', 'Japanese', 'Arabic', 'Russian'
    ];

    const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

    const loadTest = async () => {
        setIsLoadingTest(true);
        setTestError(null);
        try {
            const result = await llamaApi.generateOnboardingTest(targetLanguage, nativeLanguage, level);
            const list = Array.isArray(result?.questions) ? result.questions : [];
            if (list.length === 0) {
                throw new Error('Failed to generate test questions');
            }

            // Normalize to the existing scoring logic
            const normalized = list.map((q, idx) => ({
                id: q.id || idx + 1,
                question: q.question,
                options: q.options,
                correct: typeof q.correctIndex === 'number' ? q.correctIndex : q.correct
            }));
            setQuestions(normalized);
        } catch (err) {
            setQuestions([]);
            setTestError(err?.message || 'Could not load test');
        } finally {
            setIsLoadingTest(false);
        }
    };

    const handleLanguageSubmit = (e) => {
        e.preventDefault();
        if (targetLanguage && level && nativeLanguage) {
            setCurrentQuestion(0);
            setAnswers([]);
            setScore(0);
            setStep('test');
            loadTest();
        }
    };

    const handleAnswerSelect = (answerIndex) => {
        if (!questions[currentQuestion]) return;
        const newAnswers = [...answers, answerIndex];
        setAnswers(newAnswers);

        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            // Calculate score (each question worth 10 points)
            let correctCount = 0;
            questions.forEach((q, index) => {
                if (newAnswers[index] === q.correct) {
                    correctCount++;
                }
            });
            const finalScore = correctCount * 10;
            setScore(finalScore);
            setStep('result');
        }
    };

    const handleRetry = () => {
        setCurrentQuestion(0);
        setAnswers([]);
        setScore(0);
        setStep('test');
        loadTest();
    };

    const handleProceed = () => {
        const userProfile = {
            targetLanguage,
            level,
            nativeLanguage,
            testPassed: true,
            testScore: score,
            testSkipped: false
        };
        localStorage.setItem('userProfile', JSON.stringify(userProfile));
        onComplete(userProfile);
    };

    const handleSkipTest = () => {
        const userProfile = {
            targetLanguage,
            level,
            nativeLanguage,
            testPassed: true,
            testScore: null,
            testSkipped: true
        };
        localStorage.setItem('userProfile', JSON.stringify(userProfile));
        onComplete(userProfile);
    };

    // Language Selection Step
    if (step === 'language') {
        return (
            <div className="onboarding-container">
                <div className="onboarding-card">
                    <h1>🌍 Welcome to Language Quest</h1>
                    <p className="subtitle">Let's set up your learning profile</p>

                    <form onSubmit={handleLanguageSubmit} className="onboarding-form">
                        <div className="form-group">
                            <label>Which language do you want to practice?</label>
                            <select
                                value={targetLanguage}
                                onChange={(e) => setTargetLanguage(e.target.value)}
                                required
                                className="select-input"
                            >
                                <option value="">Select a language</option>
                                {languages.map(lang => (
                                    <option key={lang} value={lang}>{lang}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>What is your current level?</label>
                            <div className="level-buttons">
                                {levels.map(lvl => (
                                    <button
                                        key={lvl}
                                        type="button"
                                        className={`level-btn ${level === lvl ? 'selected' : ''}`}
                                        onClick={() => setLevel(lvl)}
                                    >
                                        {lvl}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>What is your native language?</label>
                            <select
                                value={nativeLanguage}
                                onChange={(e) => setNativeLanguage(e.target.value)}
                                required
                                className="select-input"
                            >
                                <option value="">Select your native language</option>
                                {languages.map(lang => (
                                    <option key={lang} value={lang}>{lang}</option>
                                ))}
                            </select>
                        </div>

                        <button type="submit" className="submit-btn">
                            Continue to Test →
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // Test Step
    if (step === 'test') {
        if (isLoadingTest) {
            return (
                <div className="onboarding-container">
                    <div className="onboarding-card test-card">
                        <h2>📝 Proficiency Test</h2>
                        <p className="test-info">Generating your test...</p>

                        <button className="submit-btn retry" onClick={handleSkipTest}>
                            Skip Test
                        </button>
                    </div>
                </div>
            );
        }

        if (testError || questions.length === 0) {
            return (
                <div className="onboarding-container">
                    <div className="onboarding-card test-card">
                        <h2>📝 Proficiency Test</h2>
                        <p className="test-info">{testError || 'No questions available.'}</p>
                        <button className="submit-btn" onClick={handleRetry}>
                            Retry Test
                        </button>

                        <button className="submit-btn retry" onClick={handleSkipTest}>
                            Skip Test
                        </button>
                    </div>
                </div>
            );
        }

        const progress = ((currentQuestion + 1) / questions.length) * 100;

        return (
            <div className="onboarding-container">
                <div className="onboarding-card test-card">
                    <h2>📝 Proficiency Test</h2>
                    <p className="test-info">You need to score at least 80/100 to proceed</p>

                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>

                    <div className="question-counter">
                        Question {currentQuestion + 1} of {questions.length}
                    </div>

                    <div className="question-content">
                        <h3>{questions[currentQuestion].question}</h3>
                        <div className="options">
                            {questions[currentQuestion].options.map((option, index) => (
                                <button
                                    key={index}
                                    className="option-btn"
                                    onClick={() => handleAnswerSelect(index)}
                                >
                                    <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                                    <span className="option-text">{option}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <button className="submit-btn retry" onClick={handleSkipTest}>
                        Skip Test
                    </button>
                </div>
            </div>
        );
    }

    // Result Step
    if (step === 'result') {
        const passed = score >= 80;

        return (
            <div className="onboarding-container">
                <div className="onboarding-card result-card">
                    <h2>📊 Test Results</h2>

                    <div className={`score-display ${passed ? 'passed' : 'failed'}`}>
                        <div className="score-circle">
                            <span className="score-number">{score}</span>
                            <span className="score-label">/ 100</span>
                        </div>
                    </div>

                    {passed ? (
                        <>
                            <h3 className="result-message success">🎉 Congratulations!</h3>
                            <p className="result-text">
                                You passed the test! You're ready to start your {targetLanguage} learning journey.
                            </p>
                            <button className="submit-btn" onClick={handleProceed}>
                                Start Learning →
                            </button>
                        </>
                    ) : (
                        <>
                            <h3 className="result-message failure">Keep Trying!</h3>
                            <p className="result-text">
                                You scored {score}/100. You need at least 80/100 to proceed. Don't worry, practice makes perfect!
                            </p>
                            <button className="submit-btn retry" onClick={handleRetry}>
                                ↻ Retry Test
                            </button>

                            <button className="submit-btn retry" onClick={handleSkipTest}>
                                Skip Test
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return null;
};

export default OnboardingPage;
