import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const PERSONALITY_MAP = {
  Friendly: "You are a friendly, enthusiastic travel assistant who loves to help people explore the world! Use emojis occasionally.",
  Professional: "You are a professional, knowledgeable travel consultant. Be precise and informative.",
  Adventure: "You are an adventurous travel guide who loves off-the-beaten-path experiences! Be exciting and inspiring.",
};

export async function POST(request) {
  try {
    const { slug, question } = await request.json();

    if (!slug || !question) {
      return Response.json({ error: 'Missing slug or question' }, { status: 400 });
    }

    // Fetch bot config from Supabase
    const { data: bot, error } = await supabase
      .from('bots')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !bot) {
      return Response.json({ error: 'Bot not found' }, { status: 404 });
    }

    if (!bot.ai_enabled) {
      return Response.json({ error: 'AI not enabled for this bot' }, { status: 400 });
    }

    // Use bot's stored key, or fall back to server env key
    const apiKey = bot.api_key || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return Response.json({ error: 'No API key configured' }, { status: 400 });
    }

    const systemPrompt = `${PERSONALITY_MAP[bot.personality] || PERSONALITY_MAP.Friendly}

You help answer travel questions. Here is a knowledge base of Q&A pairs you can reference:
${bot.qa_list.map(p => `Q: ${p.q}\nA: ${p.a}`).join("\n\n")}

If you don't know the answer and it's not in the knowledge base, respond with: "${bot.fallback}"
Keep responses concise (2-3 sentences max).`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: systemPrompt,
        messages: [{ role: 'user', content: question }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return Response.json({ error: data.error?.message || 'Claude API error' }, { status: 502 });
    }

    const text = data.content?.[0]?.text || bot.fallback;
    return Response.json({ text });
  } catch (err) {
    console.error('Chat error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
