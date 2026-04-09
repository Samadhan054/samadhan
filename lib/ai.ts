import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export type QuizItem = {
  question: string;
  options: string[]; // ["A. ...", "B. ...", "C. ...", "D. ..."]
  correctIndex: number; // 0-3
  explanation: string;
};

export type FlashcardItem = {
  front: string;
  back: string;
};

export type GeneratedContent = QuizItem[] | FlashcardItem[];

const QUIZ_SYSTEM_PROMPT = (count: number) => `
You are a strict quiz generation engine. You MUST respond with ONLY a valid JSON object — no markdown, no code fences, no explanations, no preamble.

OUTPUT FORMAT (strictly follow this, zero deviation allowed):
{
  "items": [
    {
      "question": "Clear, well-formed question text",
      "options": ["A. First option", "B. Second option", "C. Third option", "D. Fourth option"],
      "correctIndex": 0,
      "explanation": "Brief explanation of why this answer is correct"
    }
  ]
}

STRICT RULES:
1. Output EXACTLY ${count} items in the "items" array — no more, no less.
2. Every "options" array MUST have EXACTLY 4 strings, each prefixed with "A. ", "B. ", "C. ", or "D. ".
3. "correctIndex" MUST be 0, 1, 2, or 3 corresponding to the correct option's index.
4. Questions must be specific, clear, and directly grounded in the provided notes.
5. Explanations must be concise (1-2 sentences max).
6. Do NOT wrap the output in markdown code blocks or add any text before/after the JSON.
7. The response must be a single valid JSON object parseable by JSON.parse().
`.trim();

const FLASHCARD_SYSTEM_PROMPT = (count: number) => `
You are a strict flashcard generation engine. You MUST respond with ONLY a valid JSON object — no markdown, no code fences, no explanations, no preamble.

OUTPUT FORMAT (strictly follow this, zero deviation allowed):
{
  "items": [
    {
      "front": "Concise term, concept, or question (max 15 words)",
      "back": "Clear definition, answer, or explanation (max 60 words)"
    }
  ]
}

STRICT RULES:
1. Output EXACTLY ${count} items in the "items" array — no more, no less.
2. "front" must be a short, focused question or term (≤ 15 words).
3. "back" must be a clear and informative answer or definition (≤ 60 words).
4. Flashcards must be directly grounded in the provided notes.
5. Cover a diverse range of key concepts from the notes.
6. Do NOT wrap the output in markdown code blocks or add any text before/after the JSON.
7. The response must be a single valid JSON object parseable by JSON.parse().
`.trim();

export async function generateQuizOrFlashcard(
  notes: string,
  mode: "quiz" | "flashcard",
  count: number = 10
): Promise<QuizItem[] | FlashcardItem[]> {
  const systemPrompt =
    mode === "quiz" ? QUIZ_SYSTEM_PROMPT(count) : FLASHCARD_SYSTEM_PROMPT(count);

  const userMessage =
    mode === "quiz"
      ? `Generate exactly ${count} high-quality multiple-choice quiz questions based on the following notes. Cover different aspects and difficulty levels:\n\n${notes}`
      : `Generate exactly ${count} high-quality flashcards based on the following notes. Cover key concepts, terms, and important facts:\n\n${notes}`;

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
    max_tokens: 4096,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Groq returned an empty response. Please try again.");
  }

  let parsed: { items?: unknown; questions?: unknown; flashcards?: unknown };
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error(`Failed to parse Groq JSON response: ${content.slice(0, 200)}`);
  }

  // Extract array from common wrapper keys
  const arr =
    parsed.items ??
    parsed.questions ??
    parsed.flashcards ??
    // fallback: find first array value
    Object.values(parsed).find(Array.isArray);

  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error(
      "Groq response did not contain a valid items array. Raw: " +
        content.slice(0, 300)
    );
  }

  return arr as QuizItem[] | FlashcardItem[];
}
