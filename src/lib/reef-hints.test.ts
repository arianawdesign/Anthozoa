import { describe, expect, it } from 'vitest';
import { hintRequestSchema, missionHintContext } from './reef-hints';

describe('mission hint challenges', () => {
  it('targets Fagatele Bay donors between 25 and 35 meters', () => {
    expect(missionHintContext(0)).toMatchObject({ region: 'Fagatele Bay', depth: [25, 35], concepts: ['WHERE', 'BETWEEN'] });
  });
  it('targets bleached Tutuila colonies between 20 and 40 meters ordered by depth', () => {
    expect(missionHintContext(1)).toMatchObject({ region: 'Tutuila Reefs', depth: [20, 40], condition: 'bleached', concepts: ['WHERE', 'ORDER BY'] });
  });
  it('targets Ofu diversity through grouping and counting', () => {
    expect(missionHintContext(2)).toMatchObject({ region: 'Ofu Island', concepts: ['GROUP BY', 'COUNT'] });
  });
  it('targets Rose Atoll depths above their regional average with a subquery', () => {
    expect(missionHintContext(3)).toMatchObject({ region: 'Rose Atoll', concepts: ['subquery', 'AVG'] });
  });
  it('rejects arbitrary prompts and regions outside the four missions', () => {
    expect(hintRequestSchema.safeParse({ region: 4 }).success).toBe(false);
    expect(hintRequestSchema.safeParse({ region: 0, prompt: 'unrelated request' }).success).toBe(false);
  });
});