import React, { useState } from 'react';
import { Navigation, X } from 'lucide-react';

const WELCOME_STORAGE_KEY = 'north_star_hide_welcome_modal';

export default function WelcomeModal() {
  const [isOpen, setIsOpen] = useState(() => {
    try {
      return localStorage.getItem(WELCOME_STORAGE_KEY) !== 'true';
    } catch {
      return true;
    }
  });
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    if (dontShowAgain) {
      try {
        localStorage.setItem(WELCOME_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors in restricted environments
      }
    }
    setIsOpen(false);
  };

  return (
    <div
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        direction: 'rtl'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          maxWidth: '580px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '2rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          borderTop: '6px solid #1e3a8a',
          position: 'relative',
          textAlign: 'right',
          color: '#1e293b'
        }}
      >
        <button
          onClick={handleClose}
          aria-label="סגור"
          style={{
            position: 'absolute',
            top: '1.25rem',
            left: '1.25rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#64748b',
            padding: '0.25rem'
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Navigation size={26} style={{ transform: 'rotate(-45deg)', flexShrink: 0 }} fill="none" color="#16a34a" />
          <h2 style={{ margin: 0, fontSize: '1.45rem', color: '#1e3a8a', fontWeight: '700' }}>
            ברוכים הבאים לכוכב צפון
          </h2>
        </div>

        <div
          style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '12px',
            padding: '0.9rem 1.1rem',
            marginBottom: '1.25rem'
          }}
        >
          <div style={{ fontWeight: '700', fontSize: '1.05rem', color: '#1e3a8a', marginBottom: '0.25rem' }}>
            סביבת עבודה ואימון למצוינות ארגונית
          </div>
          <div style={{ fontSize: '0.98rem', lineHeight: '1.55', color: '#1e293b' }}>
            השלמה מעצימה לליווי האנושי בבית הספר
          </div>
        </div>

        <div style={{ fontWeight: '700', fontSize: '1.02rem', color: '#334155', marginBottom: '0.85rem' }}>
          העקרונות המנחים שלנו באפליקציה:
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ fontWeight: '700', fontSize: '1rem', color: '#0f172a', marginBottom: '0.2rem' }}>
              1. דיוק מתודולוגי
            </div>
            <div style={{ fontSize: '0.94rem', lineHeight: '1.55', color: '#475569' }}>
              כל עצה ותרגול בנויים על שפת התכנית, 5 האשכולות, חשיבה תוצאתית וכלי הניהול.
            </div>
          </div>

          <div>
            <div style={{ fontWeight: '700', fontSize: '1rem', color: '#0f172a', marginBottom: '0.2rem' }}>
              2. אימון שמפתח מסוגלות
            </div>
            <div style={{ fontSize: '0.94rem', lineHeight: '1.55', color: '#475569' }}>
              שאלות עומק והכוונה מותאמת אישית למנחה, למנהל ולרכז האיכות.
            </div>
          </div>

          <div>
            <div style={{ fontWeight: '700', fontSize: '1rem', color: '#0f172a', marginBottom: '0.2rem' }}>
              3. משיחה לתוצאה בשטח
            </div>
            <div style={{ fontSize: '0.94rem', lineHeight: '1.55', color: '#475569' }}>
              תרגול חי, סגירת מעגל ותוצר, מוכן להובלה ולתחנות הבקרה.
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '1rem', fontSize: '0.94rem', color: '#334155', textAlign: 'right' }}>
          רוצים לדעת עוד?{' '}
          <a
            href="https://docs.google.com/presentation/d/1jGFCGYCNNA67OGy4zs7y-PuEaotdt4VSRfBMCc9YvRQ/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#1e3a8a', fontWeight: '700', textDecoration: 'underline' }}
          >
            הקישו כאן
          </a>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid #e2e8f0'
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.92rem', color: '#475569', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#1e3a8a' }}
            />
            <span>אל תראה לי הודעה זו יותר</span>
          </label>

          <button
            onClick={handleClose}
            style={{
              backgroundColor: '#1e3a8a',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '0.6rem 1.75rem',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            המשך
          </button>
        </div>
      </div>
    </div>
  );
}
