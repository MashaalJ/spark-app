import { NextResponse } from 'next/server';
import { expandSpark } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const { hook, topic, depth_prompt } = await request.json();

    if (!hook || !topic) {
      return NextResponse.json(
        { error: 'hook and topic are required' },
        { status: 400 }
      );
    }

    const body = await expandSpark(hook, topic, depth_prompt);
    return NextResponse.json({ body });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to expand spark';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
