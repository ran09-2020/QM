import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, Check, X } from 'lucide-react';
import './EditableTitle.css';

/**
 * Title with a ✏️ button that turns it into an inline input.
 * onSave(newValue) -> Promise<boolean>
 */
export function EditableTitle({ value, onSave, as: Tag = 'span', style, className = '', allowEmpty = false, placeholder = 'שם חדש', onEditingChange, children }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || '');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { if (!editing) setDraft(value || ''); }, [value, editing]);
  useEffect(() => { if (editing) { inputRef.current?.focus(); inputRef.current?.select(); } }, [editing]);
  useEffect(() => { onEditingChange?.(editing); }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const cancel = () => { setEditing(false); setDraft(value || ''); };

  const submit = async (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    const clean = draft.trim();
    if ((!clean && !allowEmpty) || clean === (value || '').trim()) { cancel(); return; }
    setSaving(true);
    const ok = await onSave(clean);
    setSaving(false);
    if (ok) setEditing(false);
  };

  if (editing) {
    return (
      <form className="et-form" onSubmit={submit} onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="et-input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Escape' && cancel()}
          placeholder={placeholder}
          maxLength={120}
          disabled={saving}
        />
        <button type="submit" className="et-btn ok" disabled={saving} title="שמור" aria-label="שמור"><Check size={16} /></button>
        <button type="button" className="et-btn cancel" onClick={cancel} disabled={saving} title="ביטול" aria-label="ביטול"><X size={16} /></button>
      </form>
    );
  }

  return (
    <>
      <Tag className={className} style={style}>{children ?? value}</Tag>
      <button
        type="button"
        className="et-trigger"
        onClick={(e) => { e.stopPropagation(); setEditing(true); }}
        title="שינוי שם"
        aria-label="שינוי שם"
      >
        <Pencil size={14} />
      </button>
    </>
  );
}

/**
 * Small toast shown right after saving, offering to rename.
 * onRename(newName) -> Promise<boolean>
 */
export function RenameToast({ title, label = 'נשמר ביומן', onRename, onClose, duration = 10000 }) {
  const [editing, setEditing] = useState(false);
  const [current, setCurrent] = useState(title);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (editing) return;
    const t = setTimeout(() => closeRef.current(), duration);
    return () => clearTimeout(t);
  }, [editing, duration]);

  return createPortal(
    <div className="et-toast" dir="rtl" role="status">
      <div className="et-toast-top">
        <span className="et-toast-label">✓ {label}</span>
        <button className="et-btn cancel" onClick={onClose} aria-label="סגור"><X size={14} /></button>
      </div>
      <div className="et-toast-title">
        <EditableTitle
          value={current}
          className="et-toast-name"
          onEditingChange={setEditing}
          onSave={async (v) => { const ok = await onRename(v); if (ok) setCurrent(v); return ok; }}
        />
      </div>
      {!editing && <div className="et-toast-hint">לחץ על ✏️ כדי לתת שם משלך</div>}
    </div>,
    document.body
  );
}
