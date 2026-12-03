import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Send,
  Download,
  Compass,
  Sparkles
} from 'lucide-react';
import { useSchool } from '../contexts/SchoolContext';
import { clusters } from './PersonalSidebar';
import {
  getWorkshopWarmup,
  WORKSHOP_SCHOOL_PROFILE,
  WORKSHOP_ROLES,
  buildWorkshopDocMarkdown
} from '../data/workshopExercises';

const ROLE_ORDER = ['mentor', 'principal', 'quality_coordinator'];

export default function WorkshopTab({ onClose }) {
  const { role } = useSchool();
  const navigate = useNavigate();

  const [isAdmin, setIsAdmin] = useState(role === 'admin');
  const initialRole = WORKSHOP_ROLES[role] ? role : 'mentor';
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [isWarmupOpen, setIsWarmupOpen] = useState(false);
  const [isSchoolOpen, setIsSchoolOpen] = useState(false);
  const [isExercisesOpen, setIsExercisesOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const email = session?.user?.email;
      if (!email) return;
      supabase.rpc('get_allowed_role', { check_email: email.toLowerCase().trim() })
        .then(({ data }) => {
          if (data === 'super_admin') setIsAdmin(true);
        });
    });
  }, []);

  const effectiveRole = isAdmin ? selectedRole : initialRole;
  const roleData = WORKSHOP_ROLES[effectiveRole] || WORKSHOP_ROLES.mentor;
  const warmupData = getWorkshopWarmup(effectiveRole);
  const p = WORKSHOP_SCHOOL_PROFILE;

  const handleSendToChat = (prompt) => {
    sessionStorage.setItem('workshop_prefill_prompt', prompt);
    onClose();
    navigate('/');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('prefill_workshop_prompt', { detail: { prompt } }));
    }, 60);
  };

  const handleOpenTool = (toolAction) => {
    if (!toolAction) return;
    onClose();
    if (toolAction.type === 'route') {
      navigate(toolAction.route);
    } else if (toolAction.type === 'cluster') {
      const cluster = clusters.find((c) => c.id === toolAction.clusterId);
      if (cluster) {
        navigate('/simulation', { state: { cluster } });
      }
    }
  };

  const handleDownloadWord = async () => {
    setIsExporting(true);
    try {
      const { exportToDocx } = await import('../utils/exportToDocx');
      const md = buildWorkshopDocMarkdown(effectiveRole);
      await exportToDocx(md, roleData.filename);
    } catch (err) {
      console.error('Workshop Word export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', direction: 'rtl' }}>
      {/* Top Role Switcher + Download */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          backgroundColor: '#f8fafc',
          borderRadius: '10px',
          border: '1px solid #e2e8f0'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
          <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569', marginLeft: '0.25rem' }}>
            כרטיסיית התפקיד שלך:
          </span>
          {isAdmin ? (
            ROLE_ORDER.map((rKey) => {
              const item = WORKSHOP_ROLES[rKey];
              const active = effectiveRole === rKey;
              return (
                <button
                  key={rKey}
                  type="button"
                  onClick={() => setSelectedRole(rKey)}
                  style={{
                    padding: '0.4rem 0.85rem',
                    borderRadius: '999px',
                    border: active ? '1px solid #4f46e5' : '1px solid #cbd5e1',
                    backgroundColor: active ? '#4f46e5' : '#ffffff',
                    color: active ? '#ffffff' : '#334155',
                    fontSize: '0.85rem',
                    fontWeight: active ? '600' : '500',
                    cursor: 'pointer'
                  }}
                >
                  {item.label}
                </button>
              );
            })
          ) : (
            <span
              style={{
                padding: '0.35rem 0.85rem',
                borderRadius: '999px',
                backgroundColor: '#4f46e5',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: '600'
              }}
            >
              {roleData.label}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleDownloadWord}
          disabled={isExporting}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.45rem 0.9rem',
            borderRadius: '8px',
            border: '1px solid #1e40af',
            backgroundColor: '#eff6ff',
            color: '#1e3a8a',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: isExporting ? 'wait' : 'pointer'
          }}
        >
          <Download size={16} />
          {isExporting ? 'מייצא...' : 'הורד דף תרגול (Word)'}
        </button>
      </div>

      {/* Collapsible Warm-up Activity (Green) */}
      <div
        style={{
          border: '1.5px solid #34d399',
          borderRight: '6px solid #059669',
          borderRadius: '10px',
          backgroundColor: '#ecfdf5',
          overflow: 'hidden'
        }}
      >
        <button
          type="button"
          onClick={() => setIsWarmupOpen((prev) => !prev)}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1rem',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'right',
            color: '#065f46'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} color="#059669" />
            <span style={{ fontWeight: '700', fontSize: 'clamp(0.98rem, 0.8vw + 0.6rem, 1.14rem)' }}>
              {warmupData.title}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: '#059669', fontWeight: '700' }}>
            <span>{isWarmupOpen ? 'הסתר' : 'הצג משימות חימום'}</span>
            {isWarmupOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {isWarmupOpen && (
          <div
            style={{
              padding: '0.75rem 1rem 1rem 1rem',
              borderTop: '1px solid #a7f3d0',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.7rem'
            }}
          >
            {warmupData.steps.map((step) => (
              <div
                key={step.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #a7f3d0',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem'
                }}
              >
                <div style={{ fontWeight: '700', fontSize: 'clamp(0.94rem, 0.6vw + 0.65rem, 1.08rem)', color: '#1e293b' }}>
                  {step.title}
                </div>
                <div style={{ fontSize: 'clamp(0.88rem, 0.5vw + 0.65rem, 1.03rem)', lineHeight: '1.6', color: '#334155' }}>
                  {step.description}
                </div>
                {step.prompt && (
                  <div
                    style={{
                      backgroundColor: '#faf5ff',
                      border: '1px solid #ddd6fe',
                      borderRadius: '7px',
                      padding: '0.6rem 0.75rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      marginTop: '0.15rem'
                    }}
                  >
                    <div style={{ fontSize: 'clamp(0.88rem, 0.5vw + 0.65rem, 1.02rem)', lineHeight: '1.55', color: '#1e293b' }}>
                      <strong>השאלה לדוגמה:</strong> "{step.prompt}"
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => handleSendToChat(step.prompt)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.38rem 0.8rem',
                          borderRadius: '7px',
                          border: 'none',
                          backgroundColor: '#7c3aed',
                          color: '#ffffff',
                          fontSize: '0.82rem',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        <Send size={13} />
                        הכנס לצ'אט המנטור
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Part A: School Identity & Vision (Yellow) */}
      <div
        style={{
          border: '1.5px solid #facc15',
          borderRight: '6px solid #ca8a04',
          borderRadius: '10px',
          backgroundColor: '#fefce8',
          overflow: 'hidden'
        }}
      >
        <button
          type="button"
          onClick={() => setIsSchoolOpen((prev) => !prev)}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1rem',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'right',
            color: '#854d0e'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={18} color="#ca8a04" />
            <span style={{ fontWeight: '700', fontSize: 'clamp(0.98rem, 0.8vw + 0.6rem, 1.14rem)' }}>
              {p.title}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: '#a16207', fontWeight: '700' }}>
            <span>{isSchoolOpen ? 'הסתר' : 'הצג פרטים'}</span>
            {isSchoolOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {isSchoolOpen && (
          <div
            style={{
              padding: '0 1rem 1rem 1rem',
              borderTop: '1px solid #fde047',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              fontSize: 'clamp(0.9rem, 0.5vw + 0.65rem, 1.04rem)',
              lineHeight: '1.65',
              color: '#1e293b',
              paddingTop: '0.75rem'
            }}
          >
            <div style={{ fontWeight: '700', color: '#0f172a' }}>{p.schoolName}</div>
            <div><strong>משפט החזון:</strong> {p.visionStatement}</div>
            <div><strong>הצהרת החזון ("ההווה העתידי", 2030):</strong> {p.visionDeclaration}</div>
            <div><strong>ייחודיות והצעת ערך:</strong> {p.uniqueness}</div>
            <div><strong>ערכים ומבחן הוויתור:</strong> {p.valuesAndSacrifices}</div>
            <div><strong>תימה 1 (ניהולית - בהובלת ההנהלה):</strong> {p.theme1}</div>
            <div><strong>תימה 2 (חינוכית-ארגונית - בהובלת יחידת האיכות):</strong> {p.theme2}</div>
          </div>
        )}
      </div>

      {/* Collapsible Part B: Role Exercises (Blue) */}
      <div
        style={{
          border: '1.5px solid #60a5fa',
          borderRight: '6px solid #2563eb',
          borderRadius: '10px',
          backgroundColor: '#eff6ff',
          overflow: 'hidden'
        }}
      >
        <button
          type="button"
          onClick={() => setIsExercisesOpen((prev) => !prev)}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1rem',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'right',
            color: '#1e3a8a'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Compass size={18} color="#2563eb" />
            <span style={{ fontWeight: '700', fontSize: 'clamp(0.98rem, 0.8vw + 0.6rem, 1.14rem)' }}>
              {roleData.sectionTitle}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: '#2563eb', fontWeight: '700' }}>
            <span>{isExercisesOpen ? 'הסתר' : 'הצג תרגילים'}</span>
            {isExercisesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {isExercisesOpen && (
          <div
            style={{
              padding: '0.75rem 1rem 1rem 1rem',
              borderTop: '1px solid #bfdbfe',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem'
            }}
          >
            {roleData.exercises.map((ex, idx) => {
              const exThemes = [
                { bg: '#f0fdf4', border: '#34d399', accent: '#059669', title: '#065f46' },
                { bg: '#fefce8', border: '#facc15', accent: '#ca8a04', title: '#854d0e' },
                { bg: '#eff6ff', border: '#60a5fa', accent: '#2563eb', title: '#1e3a8a' }
              ];
              const theme = exThemes[idx % exThemes.length];
              return (
          <div
            key={ex.id}
            style={{
              border: `1.5px solid ${theme.border}`,
              borderRight: `6px solid ${theme.accent}`,
              borderRadius: '10px',
              padding: '1rem',
              backgroundColor: theme.bg,
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem'
            }}
          >
            <div style={{ fontWeight: '700', fontSize: 'clamp(1rem, 0.7vw + 0.65rem, 1.15rem)', color: theme.title }}>
              {ex.title}
            </div>

            {ex.challenge && (
              <div style={{ fontSize: 'clamp(0.9rem, 0.5vw + 0.65rem, 1.05rem)', lineHeight: '1.6', color: '#334155' }}>
                <strong>האתגר בשטח:</strong> {ex.challenge}
              </div>
            )}

            {ex.prompt && (
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem'
                }}
              >
                <div style={{ fontSize: 'clamp(0.84rem, 0.4vw + 0.65rem, 0.96rem)', fontWeight: '700', color: '#475569' }}>
                  הקישו על "הכנס לצ'אט המנטור" לשליחה:
                </div>
                <div style={{ fontSize: 'clamp(0.9rem, 0.5vw + 0.65rem, 1.05rem)', lineHeight: '1.6', color: '#0f172a' }}>
                  "{ex.prompt}"
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => handleSendToChat(ex.prompt)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.42rem 0.85rem',
                      borderRadius: '7px',
                      border: 'none',
                      backgroundColor: '#4f46e5',
                      color: '#ffffff',
                      fontSize: '0.84rem',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    <Send size={14} />
                    הכנס לצ'אט המנטור
                  </button>
                </div>
              </div>
            )}

            {ex.note && (
              <div
                style={{
                  fontSize: 'clamp(0.88rem, 0.5vw + 0.65rem, 1.03rem)',
                  lineHeight: '1.6',
                  color: '#334155',
                  backgroundColor: '#fefce8',
                  border: '1px solid #fef08a',
                  borderRadius: '8px',
                  padding: '0.6rem 0.75rem'
                }}
              >
                <strong>{ex.noteLabel || 'מה בודקים'}:</strong> {ex.note}
              </div>
            )}

            {ex.toolAction && (
              <div>
                <button
                  type="button"
                  onClick={() => handleOpenTool(ex.toolAction)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.9rem',
                    borderRadius: '7px',
                    border: '1px solid #7c3aed',
                    backgroundColor: '#f5f3ff',
                    color: '#6d28d9',
                    fontSize: '0.84rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {ex.toolAction.type === 'route' ? <Sparkles size={14} /> : <Compass size={14} />}
                  {ex.toolAction.label}
                </button>
              </div>
            )}
          </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
