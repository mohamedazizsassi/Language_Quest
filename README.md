# 🌍 Language Quest - AI-Powered Language Learning Platform

![Language Quest](https://img.shields.io/badge/React-18.3.1-blue)
![Vite](https://img.shields.io/badge/Vite-5.4.2-purple)
![License](https://img.shields.io/badge/license-MIT-green)

An interactive, gamified language learning web application powered by AI/ML technologies. Practice Spanish through quizzes, translation exercises, grammar correction, conversational AI, and personalized lesson recommendations.

## ✨ Features

### 🎯 Core Learning Features

- **📝 Quiz Generator** - AI-generated multiple-choice and fill-in-the-blank questions
- **✍️ Spell & Grammar Checker** - Practice correcting grammatical errors with instant feedback
- **🌐 Translation Checker** - Translate sentences with similarity scoring and streak bonuses
- **💬 Conversational AI Chatbot** - Practice real-life scenarios with an AI partner
- **📚 Personalized Lessons** - Adaptive learning path based on your performance

### 🎮 Gamification System

- **💎 XP System** - Earn experience points for every activity
- **⭐ Level Progression** - Advance through levels as you learn
- **🔥 Streak System** - Bonus rewards for consistent practice
- **🏆 Badges & Achievements** - Unlock milestones and track progress
- **📊 Progress Analytics** - Visual charts showing your learning journey

### 🎨 User Experience

- **📱 Fully Responsive** - Works seamlessly on mobile, tablet, and desktop
- **🎨 Modern UI** - Beautiful gradient design with smooth animations
- **⚡ Fast Performance** - Built with Vite for lightning-fast development
- **🔄 Real-time Feedback** - Instant validation and scoring

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd language-quest-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 📂 Project Structure

```
language-quest-frontend/
├── src/
│   ├── pages/
│   │   ├── Dashboard.jsx              # Main dashboard with stats
│   │   ├── QuizPage.jsx               # Quiz exercises
│   │   ├── SpellCheckerPage.jsx       # Grammar correction
│   │   ├── TranslationPage.jsx        # Translation exercises
│   │   ├── LessonRecommendationPage.jsx  # Personalized lessons
│   │   ├── ChatPage.jsx               # AI conversation
│   │   └── ProgressPage.jsx           # Progress tracking
│   ├── App.jsx                        # Main app component
│   ├── App.css                        # Global styles
│   └── main.jsx                       # App entry point
├── public/                            # Static assets
├── index.html                         # HTML template
├── package.json                       # Dependencies
└── vite.config.js                     # Vite configuration
```

## 🎯 Planned AI/ML Integration

### Backend Architecture (Coming Soon)

The frontend is ready for AI/ML backend integration:

#### 1. **Quiz Generator API**
```
POST /api/ai/generate-quiz
Input: { level, language, topic, count }
Output: { questions[], answers[] }
Technology: Local LLaMA via llama.cpp
```

#### 2. **Grammar Checker API**
```
POST /api/ai/check-text
Input: { text, language }
Output: { corrections[], suggestions[] }
Technology: HuggingFace transformers (distilbert)
```

#### 3. **Chatbot API**
```
POST /api/ai/chat
Input: { message, context, scenario }
Output: { response, feedback }
Technology: Local LLaMA model
```

#### 4. **Translation Checker API**
```
POST /api/ai/check-translation
Input: { userText, referenceText }
Output: { similarity, score, feedback }
Technology: Sentence embeddings (sentence-transformers)
```

#### 5. **Lesson Recommendation API**
```
POST /api/ai/recommend
Input: { userId, performanceHistory }
Output: { recommendedLessons[], nextLevel }
Technology: Collaborative filtering / Decision tree
```

## 🛠️ Tech Stack

### Frontend
- **React 18.3.1** - UI framework
- **React Router 6** - Client-side routing
- **Vite 5.4.2** - Build tool and dev server
- **CSS3** - Responsive styling with flexbox & grid

### Planned Backend
- **Node.js / Express** - REST API server
- **LLaMA** - Local language model for generation
- **llama.cpp** - Efficient LLaMA inference
- **HuggingFace Transformers** - Grammar checking
- **sentence-transformers** - Translation similarity
- **IndexedDB / LocalStorage** - Client-side data persistence

## 🎮 How to Use

### 1. Dashboard
- View your stats: Level, XP, and Streak
- Quick access to all learning activities

### 2. Quiz
- Answer fill-in-the-blank questions
- Earn 100 XP per correct answer
- Track your score in real-time

### 3. Spell Checker
- Correct grammatical errors in sentences
- Get hints and see which errors to fix
- Earn XP for perfect corrections

### 4. Translation
- Translate English sentences to Spanish
- Multiple correct answers accepted
- Build streaks for bonus XP

### 5. Lessons
- Choose your level: Beginner, Intermediate, Advanced
- Filter by category: Vocabulary, Grammar, Conversation
- Follow AI recommendations for optimal learning

### 6. Chat
- Practice conversational Spanish
- Real-world scenarios and roleplay
- (AI integration coming soon)

### 7. Progress
- View your badges and achievements
- Weekly XP chart
- Track completion statistics

## 🎨 Design Highlights

- **Color Scheme**: Purple-blue gradient (#667eea to #764ba2)
- **Typography**: System fonts for optimal performance
- **Animations**: Smooth transitions and hover effects
- **Accessibility**: High contrast, readable fonts, keyboard navigation

## 📱 Responsive Breakpoints

- **Mobile**: < 480px
- **Tablet**: 481px - 768px
- **Desktop**: > 768px
- **Large Desktop**: > 1200px

## 🔮 Future Enhancements

- [ ] Backend API integration with local LLaMA
- [ ] Voice recognition for pronunciation practice
- [ ] Spaced repetition algorithm for vocabulary
- [ ] Multi-language support (French, German, Italian)
- [ ] Social features (leaderboards, challenges)
- [ ] Offline mode with PWA
- [ ] Mobile apps (React Native)
- [ ] Advanced analytics and insights

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- Mohamed Aziz Sassi - Initial work

## 🙏 Acknowledgments

- React team for the amazing framework
- Vite for the blazing-fast build tool
- HuggingFace for AI/ML models
- The open-source community


**Built with ❤️ and AI by the Language Quest Team**
