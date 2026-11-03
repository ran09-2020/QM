import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Tag, Check, Plus, Search, X, Pencil, Trash2, Settings2 } from 'lucide-react';
import { TAG_COLORS } from './useTags';
import './Tags.css';

/* ---------- helpers ---------- */

function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth <= breakpoint);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= breakpoint);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [breakpoint]);
  return isMobile;
}

function ColorPalette({ value, onChange, large }) {
  return (
    <div className={`tag-palette ${large ? 'large' : ''}`}>
      {TAG_COLORS.map(c => (
        <button
          key={c}
          type="button"
          className={`tag-swatch ${value === c ? 'selected' : ''}`}
          style={{ backgroundColor: c }}
          onClick={() => onChange(c)}
          aria-label={`צבע ${c}`}
        >
          {value === c && <Check size={large ? 16 : 12} color="#fff" strokeWidth={3} />}
        </button>
      ))}
    </div>
  );
}

/** Popover on desktop, bottom-sheet on mobile */
function Floating({ anchorRef, onClose, title, children }) {
  const isMobile = useIsMobile();
  const panelRef = useRef(null);
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    if (isMobile || !anchorRef?.current) return;
    const place = () => {
      const r = anchorRef.current.getBoundingClientRect();
      const width = 280;
      let left = r.right - width;            // RTL: align to button's right edge
      left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
      const spaceBelow = window.innerHeight - r.bottom;
      const top = spaceBelow > 360 ? r.bottom + 6 : Math.max(8, r.top - 366);
      setPos({ top, left, width });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [isMobile, anchorRef]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const content = isMobile ? (
    <div className="tag-sheet-backdrop" onClick={onClose}>
      <div className="tag-sheet" dir="rtl" onClick={e => e.stopPropagation()} ref={panelRef}>
        <div className="tag-sheet-handle" />
        <div className="tag-sheet-header">
          <span>{title}</span>
          <button className="tag-done-btn" onClick={onClose}>סיום</button>
        </div>
        {children}
      </div>
    </div>
  ) : (
    <div className="tag-popover-backdrop" onClick={onClose}>
      <div
        className="tag-popover"
        dir="rtl"
        ref={panelRef}
        style={pos ? { top: pos.top, left: pos.left, width: pos.width } : { visibility: 'hidden' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="tag-popover-header">
          <span>{title}</span>
          <button className="tag-icon-btn" onClick={onClose} aria-label="סגור"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}

/* ---------- Tag chip ---------- */

export function TagChip({ tag, active, outline, onClick, small }) {
  const style = outline && !active
    ? { borderColor: tag.color, color: tag.color, backgroundColor: `${tag.color}12` }
    : { backgroundColor: tag.color, borderColor: tag.color, color: '#fff' };
  return (
    <button
      type="button"
      className={`tag-chip ${small ? 'small' : ''} ${onClick ? 'clickable' : ''}`}
      style={style}
      onClick={onClick}
      title={tag.name}
    >
      {tag.name}
    </button>
  );
}

/* ---------- Chips shown on a card ---------- */

export function ItemTagChips({ tags, onChipClick, onMoreClick, max = 3 }) {
  if (!tags || tags.length === 0) return null;
  const visible = tags.slice(0, max);
  const rest = tags.length - visible.length;
  return (
    <div className="item-tag-chips">
      {visible.map(t => (
        <TagChip key={t.id} tag={t} small onClick={onChipClick ? (e) => { e.stopPropagation(); onChipClick(t.id); } : undefined} />
      ))}
      {rest > 0 && (onMoreClick
        ? <button type="button" className="tag-chip small more clickable" onClick={onMoreClick}>+{rest}</button>
        : <span className="tag-chip small more" title={tags.slice(max).map(t => t.name).join(', ')}>+{rest}</span>
      )}
    </div>
  );
}

/* ---------- Picker: 🏷️ button + popover/sheet ---------- */

export function TagPicker({ tagsApi, itemType, itemId, compact }) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const selectedIds = tagsApi.getItemTagIds(itemType, String(itemId));

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`tag-trigger ${selectedIds.length ? 'has-tags' : ''} ${compact ? 'compact' : ''}`}
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        title="תגיות"
        aria-label="תגיות"
      >
        <Tag size={16} />
        {selectedIds.length > 0 && <span className="tag-trigger-count">{selectedIds.length}</span>}
      </button>
      {open && (
        <Floating anchorRef={btnRef} onClose={() => setOpen(false)} title="תיוג">
          <TagSelectorBody tagsApi={tagsApi} itemType={itemType} itemId={String(itemId)} selectedIds={selectedIds} />
        </Floating>
      )}
    </>
  );
}

function TagSelectorBody({ tagsApi, itemType, itemId, selectedIds }) {
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(TAG_COLORS[6]);
  const isMobile = useIsMobile();

  const filtered = tagsApi.tags.filter(t => t.name.toLowerCase().includes(query.trim().toLowerCase()));

  const startCreate = () => {
    setNewName(query.trim());
    setNewColor(TAG_COLORS[tagsApi.tags.length % TAG_COLORS.length]);
    setCreating(true);
  };

  const submitCreate = async (e) => {
    e?.preventDefault();
    const tag = await tagsApi.createTag(newName, newColor);
    if (tag) {
      await tagsApi.toggleItemTag(itemType, itemId, tag.id);
      setCreating(false);
      setNewName('');
      setQuery('');
    }
  };

  return (
    <div className="tag-selector">
      {tagsApi.tags.length > 5 && !creating && (
        <div className="tag-search">
          <Search size={14} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="חיפוש תגית..." />
        </div>
      )}

      {!creating && (
        <div className="tag-options">
          {tagsApi.tags.length === 0 && (
            <div className="tag-empty">עדיין אין לך תגיות. צור את הראשונה 👇</div>
          )}
          {filtered.map(t => {
            const checked = selectedIds.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                className={`tag-option ${checked ? 'checked' : ''}`}
                onClick={() => tagsApi.toggleItemTag(itemType, itemId, t.id)}
              >
                <span className="tag-dot" style={{ backgroundColor: t.color }} />
                <span className="tag-option-name">{t.name}</span>
                <span className={`tag-check ${checked ? 'on' : ''}`} style={checked ? { backgroundColor: t.color, borderColor: t.color } : {}}>
                  {checked && <Check size={12} color="#fff" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
          {query && filtered.length === 0 && <div className="tag-empty">לא נמצאה תגית "{query}"</div>}
        </div>
      )}

      {creating ? (
        <form className="tag-create-form" onSubmit={submitCreate}>
          <input
            autoFocus
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="שם התגית"
            maxLength={30}
          />
          <ColorPalette value={newColor} onChange={setNewColor} large={isMobile} />
          {newName.trim() && (
            <div className="tag-preview">תצוגה: <TagChip tag={{ name: newName.trim(), color: newColor }} small /></div>
          )}
          <div className="tag-form-actions">
            <button type="button" className="tag-btn ghost" onClick={() => setCreating(false)}>ביטול</button>
            <button type="submit" className="tag-btn primary" disabled={!newName.trim()}>צור ותייג</button>
          </div>
        </form>
      ) : (
        <button type="button" className="tag-add-new" onClick={startCreate}>
          <Plus size={16} /> {query.trim() ? `צור תגית "${query.trim()}"` : 'תגית חדשה'}
        </button>
      )}
    </div>
  );
}

/* ---------- Filter bar ---------- */

export function TagFilterBar({ tagsApi, selected, setSelected, mode, setMode, onManage }) {
  const toggle = (id) => {
    if (id === '__none__') { setSelected(selected.includes('__none__') ? [] : ['__none__']); return; }
    const base = selected.filter(s => s !== '__none__');
    setSelected(base.includes(id) ? base.filter(s => s !== id) : [...base, id]);
  };

  if (tagsApi.tags.length === 0) {
    return (
      <div className="tag-filter-bar empty no-print">
        <span className="tag-filter-hint"><Tag size={14} /> לחץ על 🏷️ ליד כל פריט כדי ליצור תגיות ולקבץ לפי נושאים</span>
      </div>
    );
  }

  const realSelected = selected.filter(s => s !== '__none__');

  return (
    <div className="tag-filter-bar no-print">
      <div className="tag-filter-scroll">
        <button
          type="button"
          className={`tag-chip filter-all ${selected.length === 0 ? 'active' : ''}`}
          onClick={() => setSelected([])}
        >הכל</button>
        {tagsApi.tags.map(t => (
          <TagChip key={t.id} tag={t} outline active={selected.includes(t.id)} onClick={() => toggle(t.id)} />
        ))}
        <button
          type="button"
          className={`tag-chip filter-none ${selected.includes('__none__') ? 'active' : ''}`}
          onClick={() => toggle('__none__')}
        >ללא תגית</button>
      </div>
      <div className="tag-filter-tools">
        {realSelected.length > 1 && (
          <button type="button" className="tag-mode-toggle" onClick={() => setMode(mode === 'any' ? 'all' : 'any')}
            title="החלף אופן סינון">
            {mode === 'any' ? 'אחת מהן' : 'כולן'}
          </button>
        )}
        <button type="button" className="tag-icon-btn" onClick={onManage} title="ניהול תגיות" aria-label="ניהול תגיות">
          <Settings2 size={18} />
        </button>
      </div>
    </div>
  );
}

/* ---------- Manager ---------- */

export function TagManager({ tagsApi, onClose }) {
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(TAG_COLORS[0]);
  const [creating, setCreating] = useState(false);
  const isMobile = useIsMobile();

  const startEdit = (t) => { setCreating(false); setEditingId(t.id); setName(t.name); setColor(t.color); };
  const startCreate = () => { setEditingId(null); setCreating(true); setName(''); setColor(TAG_COLORS[tagsApi.tags.length % TAG_COLORS.length]); };

  const save = async (e) => {
    e?.preventDefault();
    if (!name.trim()) return;
    if (creating) {
      if (await tagsApi.createTag(name, color)) setCreating(false);
    } else if (await tagsApi.updateTag(editingId, { name: name.trim(), color })) {
      setEditingId(null);
    }
  };

  const remove = async (t) => {
    const n = tagsApi.countForTag(t.id);
    const msg = n > 0
      ? `למחוק את התגית "${t.name}"?\nהיא תוסר מ-${n} פריטים (הפריטים עצמם לא יימחקו).`
      : `למחוק את התגית "${t.name}"?`;
    if (window.confirm(msg)) {
      await tagsApi.deleteTag(t.id);
      if (editingId === t.id) setEditingId(null);
    }
  };

  const form = (
    <form className="tag-create-form" onSubmit={save}>
      <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="שם התגית" maxLength={30} />
      <ColorPalette value={color} onChange={setColor} large={isMobile} />
      <div className="tag-form-actions">
        <button type="button" className="tag-btn ghost" onClick={() => { setEditingId(null); setCreating(false); }}>ביטול</button>
        <button type="submit" className="tag-btn primary" disabled={!name.trim()}>שמור</button>
      </div>
    </form>
  );

  return createPortal(
    <div className={isMobile ? 'tag-sheet-backdrop' : 'tag-modal-backdrop'} onClick={onClose}>
      <div className={isMobile ? 'tag-sheet' : 'tag-modal'} dir="rtl" onClick={e => e.stopPropagation()}>
        {isMobile && <div className="tag-sheet-handle" />}
        <div className="tag-sheet-header">
          <span><Tag size={18} /> ניהול התגיות שלי</span>
          {isMobile
            ? <button className="tag-done-btn" onClick={onClose}>סיום</button>
            : <button className="tag-icon-btn" onClick={onClose} aria-label="סגור"><X size={18} /></button>}
        </div>

        <div className="tag-manager-list">
          {tagsApi.tags.length === 0 && !creating && <div className="tag-empty">אין עדיין תגיות.</div>}
          {tagsApi.tags.map(t => (
            editingId === t.id ? (
              <div key={t.id} className="tag-manager-row editing">{form}</div>
            ) : (
              <div key={t.id} className="tag-manager-row">
                <TagChip tag={t} />
                <span className="tag-count">{tagsApi.countForTag(t.id)} פריטים</span>
                <div className="tag-row-actions">
                  <button className="tag-icon-btn" onClick={() => startEdit(t)} title="עריכה" aria-label="עריכה"><Pencil size={16} /></button>
                  <button className="tag-icon-btn danger" onClick={() => remove(t)} title="מחיקה" aria-label="מחיקה"><Trash2 size={16} /></button>
                </div>
              </div>
            )
          ))}
          {creating && <div className="tag-manager-row editing">{form}</div>}
        </div>

        {!creating && !editingId && (
          <button type="button" className="tag-add-new" onClick={startCreate}><Plus size={16} /> תגית חדשה</button>
        )}
      </div>
    </div>,
    document.body
  );
}
