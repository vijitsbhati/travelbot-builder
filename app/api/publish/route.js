import { createClient } from '@supabase/supabase-js';
import { nanoid } from 'nanoid';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(request) {
  try {
    const body = await request.json();
    const { qaList, personality, fallback, aiEnabled, apiKey, botId } = body;

    if (!qaList || !Array.isArray(qaList)) {
      return Response.json({ error: 'Invalid qaList' }, { status: 400 });
    }

    // If botId provided, update existing bot
    if (botId) {
      const { data, error } = await supabase
        .from('bots')
        .update({
          qa_list: qaList,
          personality: personality || 'Friendly',
          fallback: fallback || '',
          ai_enabled: aiEnabled || false,
          api_key: apiKey || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', botId)
        .select()
        .single();

      if (error) throw error;
      return Response.json({ botId: data.id, slug: data.slug });
    }

    // Otherwise create new bot with a unique slug
    const slug = nanoid(10);

    const { data, error } = await supabase
      .from('bots')
      .insert({
        slug,
        qa_list: qaList,
        personality: personality || 'Friendly',
        fallback: fallback || "I don't have information on that yet!",
        ai_enabled: aiEnabled || false,
        api_key: apiKey || null,
      })
      .select()
      .single();

    if (error) throw error;

    return Response.json({ botId: data.id, slug: data.slug });
  } catch (err) {
    console.error('Publish error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
