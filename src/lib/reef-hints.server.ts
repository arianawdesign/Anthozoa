import { streamResponse, GatewayError } from '@lovable.dev/ai-gateway';
import { hintResultSchema, missionHintContext } from './reef-hints';

type HintResult = { hint: string; error: string };
// Only four fixed prompts are possible. Coalesce callers and reuse successful
// hints for this worker's lifetime; no arbitrary player prompt reaches AI.
const cached = new Map<number, string>();
const pending = new Map<number, Promise<HintResult>>();
let attempts = 0;

export async function generateMissionHint(region: number): Promise<HintResult> {
  const context = missionHintContext(region);
  const existing = cached.get(region);
  if (existing) return { hint: existing, error: '' };
  const active = pending.get(region);
  if (active) return active;
  if (attempts >= 12) return { hint: '', error: 'Mentor comms are busy. Continue your survey and try again later.' };
  attempts += 1;
  const work = (async (): Promise<HintResult> => {
    try {
      const stream = await streamResponse({
        model: 'openai/gpt-6.1-sol',
        reasoning: { effort: 'low' },
        max_output_tokens: 1000,
        instructions: 'You are Dr. Ariana White, the fictional marine-biologist mentor in Anthozoa. Give one optional mission-specific hint in 2–3 short sentences, at most 75 words. Explain the SQL concept and the next reef action, without giving a complete SQL query or claiming these simulated reefs are NOAA observations. Use only the fixed challenge supplied. Return JSON matching the schema.',
        input: JSON.stringify(context),
        text: { format: { type: 'json_schema', name: 'reef_mission_hint', strict: true, schema: { type: 'object', properties: { hint: { type: 'string' } }, required: ['hint'], additionalProperties: false } } },
      });
      let text = '';
      for await (const event of stream) {
        if (event.type === 'response.output_text.delta') text += event.delta;
        if (event.type === 'response.incomplete') throw new Error('Hint stream did not complete');
      }
      const { hint } = hintResultSchema.parse(JSON.parse(text));
      cached.set(region, hint);
      return { hint, error: '' };
    } catch (error) {
      if (error instanceof GatewayError) console.error('Mission hint failed', error.code, error.ids);
      else console.error('Mission hint could not be read');
      return { hint: '', error: 'Mentor comms are unavailable. Your expedition is unchanged; you can try again when ready.' };
    } finally {
      pending.delete(region);
    }
  })();
  pending.set(region, work);
  return work;
}