import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Users, Layers, Activity, RefreshCw } from 'lucide-react';

const THEME_EXAMPLES = {
  management: {
    label: 'תימה 1: הובלת ההנהלה (תחום ניהולי-ארגוני)',
    examples: [
      {
        school: 'בית חינוך תדהר',
        title: 'בניית שגרות בקרה מבוססות נתונים וניהול שותפויות קהילתיות',
        links: [
          { cluster: 'אשכול 2 – הנהגה ותרבות מצמיחה', detail: 'העצמת דרגי הביניים ומובילי התימה, קבלת החלטות שקופה ומבוססת נתונים.' },
          { cluster: 'אשכול 3 – הון אנושי ושותפויות', detail: 'מיפוי בעלי העניין בעיר ויצירת אמנות שותפות על בסיס ערך הדדי.' },
          { cluster: 'אשכול 4 – ניהול תהליכים', detail: 'הקצאת תקציב ושעות מערכת תומכות, קביעת גאנט ותחנות בקרה תקופתיות.' },
          { cluster: 'אשכול 5 – ניהול תוצאות והשפעה', detail: 'מדידת אחוז ההחלטות המיושמות והשפעת השותפויות על הלומדים ב-3 תחנות מדידה.' }
        ]
      },
      {
        school: 'בית ספר יסודי רימון',
        title: 'פיתוח מנהיגות ביניים והתאמת סביבות הלמידה לשגרה גמישה',
        links: [
          { cluster: 'אשכול 2 – הנהגה ותרבות מצמיחה', detail: 'האצלת סמכויות לרכזות השכבה וניהול ישיבות צוות ממוקדות נתוני תלמידים.' },
          { cluster: 'אשכול 3 – הון אנושי ושותפויות', detail: 'תוכנית חניכה למורות חדשות ושיתוף הורי בית הספר בעיצוב מרחבי הלמידה.' },
          { cluster: 'אשכול 4 – ניהול תהליכים', detail: 'ארגון מחדש של מערכת השעות לשילוב חקר ומרחבים פתוחים בכיתות א\'–ו\'.' },
          { cluster: 'אשכול 5 – ניהול תוצאות והשפעה', detail: 'מעקב אחר ניצול המרחבים החדשים ותחושת המסוגלות של הצוות לאורך השנה.' }
        ]
      },
      {
        school: 'בית חינוך כרמל (כיתות א\'–ח\')',
        title: 'מיסוד תקשורת ארגונית שקופה וניהול משאבים ממוקד לומד',
        links: [
          { cluster: 'אשכול 2 – הנהגה ותרבות מצמיחה', detail: 'שיתוף הצוות בהגדרת סדרי עדיפויות שנתיים ויישום "מבחן הוויתור" בתוכניות.' },
          { cluster: 'אשכול 3 – הון אנושי ושותפויות', detail: 'חיזוק השותפות עם מחלקת החינוך ברשות ועם הנהגת התלמידים.' },
          { cluster: 'אשכול 4 – ניהול תהליכים', detail: 'מיפוי תהליכי קבלת החלטות והפחתת עומס בירוקרטי מיותר מהמחנכים.' },
          { cluster: 'אשכול 5 – ניהול תוצאות והשפעה', detail: 'בחינת הלימת התקציב ושעות ההוראה ליעדי החזון ב-3 נקודות בקרה.' }
        ]
      }
    ]
  },
  quality: {
    label: 'תימה 2: הובלת יחידת האיכות (תחום חינוכי-ארגוני)',
    examples: [
      {
        school: 'בית חינוך תדהר',
        title: 'הטמעת למידת חקר-קהילה רלוונטית כחלק משגרת הלימודים',
        links: [
          { cluster: 'אשכול 2 – הנהגה ותרבות מצמיחה', detail: 'סינרגיה שוטפת בין יחידת האיכות להנהלה, ועידוד התנסויות פדגוגיות מבוקרות.' },
          { cluster: 'אשכול 3 – הון אנושי ושותפויות', detail: 'התאמת הפיתוח המקצועי של המורים להנחיית חקר ושיתוף תלמידים בתכנון.' },
          { cluster: 'אשכול 4 – ניהול תהליכים', detail: 'מיפוי תהליך הלמידה הקהילתית, צוותי שיפור וניהול סיכונים פדגוגיים.' },
          { cluster: 'אשכול 5 – ניהול תוצאות והשפעה', detail: 'הצלבת נתוני הישגים (אובייקטיבי) עם תחושת רלוונטיות ושייכות (סובייקטיבי).' }
        ]
      },
      {
        school: 'בית ספר יסודי רימון',
        title: 'בניית תרבות של שייכות, אקלים מיטיב ומוגנות חברתית',
        links: [
          { cluster: 'אשכול 2 – הנהגה ותרבות מצמיחה', detail: 'הובלת מודל משותף של שיח מצמיח בין הנהלה, מורים ותלמידים.' },
          { cluster: 'אשכול 3 – הון אנושי ושותפויות', detail: 'הכשרת צוותי הכיתות בהנחיית מעגלי שיח ושילוב תלמידים כמגשרים.' },
          { cluster: 'אשכול 4 – ניהול תהליכים', detail: 'קביעת פרוטוקול שבועי למעקב רגשי-חברתי בכל כיתה וזיהוי מוקדם של אתגרים.' },
          { cluster: 'אשכול 5 – ניהול תוצאות והשפעה', detail: 'מדידת ירידה באירועי משמעת ועלייה במדדי השייכות בקרב התלמידים.' }
        ]
      },
      {
        school: 'בית חינוך כרמל (כיתות א\'–ח\')',
        title: 'פיתוח לומד עצמאי באמצעות תיק עבודות ומשוב מעצב',
        links: [
          { cluster: 'אשכול 2 – הנהגה ותרבות מצמיחה', detail: 'יחידת האיכות מובילה קהילות לומדות של מורים להדגמת שיעורי משוב.' },
          { cluster: 'אשכול 3 – הון אנושי ושותפויות', detail: 'שיתוף ההורים בשיחות משוב משולשות של תלמיד-מורה-הורה על תהליכי הלמידה.' },
          { cluster: 'אשכול 4 – ניהול תהליכים', detail: 'בניית מחוונים אחידים ונגישים לתלמידים להערכת התקדמות אישית.' },
          { cluster: 'אשכול 5 – ניהול תוצאות והשפעה', detail: 'בדיקת עלייה ביכולת הרפלקציה והאחריות של תלמידי כיתות ה\'–ח\' ללמידתם.' }
        ]
      }
    ]
  }
};

