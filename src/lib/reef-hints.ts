import { z } from 'zod';
import { missions, regions } from './reef';

export const hintRequestSchema = z.object({ region: z.number().int().min(0).max(3) }).strict();
export const hintResultSchema = z.object({ hint: z.string().min(12).max(650) }).strict();

export const reefChallenges = [
  { region: regions[0], depth: [25, 35], concepts: ['WHERE', 'BETWEEN'], task: 'Survey healthy donors, then collect a fragment and restore a bleached colony.' },
  { region: regions[1], depth: [20, 40], condition: 'bleached', concepts: ['WHERE', 'ORDER BY'], task: 'Survey bleached colonies ordered by depth, then restore one.' },
  { region: regions[2], concepts: ['GROUP BY', 'COUNT'], task: 'Group colonies by genus and alias COUNT(*) as colonies, then restore a bleached colony.' },
  { region: regions[3], concepts: ['subquery', 'AVG'], task: 'Find colonies deeper than the Rose Atoll average, then restore one.' },
] as const;

export function missionHintContext(region: number) {
  const challenge = reefChallenges[region];
  const mission = missions[region];
  if (!challenge || !mission) throw new Error('Unknown reef mission');
  return { mission: mission.name, ...challenge };
}