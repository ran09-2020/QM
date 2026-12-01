import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Layers, Map, MessageSquare, Sparkles } from 'lucide-react';

export default function VisionCourseHub() {
  const navigate = useNavigate();
  const [isPrinciplesOpen, setIsPrinciplesOpen] = useState(false);

  const stations = [
    {
      title: 'תחנה 1: אנטומיה של חזון חי',
      subtitle: '5 רכיבי החזון – מהסלוגן למציאות',
      description: 'היכרות שלב-אחר-שלב עם 5 הרכיבים (משפט חזון, הצהרה בלשון הווה, ייחודיות, ערכים ומבחן הוויתור, ומשימות חזון + 2 תימות).',
      path: '/vision-demo/anatomy',
      icon: <Layers size={24} color="#1e3a8a" />,
      bgColor: '#e0e7ff',
      borderColor: '#c7d2fe'
    },
    {
      title: 'תחנה 2: מעבדת ניסוח ושיבוץ',
      subtitle: 'זהה את הרכיב ואת המלכודת',
      description: 'תרגול אינטראקטיבי עם תרחישים מתחלפים: סווג משפטים ל-5 הרכיבים, ואתר מלכודות נפוצות (לשון עתיד, סיסמה גנרית או תשומה).',
      path: '/vision-demo/lab',
      icon: <Sparkles size={24} color="#0284c7" />,
      bgColor: '#e0f2fe',
      borderColor: '#bae6fd'
    },
    {
      title: 'תחנה 3: ממסמך לתכנית חיה',
      subtitle: 'הפצה, חיבור 2 התימות ל-5 האשכולות ובקרת RADAR',
      description: 'איך מפיצים לבעלי העניין, מחברים את תימת ההנהלה ותימת יחידת האיכות לכל 5 האשכולות, ומנהלים תחנות בקרה.',
      path: '/vision-demo/roadmap',
      icon: <Map size={24} color="#059669" />,
      bgColor: '#d1fae5',
      borderColor: '#a7f3d0'
    }
  ];

  return (
    <div className="vision-page-scroll">
      <div style={{ maxWidth: '980px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '0.75rem', borderRadius: '14px', display: 'flex' }}>
              <Compass size={26} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 1.5vw + 0.45rem, 18pt)', color: '#0f172a' }}>
                חזון שקורא לפעולה: ממילים גדולות לתכנית אסטרטגית
              </h1>
              <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
                מיני-קורס מעשי לבניית 5 רכיבי החזון והטמעה ראשונית של 2 תימות
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate(-1)}
            style={{
              backgroundColor: 'white',
              border: '1px solid #cbd5e1',
              color: '#334155',
              padding: '0.55rem 1.1rem',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.92rem'
            }}
          >
            חזרה למרחב התרגול
          </button>
        </div>

        <div style={{
          backgroundColor: 'white',
          border: '1px solid #cbd5e1',
          borderRadius: '14px',
          marginBottom: 'clamp(1rem, 3vw, 1.75rem)',
          overflow: 'hidden',
          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)'
        }}>
          <button
            type="button"
            onClick={() => setIsPrinciplesOpen(prev => !prev)}
            aria-expanded={isPrinciplesOpen}
            style={{
              width: '100%',
              backgroundColor: isPrinciplesOpen ? '#f1f5f9' : '#f8fafc',
              border: 'none',
              padding: 'clamp(0.85rem, 2.5vw, 1.1rem) clamp(0.9rem, 3vw, 1.35rem)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              cursor: 'pointer',
              textAlign: 'right',
              color: '#4a6b48',
              fontFamily: 'inherit',
              fontSize: 'clamp(1rem, 1.2vw + 0.38rem, 14pt)',
              fontWeight: '700'
            }}
          >
            <span style={{ fontSize: '0.85em', flexShrink: 0, transition: 'transform 0.15s ease' }}>
              {isPrinciplesOpen ? '▼' : '◀'}
            </span>
            <span>עיקרון מנחה: חזון קורא לפעולה וחשיבה תוצאתית (RADAR) - הקישו כאן</span>
          </button>

          {isPrinciplesOpen && (
            <div style={{
              padding: 'clamp(0.8rem, 2.5vw, 1.2rem)',
              borderTop: '1px solid #e2e8f0',
              backgroundColor: '#eff6ff',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              color: '#1e293b'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'clamp(0.45rem, 1.5vw, 0.65rem)', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '10px', padding: '0.75rem clamp(0.7rem, 2vw, 1rem)', border: '1px solid #dbeafe' }}>
                <span style={{ backgroundColor: '#1e3a8a', color: 'white', borderRadius: '999px', width: '24px', height: '24px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.82rem', flexShrink: 0, marginTop: '2px' }}>1</span>
                <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', lineHeight: '1.65', color: '#1e293b' }}>
                  <div style={{ fontWeight: '700', color: '#1e3a8a', marginBottom: '0.3rem' }}>
                    מה זה "חזון שקורא לפעולה"?
                  </div>
                  <p style={{ margin: '0 0 0.4rem 0' }}>
                    זוהי הצהרת חזון שממנה נגזרות הפעולות שלנו להשגת התוצאות המצופות לשנים הבאות.
                  </p>
                  <p style={{ margin: '0 0 0.4rem 0' }}>
                    זוהי הצהרה על תמונת העתיד שאנו משרטטים ל 3-5 השנים הבאות.
                  </p>
                  <p style={{ margin: '0 0 0.45rem 0' }}>
                    במודל המצוינות המחוזי, החזון אינו "מסמך לתלייה על הקיר", אלא נקודת המוצא האסטרטגית שממנה נגזרות תימות ומשימות מובילות המכוונת את כלל העשייה הבית ספרית בשאר אשכולות המודל.
                  </p>
                  <div style={{ paddingTop: '0.35rem', borderTop: '1px dashed #cbd5e1', fontStyle: 'italic', color: '#334155' }}>
                    "החזון מגדיר את ההווה העתידי שלנו." — פיטר סנג'י, הארגון הלומד
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'clamp(0.45rem, 1.5vw, 0.65rem)', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: '10px', padding: '0.75rem clamp(0.7rem, 2vw, 1rem)', border: '1px solid #dbeafe' }}>
                <span style={{ backgroundColor: '#0284c7', color: 'white', borderRadius: '999px', width: '24px', height: '24px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.82rem', flexShrink: 0, marginTop: '2px' }}>2</span>
                <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', lineHeight: '1.65', color: '#1e293b' }}>
                  <div style={{ fontWeight: '700', color: '#0369a1', marginBottom: '0.3rem' }}>
                    מה זאת חשיבה תוצאתית ומדוע מנהלים זקוקים לה?
                  </div>
                  <p style={{ margin: '0 0 0.4rem 0' }}>
                    זוהי גישה ניהולית ותכנונית הממקדת את תשומת הלב, המשאבים והפעולות בשינוי או בערך הסופי שרוצים לייצר, ולא בעצם ביצוע הפעולות, התהליכים או המשימות השוטפות.
                  </p>
                  <p style={{ margin: 0 }}>
                    חשיבה תוצאתית מספקת את המצפן (לאן הולכים ואיך נראית הצלחה), ושיפור מתמיד מספק את המנוע (המנגנון שמאפשר לנו לנוע, ללמוד, לתקן מסלול ולהשתכלל בדרך לשם). לפי מתודולוגיית <strong>RADAR</strong>, <em>אם לא הגדרת תוצאות, גם לא יהיה מה לשפר</em>.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'clamp(0.45rem, 1.5vw, 0.65rem)', backgroundColor: '#fffbeb', borderRadius: '10px', padding: '0.75rem clamp(0.7rem, 2vw, 1rem)', border: '1px solid #fde68a', borderRight: '4px solid #d97706' }}>
                <span style={{ backgroundColor: '#d97706', color: 'white', borderRadius: '999px', width: '24px', height: '24px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.82rem', flexShrink: 0, marginTop: '2px' }}>3</span>
                <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', lineHeight: '1.65', color: '#78350f' }}>
                  <strong style={{ color: '#b45309' }}>חשוב: </strong>
                  הגישה התוצאתית <strong>אינה באה במקום</strong> הגישה התהליכית שמורים מצטיינים בה — מורים חייבים להתלהב ולעבוד מהבטן ומהלב. היא משלימה אותה כשכבה ניהולית.
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 'clamp(0.85rem, 2.5vw, 1.25rem)', marginBottom: 'clamp(1.25rem, 3vw, 2rem)' }}>
          {stations.map((station, idx) => (
            <div
              key={idx}
              onClick={() => navigate(station.path)}
              style={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: 'clamp(0.95rem, 2.5vw, 1.4rem)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                transition: 'transform 0.18s ease, box-shadow 0.18s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 18px -4px rgba(0, 0, 0, 0.1)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)';
              }}
            >
              <div style={{
                backgroundColor: station.bgColor,
                border: `1px solid ${station.borderColor}`,
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
              }}>
                {station.icon}
              </div>
              <h2 style={{ margin: '0 0 0.25rem 0', fontSize: 'clamp(1.05rem, 1.25vw + 0.4rem, 15pt)', fontWeight: '700', color: '#0f172a' }}>
                {station.title}
              </h2>
              <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.38rem, 13pt)', fontWeight: '600', color: '#2563eb', marginBottom: '0.6rem' }}>
                {station.subtitle}
              </div>
              <p style={{ margin: 0, fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', color: '#475569', lineHeight: '1.6' }}>
                {station.description}
              </p>
              <div style={{ marginTop: 'auto', paddingTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#1e3a8a', fontWeight: '600', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
                כניסה לתחנה <ArrowLeft size={16} />
              </div>
            </div>
          ))}
        </div>

        <div style={{
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: 'clamp(0.9rem, 2.5vw, 1.25rem) clamp(0.9rem, 3vw, 1.5rem)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <div style={{ fontWeight: '700', fontSize: 'clamp(1.02rem, 1.2vw + 0.4rem, 14.5pt)', color: '#0f172a' }}>
              מוכנים לבדוק את החזון של בית הספר שלכם?
            </div>
            <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', color: '#64748b' }}>
              חזרו לצ'אט עם המנטור כדי לבחון את 5 הרכיבים ולחלץ את 2 התימות שלכם.
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            style={{
              backgroundColor: '#1e3a8a',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '0.75rem 1.5rem',
              fontWeight: '600',
              fontSize: '0.98rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <MessageSquare size={18} />
            מעבר לצ'אט עם המנטור
          </button>
        </div>
      </div>
    </div>
  );
}
