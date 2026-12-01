import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Layers, Map, MessageSquare, Sparkles } from 'lucide-react';

export default function VisionStations() {
  const navigate = useNavigate();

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

  const handleGoToMentor = () => {
    navigate('/');
  };

  return (
    <div className="vision-page-scroll">
      <div style={{ maxWidth: '980px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '0.75rem', borderRadius: '14px', display: 'flex' }}>
              <Compass size={26} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 1.5vw + 0.45rem, 18pt)', color: '#0f172a' }}>
                תחנות התרגול: חזון שקורא לפעולה
              </h1>
              <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
                בחרו תחנה כדי לתרגל את 5 רכיבי החזון והטמעת 2 התימות
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/vision-demo')}
              style={{
                backgroundColor: 'white',
                border: '1px solid #cbd5e1',
                color: '#334155',
                padding: '0.55rem 1.1rem',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.92rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <ArrowRight size={16} /> חזרה לעמוד ההסבר
            </button>
            <button
              onClick={() => navigate('/')}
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
            <div style={{ fontWeight: '700', fontSize: '1.02rem', color: '#0f172a' }}>
              מוכנים לבדוק את החזון של בית הספר שלכם?
            </div>
            <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
              חזרו לצ'אט עם המנטור כדי לבחון את 5 הרכיבים ולחלץ את 2 התימות שלכם.
            </div>
          </div>
          <button
            onClick={handleGoToMentor}
            style={{
              backgroundColor: '#1e3a8a',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '0.7rem 1.35rem',
              fontWeight: '600',
              fontSize: '0.95rem',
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
