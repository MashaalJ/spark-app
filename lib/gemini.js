const BASE_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function callGemini(prompt) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error(
      'GROQ_API_KEY is not set in .env.local (required for server routes)'
    );
  }

  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.9,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    console.error('Groq API error:', response.status, err);
    throw new Error(`Groq error ${response.status}: ${err?.error?.message}`);
  }

  const data = await response.json();
  const text = data.choices[0].message.content;
  return text;
}

function safeParseJsonArray(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/gi, '')
    .replace(/^```\s*/gi, '')
    .replace(/\s*```$/gi, '');

  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start === -1 || end === -1) {
    console.error('No JSON array in Gemini response. Raw text:', rawText);
    return [];
  }

  const jsonSlice = cleaned.slice(start, end + 1);

  try {
    const parsed = JSON.parse(jsonSlice);
    if (!Array.isArray(parsed)) {
      console.error('Gemini response was not an array. Raw text:', rawText);
      return [];
    }
    return parsed;
  } catch {
    console.error('JSON.parse failed. Raw Gemini response:', rawText);
    return [];
  }
}

async function parseWithRepair(rawText) {
  const firstPass = safeParseJsonArray(rawText);
  if (firstPass.length > 0) {
    return firstPass;
  }

  const repairPrompt = `Convert the following text into strict valid JSON only.
Return ONLY a JSON array with this schema:
[{"hook": string, "topic": string, "card_insight": string, "depth_prompt": string, "source_url": string, "happened": string}]

Text to convert:
${rawText}`;

  const repairedText = await callGemini(repairPrompt);
  return safeParseJsonArray(repairedText);
}

export async function generateSparks(interests, mode = 'timeless') {
  const interestsList = Array.isArray(interests) ? interests.join(', ') : interests;
  const today = new Date().toISOString().slice(0, 10);
  const modeGuidance =
    mode === 'current'
      ? 'Build 10 recent + 5 timeless items.'
      : mode === 'balanced'
        ? 'Build 7 recent + 8 timeless items.'
        : 'Build 4 recent + 11 timeless items.';

  const prompt = `You are an expert educator building a personal knowledge deck. Today is ${today}.

The user wants to LEARN facts they can remember and repeat in conversation — not headlines, not news blurbs, not clickbait.

Selected interests: ${interestsList}
Feed mode: ${mode}

${modeGuidance}
Timeless examples: Schrodinger's cat, string theory, butterfly effect, game theory, cognitive biases.

Cover domains aligned with their interests: science, medicine, philosophy, history, psychology, technology, culture, and more.

Generate exactly 15 items.

CRITICAL — field "hook" is NOT a title. It is the main educational fact on the card.
Write "hook" as 1-3 complete sentences (40-90 words) that teach something concrete: what it is, how it works, or why it is true. The reader should be able to read the card once and explain it to someone else.

BAD hook (headline): "String theory might unify physics."
GOOD hook (relayable fact): "String theory proposes that fundamental particles are one-dimensional vibrating strings, not points. Different vibration patterns correspond to different particles, and the theory is one attempt to reconcile quantum mechanics with general relativity—though it remains unproven."

Requirements:
- Be accurate, specific, and informative.
- No "did you know", no question hooks, no vague hype.
- Prioritize timeless understanding over news unless mode is "current".
- For timeless items, use happened: "timeless".
- card_insight: one sentence on why this fact matters or what misconception it clears up (optional context, not a duplicate of hook).

Return ONLY a valid JSON array, no markdown, no backticks:
[{"hook": string, "topic": string, "card_insight": string, "depth_prompt": string, "source_url": string, "happened": string}]

- topic: short category tag (e.g. "Quantum Physics", "Cognitive Science")
- depth_prompt: what to expand if user wants more detail
- source_url: Wikipedia or reputable reference URL when possible, else empty string
- happened: "timeless" | "today" | "yesterday" | "this week" | "recent"`;

  try {
    const text = await callGemini(prompt);
    const sparks = await parseWithRepair(text);

    if (sparks.length === 0) {
      console.error('generateSparks: parsed empty array. Raw response:', text);
    }

    return sparks;
  } catch (error) {
    console.error('generateSparks failed:', error);
    throw error;
  }
}

export async function expandSpark(hook, topic, depthPrompt) {
  const context = depthPrompt
    ? `Context for research: ${depthPrompt}`
    : '';

  const prompt = `You are teaching a curious learner who already read this fact on a card:

"${hook}"
Category: ${topic}
${context}

Write exactly 3 paragraphs with no headers.
1) Expand the fact with more detail — mechanism, history, names, or evidence.
2) Why it matters and what common assumptions it challenges.
3) One concrete rabbit hole: a book, person, experiment, or concept to explore next.

Tone: clear and engaging teacher, not a news reporter. Return plain text only.`;

  return callGemini(prompt);
}
