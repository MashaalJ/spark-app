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
      max_tokens: 1024,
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
[{"hook": string, "topic": string, "depth_prompt": string, "source_url": string, "happened": string}]

Text to convert:
${rawText}`;

  const repairedText = await callGemini(repairPrompt);
  return safeParseJsonArray(repairedText);
}

export async function generateSparks(interests) {
  const interestsList = Array.isArray(interests) ? interests.join(', ') : interests;
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `You are a global, cross-domain intelligence curator. Today is ${today}.

The user wants a daily briefing that makes them both current and deeply interesting in conversation.

Selected interests: ${interestsList}

Build a mixed set:
- 9 items: recent developments (last 24-72 hours when possible)
- 6 items: timeless/high-leverage ideas and concepts (e.g. Schrodinger's cat, string theory, butterfly effect, game theory, cognitive biases), tailored to the selected interests.

Cover any relevant domain aligned with interests: science, medicine, public health, education, business, climate, policy, culture, sports, technology, and more.

Generate exactly 15 items. Each hook is a punchy headline under 25 words with concrete names, numbers, or specifics when available. No "did you know". No vague hype.

Return ONLY a valid JSON array, no markdown, no backticks:
[{"hook": string, "topic": string, "depth_prompt": string, "source_url": string, "happened": string}]

- topic: category tag (e.g. "Medical Research", "Education Policy", "Climate")
- depth_prompt: one sentence on what to explain if user goes deeper
- source_url: best public article or announcement URL
- happened: "today" | "yesterday" | "this week" | "recent"`;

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

  const prompt = `You are briefing a curious non-expert who wants to quickly understand why this headline matters.

Headline: "${hook}"
Category: ${topic}
${context}

Write exactly 3 paragraphs with no headers.
1) What happened — facts, names, numbers, timeline.
2) Why it matters in the bigger picture and what assumptions it challenges.
3) What to watch next — one concrete person, organization, concept, or thread to follow.

Tone: sharp analyst, not Wikipedia. Return plain text only.`;

  return callGemini(prompt);
}
