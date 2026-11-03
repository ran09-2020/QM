import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../supabaseClient';

export const TAG_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#0ea5e9', '#6366f1', '#a855f7', '#ec4899', '#64748b'
];

/**
 * Personal tags for the current user.
 * itemTags is a map: "<type>:<id>" -> Set(tagId)
 */
export function useTags(userId, enabled = true) {
  const [tags, setTags] = useState([]);
  const [links, setLinks] = useState([]); // rows of item_tags
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const [{ data: tData, error: tErr }, { data: lData, error: lErr }] = await Promise.all([
      supabase.from('tags').select('*').eq('user_id', userId).order('name'),
      supabase.from('item_tags').select('id, tag_id, item_type, item_id').eq('user_id', userId)
    ]);
    if (tErr || lErr) {
      console.error('Tags load error', tErr || lErr);
      setError(tErr || lErr);
    } else {
      setError(null);
      setTags(tData || []);
      setLinks(lData || []);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (enabled) refresh();
  }, [enabled, refresh]);

  const key = (type, id) => `${type}:${id}`;

  const getItemTagIds = useCallback((type, id) => {
    const k = key(type, id);
    return links.filter(l => key(l.item_type, l.item_id) === k).map(l => l.tag_id);
  }, [links]);

  const getItemTags = useCallback((type, id) => {
    const ids = getItemTagIds(type, id);
    return tags.filter(t => ids.includes(t.id));
  }, [tags, getItemTagIds]);

  const createTag = async (name, color) => {
    const clean = name.trim();
    if (!clean) return null;
    const { data, error } = await supabase
      .from('tags')
      .insert([{ user_id: userId, name: clean, color }])
      .select()
      .single();
    if (error) {
      alert(error.code === '23505' ? 'כבר קיימת תגית בשם הזה' : 'שגיאה ביצירת תגית');
      return null;
    }
    setTags(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name, 'he')));
    return data;
  };

  const updateTag = async (id, changes) => {
    const { error } = await supabase.from('tags').update(changes).eq('id', id);
    if (error) {
      alert(error.code === '23505' ? 'כבר קיימת תגית בשם הזה' : 'שגיאה בעדכון התגית');
      return false;
    }
    setTags(prev => prev.map(t => (t.id === id ? { ...t, ...changes } : t)));
    return true;
  };

  const deleteTag = async (id) => {
    const { error } = await supabase.from('tags').delete().eq('id', id);
    if (error) { alert('שגיאה במחיקת התגית'); return false; }
    setTags(prev => prev.filter(t => t.id !== id));
    setLinks(prev => prev.filter(l => l.tag_id !== id));
    return true;
  };

  const toggleItemTag = async (type, itemId, tagId) => {
    const id = String(itemId);
    const existing = links.find(l => l.item_type === type && String(l.item_id) === id && l.tag_id === tagId);
    if (existing) {
      setLinks(prev => prev.filter(l => l.id !== existing.id));
      const { error } = await supabase.from('item_tags').delete().eq('id', existing.id);
      if (error) { setLinks(prev => [...prev, existing]); alert('שגיאה בהסרת התגית'); }
    } else {
      const { data, error } = await supabase
        .from('item_tags')
        .insert([{ user_id: userId, tag_id: tagId, item_type: type, item_id: id }])
        .select('id, tag_id, item_type, item_id')
        .single();
      if (error) { alert('שגיאה בהוספת התגית'); return; }
      setLinks(prev => [...prev, data]);
    }
  };

  /** Remove all tag links of an item (call when the item itself is deleted) */
  const clearItemTags = async (type, itemId) => {
    const id = String(itemId);
    setLinks(prev => prev.filter(l => !(l.item_type === type && String(l.item_id) === id)));
    await supabase.from('item_tags').delete().eq('item_type', type).eq('item_id', id);
  };

  const countForTag = useCallback((tagId) => links.filter(l => l.tag_id === tagId).length, [links]);

  /** Does the item pass the active filter? mode: 'all' | 'any' */
  const matchesFilter = useCallback((type, id, selectedIds, mode = 'any') => {
    if (!selectedIds || selectedIds.length === 0) return true;
    const itemIds = getItemTagIds(type, String(id));
    if (selectedIds.includes('__none__')) return itemIds.length === 0;
    return mode === 'all'
      ? selectedIds.every(s => itemIds.includes(s))
      : selectedIds.some(s => itemIds.includes(s));
  }, [getItemTagIds]);

  return {
    tags, loading, error, refresh,
    getItemTags, getItemTagIds,
    createTag, updateTag, deleteTag,
    toggleItemTag, clearItemTags, countForTag, matchesFilter
  };
}
