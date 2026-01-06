require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { Ollama } = require('ollama');

const app = express();

function coalesceNonEmptyString(value, fallback) {
    if (typeof value !== 'string') return fallback;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
}

function coalesceNonEmptyText(value, fallback) {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed.length > 0 ? trimmed : fallback;
    }
    if (value == null) return fallback;
    const str = String(value);
    const trimmed = str.trim();
    return trimmed.length > 0 ? trimmed : fallback;
}

function coalesceFiniteNumber(value, fallback) {
    const n = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
    return Number.isFinite(n) ? n : fallback;
}

const port = coalesceFiniteNumber(process.env.PORT, 3001);

const corsOriginEnv = process.env.CORS_ORIGIN;
const corsOrigins = corsOriginEnv
    ? corsOriginEnv.split(',').map((v) => v.trim()).filter(Boolean)
    : null;

app.use(cors(corsOrigins ? { origin: corsOrigins } : undefined));
app.use(express.json());

const ollama = new Ollama({ host: coalesceNonEmptyString(process.env.OLLAMA_HOST, 'http://localhost:11434') });

function normalizeMessages(messages) {
    if (!Array.isArray(messages)) return [];
    const normalized = [];
    for (const msg of messages) {
        if (!msg) continue;
        if (typeof msg !== 'object') continue;
        const role = msg.role;
        const content = msg.content;
        if (!['system', 'user', 'assistant'].includes(role)) continue;
        if (typeof content !== 'string') continue;
        if (content.trim() === '') continue;
        normalized.push({ role, content });
        if (normalized.length >= 20) break;
    }
    return normalized;
}

function extractJsonCandidate(text) {
    if (typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (!trimmed) return null;

    // Strip ```json ... ``` or ``` ... ``` fences if present
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const unfenced = fenced ? fenced[1].trim() : trimmed;

    const firstObj = unfenced.indexOf('{');
    const lastObj = unfenced.lastIndexOf('}');
    const firstArr = unfenced.indexOf('[');
    const lastArr = unfenced.lastIndexOf(']');

    // Prefer arrays/objects when present
    const objSpanOk = firstObj !== -1 && lastObj !== -1 && lastObj > firstObj;
    const arrSpanOk = firstArr !== -1 && lastArr !== -1 && lastArr > firstArr;

    if (arrSpanOk) {
        if (!objSpanOk) return unfenced.slice(firstArr, lastArr + 1);
        if (firstArr < firstObj) return unfenced.slice(firstArr, lastArr + 1);
    }
    if (objSpanOk) {
        return unfenced.slice(firstObj, lastObj + 1);
    }
    return null;
}

function parseJsonLoose(text) {
    const candidate = extractJsonCandidate(text);
    if (!candidate) return { ok: false, value: null };
    try {
        return { ok: true, value: JSON.parse(candidate) };
    } catch {
        return { ok: false, value: null };
    }
}

function countTranslationLikeQuestions(questions) {
    if (!Array.isArray(questions)) return 0;
    let count = 0;
    for (const q of questions) {
        const qText = q?.question;
        const text = (typeof qText === 'string' ? qText : '').toLowerCase();

        const looksTranslation = text.includes('translate')
            ? true
            : text.includes('translation')
                ? true
                : text.includes('what is the translation')
                    ? true
                    : text.includes('how do you say');

        if (looksTranslation) {
            count++;
        }
    }
    return count;
}

function normalizeOnboardingQuestions(input) {
    const questions = (Array.isArray(input) ? input : [])
        .slice(0, 10)
        .map((q, idx) => {
            const optionsRaw = Array.isArray(q?.options) ? q.options.slice(0, 4) : [];
            const options = optionsRaw.map((o) => String(o ?? '').trim());
            const correctIndex = Number.isInteger(q?.correctIndex) ? q.correctIndex : Number(q?.correctIndex);

            return {
                id: typeof q?.id === 'string' && q.id.trim() ? q.id : `q${idx + 1}`,
                question: typeof q?.question === 'string' ? q.question.trim() : '',
                options: options.length === 4 ? options : (options.concat(['', '', '', '']).slice(0, 4)),
                correctIndex: Number.isFinite(correctIndex) ? Math.max(0, Math.min(3, Math.trunc(correctIndex))) : 0
            };
        });

    return questions;
}

function validateOnboardingQuestions(questions) {
    const issues = [];
    if (!Array.isArray(questions)) {
        issues.push('must_have_exactly_10_questions');
        return issues;
    }
    if (questions.length !== 10) {
        issues.push('must_have_exactly_10_questions');
        return issues;
    }

    for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.question) issues.push(`q${i + 1}_empty_or_short_question`);
        else if (q.question.length < 6) issues.push(`q${i + 1}_empty_or_short_question`);

        if (!Array.isArray(q.options)) issues.push(`q${i + 1}_must_have_4_options`);
        else if (q.options.length !== 4) issues.push(`q${i + 1}_must_have_4_options`);

        const optionsArray = Array.isArray(q.options) ? q.options : [];
        const trimmed = optionsArray.map((o) => String(o ?? '').trim());
        if (trimmed.some((o) => o.length === 0)) issues.push(`q${i + 1}_empty_option`);
        const unique = new Set(trimmed.map((o) => o.toLowerCase()));
        if (unique.size !== 4) issues.push(`q${i + 1}_duplicate_options`);
        const invalidCorrectIndex = !Number.isInteger(q.correctIndex)
            ? true
            : (q.correctIndex < 0
                ? true
                : q.correctIndex > 3);
        if (invalidCorrectIndex) issues.push(`q${i + 1}_invalid_correctIndex`);
    }

    return issues;
}

