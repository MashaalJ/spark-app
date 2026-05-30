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
      ? 'Include up to 5 items about recent developments, but frame each as a teachable insight — never as a news headline. The other 10+ must be timeless intellectual concepts.'
      : mode === 'balanced'
        ? 'Build mostly timeless intellectual concepts (10+), with up to 5 items that connect ideas to recent context — still as facts, never as news.'
        : 'All 15 items must be timeless intellectual concepts. Zero news. Zero current events.';

  const prompt = `You are building an intellectual learning deck — like flashcards for a curious, ambitious person who wants to become deeply knowledgeable and interesting in conversation.

Today is ${today}. The user's selected interests: ${interestsList}
Feed mode: ${mode}

${modeGuidance}

Draw from domains like: power dynamics, psychology of influence, geopolitics, behavioral finance, negotiation, memory, charisma, rhetoric, systems thinking, game theory, propaganda, elite networks, philosophy of power, neuroscience of reward, decision-making under uncertainty, evolutionary status, cult psychology, financial crises, empire collapses, surveillance capitalism, neuroeconomics, and human curiosity (why we fear rejection, how memory works, what makes people charismatic).

STRICTLY FORBIDDEN:
- Newspaper tone, breaking news, startup news, tech product launches
- Words like "breaking", "just announced", "latest report", "this week"
- Headline-style hooks, clickbait, "did you know", rhetorical questions
- Vague hype without substance

Generate exactly 15 items.

CRITICAL — "hook" is NOT a title. It is the main teachable fact on the card.
Write "hook" as 1-3 complete sentences (40-90 words) explaining something concrete: a mechanism, a finding, a historical pattern, or an intellectual idea. After reading once, the user should be able to explain it at dinner.

BAD: "Power corrupts — here's why elites stay in control."
GOOD: "Robert Michels' Iron Law of Oligarchy argues that all organizations — even democratic ones — eventually concentrate power in a small elite, because full-time administrators gain information and coordination advantages over part-time members."

BAD: "Charisma is more important than you think."
GOOD: "Research on charismatic leadership shows that followers rate leaders as charismatic not primarily for competence, but for emotional expressiveness and the ability to make others feel understood — which is why charisma can outpace actual performance in elections and promotions."

Requirements:
- Be accurate, specific, intellectually engaging.
- Name thinkers, studies, frameworks, or historical examples when relevant.
- card_insight: one sentence on why this matters or what misconception it clears up.
- For timeless items, happened must be "timeless".

Return ONLY a valid JSON array, no markdown, no backticks:
[{"hook": string, "topic": string, "card_insight": string, "depth_prompt": string, "source_url": string, "happened": string}]

- topic: short category tag (e.g. "Political Sociology", "Behavioral Economics")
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

  const prompt = `You are a brilliant professor expanding on an idea for an intellectually curious learner who already read this on a card:

"${hook}"
Category: ${topic}
${context}

Write exactly 3 paragraphs with no headers.
1) Go deeper — mechanism, history, key thinkers, evidence, or real-world examples.
2) Why this idea matters for understanding power, human behavior, or the world — and what assumptions it challenges.
3) One concrete rabbit hole: a book, person, experiment, case study, or concept to explore next.

Tone: engaging intellectual teacher — like explaining over coffee, not Wikipedia or a news article. Return plain text only.`;

  return callGemini(prompt);
}
