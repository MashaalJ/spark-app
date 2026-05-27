import { generateSparks } from '@/lib/gemini';
import { HOOKS } from '@/lib/data';

function fallbackSparks() {
  return HOOKS.slice(0, 15).map((item) => {
    const sentences = item.body.match(/[^.!?]+[.!?]+/g) || [item.body];
    const fact = sentences.slice(0, 2).join(' ').trim();
    return {
      hook: fact || item.body,
      topic: item.topic,
      depth_prompt: `Go deeper on ${item.topic} and connect it to everyday thinking.`,
      card_insight: item.hook,
      source_url: item.rabbitHoleUrl || '',
      happened: 'timeless',
    };
  });
}

export async function POST(request: Request) {
  try {
    const { interests, mode } = await request.json();

    console.log('API key present:', !!process.env.GROQ_API_KEY);
    console.log('Request received for interests:', interests);

    if (!Array.isArray(interests) || interests.length === 0) {
      return Response.json(
        { error: 'interests array is required' },
        { status: 400 }
      );
    }

    const sparks = await generateSparks(interests, mode);
    if (!Array.isArray(sparks) || sparks.length === 0) {
      console.warn('/api/sparks: empty model output, serving fallback sparks');
      return Response.json({ sparks: fallbackSparks() });
    }
    return Response.json({ sparks });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('/api/sparks error:', message);
    return Response.json({ error: message }, { status: 500 });
  }
}
