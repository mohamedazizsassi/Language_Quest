# Language Quest - AI-Powered Language Learning Platform

![React](https://img.shields.io/badge/React-19.2.0-blue)
![Vite](https://img.shields.io/badge/Vite-7.2.4-purple)
![Backend](https://img.shields.io/badge/Express-%2B%20Ollama-black)
![License](https://img.shields.io/badge/license-MIT-green)

Language Quest is a gamified language-learning web app with an AI-powered backend (via Ollama). Practice through quizzes, translation exercises, grammar correction, conversational chat, and lesson recommendations.

## Features

- Quiz generator (AI)
- Spell & grammar correction exercises (AI)
- Translation exercises + translation checking (AI)
- Conversational chat (AI)
- Lesson recommendations (AI)

## Project layout

This repo contains two apps:

```
language-quest-backend/   # Express API (talks to Ollama)
language-quest-frontend/  # React + Vite UI
```

## Prerequisites

- Node.js 18+ (recommended)
- npm
- Ollama installed and running locally

## Quickstart (dev)

### 1) Start Ollama and pull a model

Make sure Ollama is running (default: http://localhost:11434) and pull the model used by the backend (default: llama3.2):

```bash
ollama pull llama3.2
```

### 2) Run the backend

```bash
cd language-quest-backend
npm install
copy .env.example .env
npm run dev
```

Backend defaults to: http://localhost:3001

### 3) Run the frontend

```bash
cd language-quest-frontend
npm install
copy .env.example .env
npm run dev
```

Frontend defaults to: http://localhost:5173

In dev, Vite proxies `/api/*` to the backend (default target: http://localhost:3001).

## Configuration

### Backend env vars

See `language-quest-backend/.env.example`:

- `PORT` (default `3001`)
- `OLLAMA_HOST` (default `http://localhost:11434`)
- `OLLAMA_MODEL` (default `llama3.2`)
- `CORS_ORIGIN` (optional, comma-separated)

### Frontend env vars

See `language-quest-frontend/.env.example`:

- `VITE_API_BASE_URL` (default `/api`)
- `VITE_API_PROXY_TARGET` (used by Vite dev proxy; default `http://localhost:3001`)

## Backend API

The frontend calls these endpoints (all `POST`):

- `/api/chat`
- `/api/generate-quiz`
- `/api/translate`
- `/api/spell-check`
- `/api/recommend-lessons`
- `/api/generate-onboarding-test`
- `/api/generate-translation-exercises`
- `/api/check-translation`
- `/api/generate-correction-exercises`

## Tech stack

- Frontend: React, React Router, Vite
- Backend: Node.js, Express, Ollama (`ollama` npm package)

## 🔮 Future Enhancements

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
- The open-source community


**Built with ❤️ and AI by the Language Quest Team**
