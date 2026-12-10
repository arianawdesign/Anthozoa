import { describe, expect, it } from 'vitest';
import { createCorals, defaultSql, initialSave, isTyping, missionSatisfied, nearestCoral, regions } from './reef';
import { runReefQuery } from './reef-sql';
describe('reef expedition rules',()=>{
 it('has all four specified regions and complete training columns',()=>{expect(regions).toEqual(['Fagatele Bay','Tutuila Reefs','Ofu Island','Rose Atoll']);expect(createCorals()).toHaveLength(48);expect(createCorals()[0]).toMatchObject({id:1,scientific_name:'Acropora samoensis',region:'Fagatele Bay',depth_m:18,bleaching_pattern:'unbleached',condition:'healthy'});});
 it('starts with only the tutorial unlocked',()=>{expect(initialSave()).toMatchObject({region:0,unlocked:0,fragments:0,restored:[],completed:[]});});
 it('requires a nearby colony for scanning',()=>{const c=createCorals()[0];if(!c)throw new Error('missing coral');expect(nearestCoral([c],{x:c.x,y:c.y})?.id).toBe(1);expect(nearestCoral([c],{x:99,y:99})).toBeUndefined();});
 it('prevents movement when an editor or text input is focused',()=>{expect(isTyping(document.createElement('textarea'))).toBe(true);expect(isTyping(document.createElement('input'))).toBe(true);expect(isTyping(document.createElement('div'))).toBe(false);});
 it('executes SELECT WHERE BETWEEN ORDER BY and verifies the 25–35m mission',async()=>{const cs=createCorals();const rows=await runReefQuery(defaultSql,cs);expect(rows.map(r=>r['depth_m'])).toEqual([27,27,30,33]);expect(missionSatisfied(0,defaultSql,rows,cs)).toBe(true);expect(missionSatisfied(0,'SELECT * FROM corals_noaa',cs,cs)).toBe(false);});
 it('supports AND OR LIKE LIMIT',async()=>{const rows=await runReefQuery("SELECT id FROM corals_noaa WHERE scientific_name LIKE 'Acropora%' AND (region = 'Ofu Island' OR region = 'Rose Atoll') ORDER BY id DESC LIMIT 2",createCorals());expect(rows.map(r=>r['id'])).toEqual([46,43]);});
 it('supports GROUP BY COUNT AVG',async()=>{const rows=await runReefQuery("SELECT region, COUNT(*) AS colonies, AVG(depth_m) AS average_depth FROM corals_noaa GROUP BY region",createCorals());expect(rows).toHaveLength(4);expect(rows[0]?.['colonies']).toBe(12);expect(rows[0]?.['average_depth']).toBe(26.5);});
 it('supports subqueries',async()=>{const rows=await runReefQuery("SELECT id FROM corals_noaa WHERE region = 'Rose Atoll' AND depth_m > (SELECT AVG(depth_m) FROM corals_noaa WHERE region = 'Rose Atoll')",createCorals());expect(rows.map(r=>r['id'])).toEqual([40,41,42,43,44,48]);});
 it('keeps the reef catalog read-only',async()=>{await expect(runReefQuery('DELETE FROM corals_noaa',createCorals())).rejects.toThrow('SELECT');await expect(runReefQuery('SELECT * INTO CSV("x") FROM corals_noaa',createCorals())).rejects.toThrow('read-only');});
 it('explains unknown columns instead of returning blank values',async()=>{await expect(runReefQuery('SELECT nonexistent FROM corals_noaa',createCorals())).rejects.toThrow('Unknown column');});
});