export default function VisionRoadmap() {
  const navigate = useNavigate();
  const [activeTheme, setActiveTheme] = useState('management');
  const [exampleIdx, setExampleIdx] = useState(0);
  const themeGroup = THEME_EXAMPLES[activeTheme];
  const currentExample = themeGroup.examples[exampleIdx % themeGroup.examples.length];

  const handleSelectTheme = (key) => {
    setActiveTheme(key);
    setExampleIdx(0);
  };

  const handleNextExample = () => {
    setExampleIdx((prev) => (prev + 1) % themeGroup.examples.length);
  };

  return (
    <div className="vision-page-scroll">
      <div style={{ maxWidth: '940px', margin: '0 auto', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ backgroundColor: '#065f46', color: 'white', padding: 'clamp(0.9rem, 2.5vw, 1.4rem) clamp(0.9rem, 3vw, 1.75rem)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 1.5vw + 0.45rem, 18pt)' }}>תחנה 3: ממסמך לתכנית חיה (מפת הדרכים להפצה והטמעה)</h1>
            <p style={{ margin: '0.35rem 0 0 0', opacity: 0.9, fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
              3 צעדי ההמשך לאחר ניסוח 5 רכיבי החזון (מתוך חלק ב' של "מהו חזון")
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/vision-demo')} style={{ backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.6)', color: 'white', padding: '0.4rem 0.9rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
              למסך המיני-קורס
            </button>
            <button onClick={() => navigate('/')} style={{ backgroundColor: 'white', border: 'none', color: '#065f46', padding: '0.4rem 0.9rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}>
              יציאה לצ'אט
            </button>
          </div>
        </div>

        <div style={{ padding: 'clamp(0.85rem, 3vw, 1.75rem)', display: 'flex', flexDirection: 'column', gap: 'clamp(1rem, 2.5vw, 1.5rem)' }}>
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: 'clamp(0.8rem, 2.5vw, 1.25rem)', backgroundColor: '#f8fafc' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#065f46', fontWeight: '700', fontSize: 'clamp(1.02rem, 1.2vw + 0.4rem, 14.5pt)', marginBottom: '0.5rem' }}>
              <Users size={20} /> צעד 1: הפצה ותיווך לבעלי העניין
            </div>
            <p style={{ margin: 0, color: '#334155', lineHeight: '1.6', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
              מציגים את החזון המעודכן לצוות, לתלמידים, להורים ולרשות — ומוודאים שגם מי שלא ישב בצוות הניסוח מבין מה משמעות החזון עבורו בעבודה היומיומית.
            </p>
          </div>

          <div style={{ border: '1px solid #cbd5e1', borderRadius: '12px', padding: 'clamp(0.8rem, 2.5vw, 1.25rem)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#1e3a8a', fontWeight: '700', fontSize: '1.08rem', marginBottom: '0.75rem' }}>
              <Layers size={20} /> צעד 2: חיבור 2 התימות לכל 5 האשכולות (לחצו לצפייה בדוגמה)
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {Object.entries(THEME_EXAMPLES).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => handleSelectTheme(key)}
                    style={{
                      padding: '0.55rem 1rem',
                      borderRadius: '10px',
                      border: activeTheme === key ? '2px solid #1e3a8a' : '1px solid #cbd5e1',
                      backgroundColor: activeTheme === key ? '#1e3a8a' : 'white',
                      color: activeTheme === key ? 'white' : '#334155',
                      fontWeight: '600',
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    {val.label}
                  </button>
                ))}
              </div>
              <button
                onClick={handleNextExample}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.95rem',
                  borderRadius: '10px',
                  border: '1px solid #93c5fd',
                  backgroundColor: '#eff6ff',
                  color: '#1e3a8a',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '0.88rem'
                }}
              >
                <RefreshCw size={15} /> דוגמה נוספת ({exampleIdx + 1}/{themeGroup.examples.length})
              </button>
            </div>

            <div style={{ backgroundColor: '#eff6ff', borderRadius: '10px', padding: '0.85rem 1rem', marginBottom: '1rem', fontWeight: '600', color: '#1e3a8a' }}>
              דוגמה ({currentExample.school}): {currentExample.title}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '0.85rem' }}>
              {currentExample.links.map((item, i) => (
                <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.9rem', backgroundColor: '#f8fafc' }}>
                  <div style={{ fontWeight: '700', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', color: '#0f172a', marginBottom: '0.35rem' }}>{item.cluster}</div>
                  <div style={{ fontSize: 'clamp(0.92rem, 1.05vw + 0.32rem, 12.5pt)', color: '#475569', lineHeight: '1.5' }}>{item.detail}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: 'clamp(0.8rem, 2.5vw, 1.25rem)', backgroundColor: '#f8fafc' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f172a', fontWeight: '700', fontSize: 'clamp(1.02rem, 1.2vw + 0.4rem, 14.5pt)', marginBottom: '0.5rem' }}>
              <Activity size={20} color="#059669" /> צעד 3: בחינה, בקרה ועדכון מתמיד (RADAR)
            </div>
            <p style={{ margin: 0, color: '#334155', lineHeight: '1.6', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
              מקיימים 3 תחנות בקרה (פתיחה, אמצע וסיום) לבחינת מידת מימוש החזון בשטח, מתקנים מסלול על בסיס נתונים (סגירת מעגל RADAR), ומעדכנים את החזון מול מציאות משתנה.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
            <button
              onClick={() => navigate('/vision-demo/lab')}
              style={{ backgroundColor: 'white', border: '1px solid #cbd5e1', color: '#334155', padding: '0.6rem 1.2rem', borderRadius: '10px', cursor: 'pointer', fontWeight: '600' }}
            >
              חזרה למעבדת התרגול
            </button>
            <button
              onClick={() => navigate('/')}
              style={{ backgroundColor: '#065f46', color: 'white', border: 'none', padding: '0.65rem 1.4rem', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <MessageSquare size={18} />
              סיימתי! לבחינת החזון שלי עם המנטור
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