async function ollamaChatText(messages, extra = {}) {
    const response = await ollama.chat({
        model: coalesceNonEmptyString(process.env.OLLAMA_MODEL, 'llama3.2'),
        messages,
        stream: false,
        ...extra
    });
    return response?.message?.content ?? '';
}

async function ollamaChatJson(systemPrompt, userPrompt) {
    const baseMessages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
    ];

    // First attempt: ask Ollama for JSON format.
    const content1 = await ollamaChatText(baseMessages, { format: 'json' });
    const parsed1 = parseJsonLoose(content1);
    if (parsed1.ok) return { parsed: parsed1.value, raw: content1 };

    // Retry once with a stricter prompt.
    const retryUserPrompt = [
        userPrompt,
        '',
        'IMPORTANT:',
        '- Return ONLY valid JSON (no markdown, no code fences, no explanations).',
        '- Ensure all required fields are present and correctly typed.'
    ].join('\n');
    const content2 = await ollamaChatText(
        [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: retryUserPrompt }
        ],
        { format: 'json' }
    );
    const parsed2 = parseJsonLoose(content2);
    if (parsed2.ok) return { parsed: parsed2.value, raw: content2 };

    const fallbackRaw = (typeof content2 === 'string' && content2.length > 0) ? content2 : content1;
    return { parsed: null, raw: fallbackRaw };
}

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, context } = req.body;
        const safeContext = normalizeMessages(context);
        const userMessage = typeof message === 'string' ? message : '';
        const responseText = await ollamaChatText([
            ...safeContext,
            { role: 'user', content: userMessage }
        ]);
        res.json({ response: responseText });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Quiz generation endpoint
app.post('/api/generate-quiz', async (req, res) => {
    try {
        const { language, level, topic } = req.body;
        const systemPrompt = 'You are a JSON-only generator. Respond with ONLY valid JSON. No markdown, no code fences, no commentary.';
        const targetLang = coalesceNonEmptyText(language, 'Spanish');
        const safeLevel = coalesceNonEmptyText(level, 'beginner');
        const safeTopic = coalesceNonEmptyText(topic, 'basic vocabulary');
        const userPrompt = [
            `Generate exactly 5 multiple-choice questions for a learner of ${targetLang} at level ${safeLevel} about ${safeTopic}.`,
            `Write the question text and ALL answer options ONLY in ${targetLang}.`,
            'Do NOT mix languages inside a question/options.',
            'Avoid meta-instructions like "Choose the correct answer" unless written in the target language.',
            'Return a JSON object with this shape:',
            '{"questions": [ ... ]}',
            'The "questions" value must be an array of exactly 5 objects.',
            'Each question object must have:',
            '- id (string)',
            '- question (string)',
            '- options (array of 4 strings)',
            '- correctAnswer (string; must match one of the options)'
        ].join('\n');

        const { parsed, raw } = await ollamaChatJson(systemPrompt, userPrompt);
        let questions = [];
        if (Array.isArray(parsed)) {
            questions = parsed;
        } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.questions)) {
                questions = parsed.questions;
            } else if (typeof parsed.question === 'string' && Array.isArray(parsed.options)) {
                questions = [parsed];
            }
        }

        res.json({ questions, raw });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Translation endpoint
