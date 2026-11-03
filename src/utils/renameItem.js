import { supabase } from '../supabaseClient';

export const CHAT_PREFIX = 'שיחה אישית';

/** Name shown to the user for a simulation_summaries row (personal chat or practice) */
export function getSimDisplayTitle(sim) {
  if (!sim) return '';
  if (sim.custom_title) return sim.custom_title;
  if (!sim.cluster) return 'ללא נושא';
  if (sim.cluster === CHAT_PREFIX) return sim.cluster;
  return sim.cluster.replace(`${CHAT_PREFIX}:`, '').trim();
}

export function isPersonalChat(sim) {
  return !!(sim?.cluster && sim.cluster.startsWith(CHAT_PREFIX));
}

/**
 * Rename a saved item.
 * type: 'artifact' | 'chat' | 'practice'
 * Returns { ok, changes } where changes are the fields to merge into local state.
 */
export async function renameItem(type, id, newName) {
  const name = (newName || '').trim();
  let table, changes;

  if (type === 'artifact') {
    if (!name) return { ok: false };
    table = 'saved_artifacts';
    changes = { title: name };
  } else if (type === 'chat') {
    if (!name) return { ok: false };
    table = 'simulation_summaries';
    changes = { cluster: `${CHAT_PREFIX}: ${name}` }; // prefix keeps the chat in the right tab
  } else {
    table = 'simulation_summaries';
    changes = { custom_title: name || null };          // empty = back to practice name
  }

  const { error } = await supabase.from(table).update(changes).eq('id', id);
  if (error) {
    console.error('Rename failed', error);
    alert('שגיאה בשינוי השם. ייתכן שחסרה הרשאת עדכון (RLS) במסד הנתונים.');
    return { ok: false };
  }
  return { ok: true, changes };
}
