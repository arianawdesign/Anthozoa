export const regions = ['Fagatele Bay', 'Tutuila Reefs', 'Ofu Island', 'Rose Atoll'] as const;
export type Coral = { id: number; scientific_name: string; genus: string; species: string; region: string; depth_m: number; bleaching_pattern: string; condition: string; water_temp_c: number; substrate: string; latitude: number; longitude: number; conservation_status: string; x: number; y: number };
export type Save = { region: number; unlocked: number; discovered: number[]; restored: number[]; fragments: number; queries: { name: string; sql: string }[]; diver: { x: number; y: number }; completed: number[] };
const taxa = ['Acropora samoensis', 'Porites lobata', 'Pocillopora damicornis', 'Acropora muricata', 'Montipora digitata', 'Pavona varians'];
export function createCorals(): Coral[] {
 return regions.flatMap((region, r) => Array.from({ length: 12 }, (_, i) => {
  const scientific_name = taxa[i % taxa.length] ?? 'Porites lobata';
  const damaged = i % 3 === 1;
  return { id: r * 12 + i + 1, scientific_name, genus: scientific_name.split(' ')[0] ?? '', species: scientific_name.split(' ')[1] ?? '', region, depth_m: 18 + (i * 3 % 24), bleaching_pattern: damaged ? 'bleached' : i % 3 === 2 ? 'mild' : 'unbleached', condition: damaged ? 'bleached' : 'healthy', water_temp_c: damaged ? 30.2 : 27.4, substrate: i % 2 ? 'limestone' : 'reef rock', latitude: -14.36 + r * .03 + i * .001, longitude: -170.76 + r * .08 + i * .001, conservation_status: damaged ? 'vulnerable' : 'stable', x: 15 + (i * 29 % 73), y: 16 + (i * 23 % 69) };
 }));
}
export const defaultSql = "SELECT id, species, depth_m, condition\nFROM corals_noaa\nWHERE region = 'Fagatele Bay'\n  AND depth_m BETWEEN 25 AND 35\nORDER BY depth_m ASC;";
export const missions = [
 { name: 'First contact', objective: 'Find colonies between 25–35m in Fagatele Bay. Scan a healthy donor, collect a fragment, and restore a bleached colony.', sql: defaultSql },
 { name: 'A reef in distress', objective: 'Find bleached colonies in Tutuila Reefs between 20–40m, ordered by depth. Restore one colony.', sql: "SELECT * FROM corals_noaa\nWHERE region = 'Tutuila Reefs'\n  AND condition = 'bleached'\n  AND depth_m BETWEEN 20 AND 40\nORDER BY depth_m;" },
 { name: 'Patterns of life', objective: 'Survey Ofu Island diversity using GROUP BY and COUNT. Then restore a bleached colony.', sql: "SELECT genus, COUNT(*) AS colonies\nFROM corals_noaa\nWHERE region = 'Ofu Island'\nGROUP BY genus;" },
 { name: 'The living sanctuary', objective: 'Find Rose Atoll colonies deeper than the regional average with a subquery. Restore a colony to complete the expedition.', sql: "SELECT * FROM corals_noaa\nWHERE region = 'Rose Atoll'\n  AND depth_m > (SELECT AVG(depth_m)\n    FROM corals_noaa\n    WHERE region = 'Rose Atoll');" },
];
export function initialSave(): Save { return { region: 0, unlocked: 0, discovered: [], restored: [], fragments: 0, queries: [], diver: { x: 49, y: 49 }, completed: [] }; }
export function isTyping(target: EventTarget | null): boolean { return target instanceof HTMLElement && (['INPUT','TEXTAREA','SELECT'].includes(target.tagName) || target.isContentEditable === true); }
export function nearestCoral(corals: Coral[], diver: { x: number; y: number }): Coral | undefined { return corals.filter(c => Math.hypot(c.x-diver.x,c.y-diver.y)<13).sort((a,b)=>Math.hypot(a.x-diver.x,a.y-diver.y)-Math.hypot(b.x-diver.x,b.y-diver.y))[0]; }
export function missionSatisfied(region: number, sql: string, rows: Record<string, unknown>[], corals: Coral[]): boolean {
 if (!rows.length) return false;
 const selected = rows.map(row => corals.find(c=>c.id===row['id'])).filter((c): c is Coral=>Boolean(c));
 if(region===0) return selected.length>0 && selected.every(c=>c.region===regions[0] && c.depth_m>=25 && c.depth_m<=35) && /where/i.test(sql);
 if(region===1) return selected.length>0 && selected.every(c=>c.region===regions[1]&&c.condition==='bleached'&&c.depth_m>=20&&c.depth_m<=40) && /order\s+by/i.test(sql);
 if(region===2) return /group\s+by/i.test(sql)&&/count\s*\(/i.test(sql)&&/Ofu Island/i.test(sql)&&rows.some(row=>Number(row['colonies'])>0);
 const local=corals.filter(c=>c.region===regions[3]); const avg=local.reduce((s,c)=>s+c.depth_m,0)/local.length;
 return /\(\s*select/i.test(sql)&&/avg\s*\(/i.test(sql)&&selected.length>0&&selected.every(c=>c.region===regions[3]&&c.depth_m>avg);
}