app.post('/api/translate', async (req, res) => {
    try {
        const { text, from, to } = req.body;
        const prompt = `Translate the following text from ${from} to ${to}: "${text}". Provide only the translation without explanations.`;

        const translation = await ollamaChatText([{ role: 'user', content: prompt }]);
        res.json({ translation });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Spell check endpoint
app.post('/api/spell-check', async (req, res) => {
    try {
        const { text, language } = req.body;
        const systemPrompt = 'You are a JSON-only generator. Respond with ONLY valid JSON. No markdown, no code fences, no commentary.';
        const userPrompt = [
            `Check the following ${coalesceNonEmptyText(language, 'English')} text for spelling and grammar errors:`,
            coalesceNonEmptyText(text, ''),
            'Return a JSON array of corrections. Each correction must have:',
            '- original (string)',
            '- corrected (string)',
            '- explanation (string)'
        ].join('\n');

        const { parsed, raw } = await ollamaChatJson(systemPrompt, userPrompt);

        let corrections = [];
        if (Array.isArray(parsed)) {
            corrections = parsed;
        } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.corrections)) corrections = parsed.corrections;
            else if (Array.isArray(parsed.items)) corrections = parsed.items;
        }

        res.json({ corrections, raw });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Lesson recommendations endpoint
app.post('/api/recommend-lessons', async (req, res) => {
    try {
        const { language, level, interests } = req.body;
        const systemPrompt = 'You are a JSON-only generator. Respond with ONLY valid JSON. No markdown, no code fences, no commentary.';
        const safeLanguage = coalesceNonEmptyText(language, 'Spanish');
        const safeLevel = coalesceNonEmptyText(level, 'beginner');
        const safeInterests = coalesceNonEmptyText(interests, 'general practice');
        const userPrompt = [
            `Recommend 9 learning lessons for ${safeLanguage} at ${safeLevel} level focusing on ${safeInterests}.`,
            'Return a JSON array of lesson objects. Each lesson must have:',
            '- id (string)',
            '- title (string)',
            '- category (one of: "vocabulary", "grammar", "conversation")',
            '- xpReward (number)',
            '- difficulty ("beginner"|"intermediate"|"advanced")',
            '- description (string)',
            '- isRecommended (boolean)'
        ].join('\n');

        const { parsed, raw } = await ollamaChatJson(systemPrompt, userPrompt);

        let lessons = [];
        if (Array.isArray(parsed)) {
            lessons = parsed;
        } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.lessons)) lessons = parsed.lessons;
            else if (Array.isArray(parsed.items)) lessons = parsed.items;
        }

        res.json({ lessons, raw });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Onboarding proficiency test generation
app.post('/api/generate-onboarding-test', async (req, res) => {
    try {
        const { targetLanguage, nativeLanguage, level } = req.body;
        const systemPrompt = 'You are a JSON-only generator. Respond with ONLY valid JSON. No markdown, no code fences, no commentary.';
        const lang = coalesceNonEmptyText(targetLanguage, 'Spanish');
        const native = coalesceNonEmptyText(nativeLanguage, 'English');
        const lvl = coalesceNonEmptyText(level, 'A1');

        const userPromptBase = [
            `Create a balanced 10-question multiple-choice placement test for a learner of ${lang} at CEFR level ${lvl}.`,
            `The learner's native language is ${native}.`,
            'All questions and all answer options must be written ONLY in the TARGET language.',
            'Do NOT mix languages in the same question/options. Avoid foreign words (including obvious words from other languages).',
            'Each question must match the option type (no mismatched options like time-words for a grammar question).',
            'Make the test varied (NOT all translation). Use a mix of:',
            '- grammar (verb conjugation, agreement, articles, pronouns, prepositions)',
            '- vocabulary in context (choose the best word)',
            '- reading comprehension (very short sentence/mini-dialog + question)',
            '- usage/idiomatic choice appropriate to level',
            'Hard constraints:',
            '- At most 2 questions may be translation/meaning questions.',
            '- Each question must have exactly 4 options.',
            '- Exactly one option must be correct.',
            '- Avoid trick questions; match CEFR level.',
            'Return a JSON object with this shape:',
            '{"questions": [ ... ]}',
            'The "questions" value must be an array of exactly 10 objects.',
            'Each question object must have:',
            '- id (string)',
            '- question (string)',
            '- options (array of 4 strings)',
            '- correctIndex (integer 0-3)'
        ].join('\n');

        // Try up to 2 times if the model violates the "too much translation" constraint.
        let parsed = null;
        let raw = '';
        for (let attempt = 0; attempt < 2; attempt++) {
            const extra = attempt === 0
                ? ''
                : '\n\nIMPORTANT: Reduce translation/meaning questions. Prefer grammar/vocab/reading/usage.';
            const result = await ollamaChatJson(systemPrompt, userPromptBase + extra);
            parsed = result.parsed;
            raw = result.raw;

            let maybeQuestions = [];
            if (Array.isArray(parsed)) {
                maybeQuestions = parsed;
            } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.questions)) {
                maybeQuestions = parsed.questions;
            }

            const translationCount = countTranslationLikeQuestions(maybeQuestions);
            if (translationCount <= 2 && maybeQuestions.length >= 8) {
                break;
            }
        }

        let questions = [];
        if (Array.isArray(parsed)) questions = parsed;
        else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.questions)) questions = parsed.questions;

        // Normalize + validate. If it looks low-quality, run a "fix pass".
        let normalized = normalizeOnboardingQuestions(questions);
        const issues = validateOnboardingQuestions(normalized);
        const translationCount = countTranslationLikeQuestions(normalized);

        const needsFix = issues.length > 0 ? true : translationCount > 2;
        if (needsFix) {
            const fixerSystem = 'You are a JSON-only fixer. You will rewrite the provided placement test to satisfy the constraints. Respond with ONLY valid JSON.';
            const fixerPrompt = [
                `Rewrite the following placement test so it is high-quality for ${lang} CEFR ${lvl}.`,
                `Native language: ${native}.`,
                'Constraints:',
                '- EXACTLY 10 questions',
                '- Each question has exactly 4 non-empty, distinct options',
                '- correctIndex is an integer 0-3',
                '- Do NOT mix languages; EVERYTHING must be in the TARGET language',
                '- Keep it varied: grammar/vocab/reading/usage; max 2 translation/meaning questions',
                '- Ensure each question matches its option type',
                'Return JSON object: {"questions": [...]}',
                '',
                'Input test JSON:',
                JSON.stringify({ questions: normalized })
            ].join('\n');

            const fixed = await ollamaChatJson(fixerSystem, fixerPrompt);
            const fixedParsed = fixed.parsed;
            let fixedQuestions = [];
            if (Array.isArray(fixedParsed)) fixedQuestions = fixedParsed;
            else if (fixedParsed && typeof fixedParsed === 'object' && Array.isArray(fixedParsed.questions)) fixedQuestions = fixedParsed.questions;

            normalized = normalizeOnboardingQuestions(fixedQuestions);
            if (typeof fixed.raw === 'string' && fixed.raw.length > 0) raw = fixed.raw;
        }

        // Final filter: keep only fully usable items; if still short, return what we have plus raw.
        normalized = normalized.filter((q) => q.question && q.options.every((o) => o && o.trim().length > 0));
        res.json({ questions: normalized, raw });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Translation exercise generation
app.post('/api/generate-translation-exercises', async (req, res) => {
    try {
        const { from, to, level } = req.body;
        const systemPrompt = 'You are a JSON-only generator. Respond with ONLY valid JSON. No markdown, no code fences, no commentary.';
        const safeFrom = coalesceNonEmptyText(from, 'English');
        const safeTo = coalesceNonEmptyText(to, 'Spanish');
        const safeLevel = coalesceNonEmptyText(level, 'beginner');
        const userPrompt = [
            `Generate exactly 3 translation exercises from ${safeFrom} to ${safeTo} at ${safeLevel} level.`,
            'Return a JSON object with this exact shape:',
            '{"exercises": [ ... ]}',
            'The "exercises" value must be an array of exactly 3 items.',
            'Each item must have:',
            '- id (string)',
            `- source (string in ${safeFrom})`,
            `- target (string in ${safeTo})`,
            '- alternatives (array of strings; can be empty)',
            '- difficulty ("beginner"|"intermediate"|"advanced")'
        ].join('\n');
        const { parsed, raw } = await ollamaChatJson(systemPrompt, userPrompt);

        let exercises = [];
        if (Array.isArray(parsed)) {
            exercises = parsed;
        } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.exercises)) exercises = parsed.exercises;
            else if (Array.isArray(parsed.items)) exercises = parsed.items;
        }

        exercises = (Array.isArray(exercises) ? exercises : [])
            .slice(0, 10)
            .map((ex, idx) => {
                const id = (typeof ex?.id === 'string' && ex.id.trim()) ? ex.id.trim() : `ex${idx + 1}`;
                const source = (typeof ex?.source === 'string') ? ex.source.trim() : '';
                const target = (typeof ex?.target === 'string') ? ex.target.trim() : '';
                const alternatives = Array.isArray(ex?.alternatives)
                    ? ex.alternatives.map((a) => String(a ?? '').trim()).filter(Boolean).slice(0, 6)
                    : [];
                const difficultyRaw = (typeof ex?.difficulty === 'string') ? ex.difficulty.trim().toLowerCase() : 'beginner';
                const difficulty = ['beginner', 'intermediate', 'advanced'].includes(difficultyRaw) ? difficultyRaw : 'beginner';

                return { id, source, target, alternatives, difficulty };
            })
            .filter((ex) => ex.source.length > 0 && ex.target.length > 0);

        res.json({ exercises, raw });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Translation checking
app.post('/api/check-translation', async (req, res) => {
    try {
        const { source, from, to, userTranslation, expected, alternatives } = req.body;
        const systemPrompt = 'You are a strict JSON judge. Respond with ONLY valid JSON. No markdown, no code fences, no commentary.';
        const userPrompt = [
            `Source (${from}): ${coalesceNonEmptyText(source, '')}`,
            `User translation (${to}): ${coalesceNonEmptyText(userTranslation, '')}`,
            `Expected translation (${to}): ${coalesceNonEmptyText(expected, '')}`,
            `Alternatives (optional): ${Array.isArray(alternatives) ? alternatives.join(' | ') : ''}`,
            'Evaluate whether the user translation is acceptable in meaning and grammar for the given level.',
            'Return a JSON object with:',
            '- correct (boolean)',
            '- similarity (number 0-100)',
            '- message (string short feedback)',
            '- acceptedTranslation (string; best/correct translation to show)',
            '- acceptedAlternatives (array of strings; can be empty)'
        ].join('\n');
        const { parsed, raw } = await ollamaChatJson(systemPrompt, userPrompt);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            res.json(parsed);
            return;
        }
        res.json({
            correct: false,
            similarity: 0,
            message: 'Could not evaluate translation.',
            acceptedTranslation: coalesceNonEmptyText(expected, ''),
            acceptedAlternatives: Array.isArray(alternatives) ? alternatives : [],
            raw
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Spell/grammar correction exercise generation
app.post('/api/generate-correction-exercises', async (req, res) => {
    try {
        const { language, level } = req.body;
        const systemPrompt = 'You are a JSON-only generator. Respond with ONLY valid JSON. No markdown, no code fences, no commentary.';
        const safeLanguage = coalesceNonEmptyText(language, 'English');
        const safeLevel = coalesceNonEmptyText(level, 'beginner');
        const userPrompt = [
            `Generate 3 short ${safeLanguage} sentences at ${safeLevel} level that contain spelling or grammar mistakes for learners to correct.`,
            'Return a JSON array. Each item must have:',
            '- id (string)',
            '- incorrect (string)',
            '- correct (string)',
            '- errors (array of short strings like "wrong → right")',
            '- hint (string)'
        ].join('\n');
        const { parsed, raw } = await ollamaChatJson(systemPrompt, userPrompt);

        let sentences = [];
        if (Array.isArray(parsed)) {
            sentences = parsed;
        } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.sentences)) sentences = parsed.sentences;
            else if (Array.isArray(parsed.items)) sentences = parsed.items;
        }

        res.json({ sentences, raw });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Language Quest backend running on http://localhost:${port}`);
});
