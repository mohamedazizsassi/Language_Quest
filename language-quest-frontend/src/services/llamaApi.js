const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function requestJson(path, body) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body ?? {})
    });
    if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(text || `Request failed: ${response.status}`);
    }
    return response.json();
}

function tryParseJson(value) {
    if (value == null) return null;
    if (typeof value === 'object') return value;
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const unfenced = fence ? fence[1].trim() : trimmed;

    const firstObj = unfenced.indexOf('{');
    const lastObj = unfenced.lastIndexOf('}');
    const firstArr = unfenced.indexOf('[');
    const lastArr = unfenced.lastIndexOf(']');

    const objSpanOk = firstObj !== -1 && lastObj !== -1 && lastObj > firstObj;
    const arrSpanOk = firstArr !== -1 && lastArr !== -1 && lastArr > firstArr;

    let candidate = unfenced;
    if (arrSpanOk && (!objSpanOk || firstArr < firstObj)) {
        candidate = unfenced.slice(firstArr, lastArr + 1);
    } else if (objSpanOk) {
        candidate = unfenced.slice(firstObj, lastObj + 1);
    }
    try {
        return JSON.parse(candidate);
    } catch {
        return null;
    }
}

export const llamaApi = {
    chat: async (message, context = []) => {
        return requestJson('/chat', { message, context });
    },

    generateQuiz: async (language, level, topic) => {
        const data = await requestJson('/generate-quiz', { language, level, topic });
        if (Array.isArray(data.questions)) return data;
        const parsed = tryParseJson(data.questions);
        return { ...data, questions: Array.isArray(parsed) ? parsed : data.questions };
    },

    translate: async (text, from, to) => {
        return requestJson('/translate', { text, from, to });
    },

    spellCheck: async (text, language) => {
        const data = await requestJson('/spell-check', { text, language });
        if (Array.isArray(data.corrections)) return data;
        const parsed = tryParseJson(data.corrections);
        return { ...data, corrections: Array.isArray(parsed) ? parsed : data.corrections };
    },

    recommendLessons: async (language, level, interests) => {
        const data = await requestJson('/recommend-lessons', { language, level, interests });
        if (Array.isArray(data.lessons)) return data;
        const parsed = tryParseJson(data.lessons);
        return { ...data, lessons: Array.isArray(parsed) ? parsed : data.lessons };
    },

    generateTranslationExercises: async (from, to, level) => {
        const data = await requestJson('/generate-translation-exercises', { from, to, level });
        if (Array.isArray(data.exercises)) return data;
        const parsed = tryParseJson(data.exercises);
        return { ...data, exercises: Array.isArray(parsed) ? parsed : data.exercises };
    },

    checkTranslation: async ({ source, from, to, userTranslation, expected, alternatives }) => {
        return requestJson('/check-translation', { source, from, to, userTranslation, expected, alternatives });
    },

    generateCorrectionExercises: async (language, level) => {
        const data = await requestJson('/generate-correction-exercises', { language, level });
        if (Array.isArray(data.sentences)) return data;
        const parsed = tryParseJson(data.sentences);
        return { ...data, sentences: Array.isArray(parsed) ? parsed : data.sentences };
    },

    generateOnboardingTest: async (targetLanguage, nativeLanguage, level) => {
        const data = await requestJson('/generate-onboarding-test', { targetLanguage, nativeLanguage, level });
        if (Array.isArray(data.questions)) return data;
        const parsed = tryParseJson(data.questions);
        return { ...data, questions: Array.isArray(parsed) ? parsed : data.questions };
    }
};
