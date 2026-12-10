import type { Coral } from './reef';
export async function runReefQuery(sql: string, corals: Coral[]): Promise<Record<string, unknown>[]> {
 if (!/^\s*(?:--[^\n]*\n\s*)*select\b/i.test(sql) || /\b(insert|update|delete|drop|alter|create|attach|require|into|javascript)\b/i.test(sql) || sql.replace(/;\s*$/, '').includes(';') || /[{}`]/.test(sql)) throw new Error('Use one SELECT query. The reef catalog is read-only.');
 // Bypass the package's Node/default export: it pulls React Native filesystem
 // dependencies into the final Worker bundle even though queries run in-browser.
 const { default: alasql } = await import('../../node_modules/alasql/dist/alasql.min.js');
 const db = new alasql.Database();
 db.exec('CREATE TABLE corals_noaa');
 const table = db.tables['corals_noaa'] as { data: Coral[] } | undefined;
 if (!table) throw new Error('Reef catalog unavailable.');
 table.data = corals;
 const result: unknown = db.exec(sql);
 if (!Array.isArray(result)) throw new Error('Your query must return a table.');
 if (result.some(row => row && typeof row === 'object' && Object.values(row).some(value => value === undefined))) throw new Error('Unknown column in your query. Open the SQL manual to check catalog column names.');
 return result as Record<string, unknown>[];
}
