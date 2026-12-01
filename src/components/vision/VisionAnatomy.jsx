import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

const STEPS = [
  {
    number: '1',
    title: 'משפט חזון (Vision)',
    whatIsIt: 'מסר קצר, חד ומעורר השראה המייצג את התכלית, המהות והמשמעות הקיומית של המוסד החינוכי.',
    whatToDo: [
      'לזקק את הליבה החינוכית למשפט אחד או שניים קליטים שכל מורה, תלמיד והורה יכולים לזכור ולצטט.',
      'לוודא שהמשפט משקף את הרוח הייחודית של המוסד ולא נשמע כמו סיסמה כללית שמתאימה לכל בית ספר.'
    ],
    examples: [
      {
        bad: '"בית ספרנו שואף להעניק חינוך איכותי וערכי לכל תלמיד." (גנרי מדי ובלשון שאיפה)',
        good: '"בית חינוך תדהר מצמיח לומדים חוקרים ויוצרים, ההופכים את אתגרי הקהילה להזדמנויות לעשייה משמעותית."'
      },
      {
        bad: '"אנו רוצים שכל הילדים ירגישו טוב ויצליחו בלימודים." (סיסמה כללית ללא ייחודיות)',
        good: '"בית ספר יסודי רימון מטפח קהילת ילדים סקרנית, שבה כל לומד מגלה את קולו האישי ותורם באחריות לסביבתו."'
      },
      {
        bad: '"בית הספר יקדם מצוינות וערכים בכיתות א\'–ח\'." (לשון עתיד וחסר השראה)',
        good: '"בית חינוך כרמל מחבר בין עומק מחשבתי ללב פתוח, ומצמיח לומדים עצמאיים הפועלים מתוך שייכות ותקווה."'
      }
    ],
    checkTitle: 'מבחן הגנריות',
    checkText: 'אם אפשר להחליף את שם בית הספר בכותרת בכל בית ספר אחר בארץ והמשפט עדיין נשמע אותו דבר — צריך לחדד.'
  },
  {
    number: '2',
    title: 'הצהרת חזון – תמונת העתיד ("ההווה העתידי")',
    whatIsIt: 'תיאור מפורט וחי של תמונת העתיד הרצויה בפועל — כיצד נראים הלומדים, הצוות, הלמידה והמרחב כשהחזון מתממש.',
    whatToDo: [
      'לנסח פסקה בהירה המתארת את התוצאה הסופית בשפה מוחשית — בלשון הווה, כאילו העתיד כבר מתרחש.',
      'לוודא שתמונת העתיד גובשה בשותפות בעלי העניין (הנהלה, מורים, תלמידים, הורים וקהילה) ליצירת מחויבות.'
    ],
    examples: [
      {
        bad: '"בעתיד נרצה שהתלמידים יהיו עצמאיים יותר ושהמורים ישתמשו בשיטות הוראה מגוונות."',
        good: '"בבית חינוך תדהר, הלומדים מובילים תהליכי חקר עצמאיים בקהילה, המורים משמשים כמנטורים ללמידה מותאמת אישית, והמרחבים הפיזיים מזמנים שיתופי פעולה יצירתיים מדי יום."'
      },
      {
        bad: '"נשאף להפוך את חצר בית הספר למקום נעים יותר ולקיים למידה חווייתית."',
        good: '"בבית ספר רימון, תלמידי כיתות א\'–ו\' לומדים במרחבים פתוחים וחוקרים סוגיות מחיי היומיום, וכל מורה מלווה קבוצת לומדים קטנה בשיח אישי קבוע."'
      },
      {
        bad: '"אנו מקווים שתלמידי כיתות ז\'–ח\' יגלו יותר מעורבות חברתית ויוזמה."',
        good: '"בבית חינוך כרמל, תלמידי כיתות ז\'–ח\' מנהלים יוזמות התנדבות שכונתיות כחלק ממערכת השעות, והצוות החינוכי מלווה את צמיחתם האישית והחברתית."'
      }
    ],
    checkTitle: 'למה חזון שקורא לפעולה מחייב ניסוח תוצאתי בלשון הווה?',
    checkText: 'חשיבה תוצאתית (RADAR) היא עיקרון מנחה בתכנית: אם לא הגדרת תוצאות, גם לא יהיה מה לשפר. זה לא בא במקום הגישה התהליכית שמורים אלופים בה (שבה עובדים מהבטן ומהלב), אלא מוסיף עליה שכבה ניהולית: ההנהלה מנהלת את התוצאות ואת הדרכים האפשריות להשגת התוצאות שבית הספר הגדיר לעצמו — וכך החזון קורא לפעולה.'
  },
  {
    number: '3',
    title: 'ייחודיות והצעת ערך חינוכית',
    whatIsIt: 'התפיסה החינוכית המובחנת הנגזרת מהחזון וממאפייני הקהילה, המגדירה במה בית הספר שונה ומהו הערך המוסף לכל לומד.',
    whatToDo: [
      'להגדיר בבירור מהי "טביעת האצבע" החינוכית של המוסד ואיזה ערך מוסף מקבל כל תלמיד.',
      'לוודא שהייחודיות אינה נשארת באירועי שיא בלבד, אלא מתורגמת לשגרת הלמידה ולתרומה לקהילה.'
    ],
    examples: [
      {
        bad: '"יש לנו יום קהילה חגיגי פעם בשנה וחוג תקשורת למצטיינים."',
        good: '"בבית חינוך תדהר, כל תלמיד בכל שכבה לוקח חלק במסלול חקר-קהילה שבועי המחובר לתכנית הלימודים ולצורך אמיתי בעיר."'
      },
      {
        bad: '"אנו מקיימים שבוע בריאות וספורט אחת לשנה בחודש מאי."',
        good: '"בבית ספר רימון, למידת תנועה וטבע שזורה ביומיום: שליש משעות השפה והמדעים מתקיימות בגינה האקולוגית ובמרחב החוץ של בית הספר."'
      },
      {
        bad: '"יש לנו מקהלה ייצוגית המופיעה בטקסי היישוב."',
        good: '"בבית חינוך כרמל, כל תלמיד מכיתה א\' עד ח\' בוחר הרכב יצירה ואומנות שבועי ולומד דרכו מיומנויות הקשבה, שיתוף פעולה והצגה מול קהל."'
      }
    ],
    checkTitle: 'מבחן השגרה',
    checkText: 'האם מזהים את הייחודיות של בית הספר ביום שלישי רגיל בשעה 10:00, ולא רק בטקס סוף שנה?'
  },
  {
    number: '4',
    title: 'ערכי החזון ומבחן הוויתור',
    whatIsIt: 'עקרונות היסוד וכללי ההתנהגות המנחים אותנו בדרך להגשמת החזון: על פי מה אנו חיים ואיך אנו מתנהלים.',
    whatToDo: [
      'לבחור 3–5 ערכי ליבה מרכזיים (למשל: אמון, סקרנות, שייכות, אחריות) ולהגדיר לכל ערך התנהגות נצפית בשיעור, בישיבת צוות ובשיח עם הורים.',
      'להשתמש בערכים כ"מצפן הכרעה" וליישם את "מבחן הוויתור" – על מה מוותרים כי הוא אינו הולם את הערכים.'
    ],
    examples: [
      {
        bad: '"ערכי בית הספר: מצוינות, שייכות וכבוד." (מילים כלליות ללא התנהגות נצפית)',
        good: '"ערך השייכות (התנהגות נצפית): כל ישיבת צוות נפתחת בסבב קול שוויוני, וכל תלמיד משובץ לקבוצת עשייה קבועה. מבחן הוויתור: מבטלים פרסים תחרותיים הפוגעים בלכידות."'
      },
      {
        bad: '"אצלנו מאמינים בסקרנות ובאחריות אישית." (לא ברור איך זה נראה בשטח)',
        good: '"ערך הסקרנות: כל יחידת לימוד נפתחת בשאלות שהתלמידים מנסחים. מבחן הוויתור: מוותרים על מבחני שינון סגורים לטובת הצגת תוצרי חקר."'
      },
      {
        bad: '"ערך הכבוד והאמון חשוב לנו מאוד בקהילת בית הספר."',
        good: '"ערך האמון: תלמידי כיתות ה\'–ח\' שותפים בניסוח תקנון הכיתה ומובילים מעגלי גישור בהפסקות. מבחן הוויתור: מוותרים על מנגנון ענישה אוטומטי ללא שיח בירור."'
      }
    ],
    checkTitle: 'מבחן הוויתור',
    checkText: 'אסטרטגיה וערכים נבחנים כשמוותרים על פעילות או הרגל קיים בגלל חוסר הלימה לחזון.'
  },
  {
    number: '5',
    title: 'משימות החזון (Mission) וחילוץ 2 התימות',
    whatIsIt: 'הגשר שבין החלום למציאות: תרגום הצהרת החזון והערכים למטרות אסטרטגיות ול-2 תימות ממוקדות להטמעה.',
    whatToDo: [
      'לחלץ מתוך הצהרת החזון 5–7 משימות חזון (מטרות אסטרטגיות) בתחומי הליבה הפדגוגי, הארגוני, הרגשי והחברתי-ערכי.',
      'לבחור מתוכן 2 תימות להטמעה ראשונית בשנה הראשונה והשנייה בתכנית (תימה אחת להנהלה ותימה אחת ליחידת האיכות), ולאחריהן להטמיע את שאר התימות לפי הניסיון והשיפורים.'
    ],
    examples: [
      {
        bad: '"נפתח 12 פרויקטים במקביל בכל התחומים כדי להספיק הכול."',
        good: '"תימה 1 (הנהלה): הנהגת מבנה ארגוני ושגרות בקרה מבוססות נתונים. תימה 2 (יחידת האיכות): הטמעת למידת חקר-קהילה בכל שכבות הגיל."'
      },
      {
        bad: '"נקים 8 ועדות מורים שונות ללא קשר ביניהן ונשלח חוזרים להורים."',
        good: '"תימה 1 (הנהלה): בניית מערכת שעות גמישה ושיתופי פעולה עם הרשות והקהילה. תימה 2 (יחידת האיכות): הטמעת פדגוגיה של למידה עצמאית ומשוב מעצב בכיתות א\'–ח\'."'
      },
      {
        bad: '"נעשה השנה גם שיפוץ, גם יום ספורט, גם תגבור וגם העשרה."',
        good: '"תימה 1 (הנהלה): פיתוח מנהיגות ביניים ותרבות עבודה שקופה בצוות. תימה 2 (יחידת האיכות): חיזוק תחושת השייכות והמוגנות החברתית בשגרות בית הספר."'
      }
    ],
    checkTitle: 'מיקוד ב-2 תימות (גרסה 3.1)',
    checkText: 'פיזור משאבים יוצר עומס. בוחרים רק 2 תימות להטמעה ראשונית ומחברים אותן לכל 5 האשכולות.'
  }
];

export default function VisionAnatomy() {
  const navigate = useNavigate();
  const [stepIdx, setStepIdx] = useState(0);
  const [exampleIdx, setExampleIdx] = useState(0);
  const current = STEPS[stepIdx];
  const currentExample = current.examples[exampleIdx % current.examples.length];

  const handleSelectStep = (idx) => {
    setStepIdx(idx);
    setExampleIdx(0);
  };

  const handleNextExample = () => {
    setExampleIdx((prev) => (prev + 1) % current.examples.length);
  };

  return (
    <div className="vision-page-scroll">
      <div style={{ maxWidth: '880px', margin: '0 auto', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ backgroundColor: '#1e3a8a', color: 'white', padding: 'clamp(0.9rem, 2.5vw, 1.4rem) clamp(0.9rem, 3vw, 1.75rem)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 1.5vw + 0.45rem, 18pt)' }}>תחנה 1: אנטומיה של חזון חי (5 הרכיבים)</h1>
            <p style={{ margin: '0.35rem 0 0 0', opacity: 0.9, fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
              רכיב {stepIdx + 1} מתוך {STEPS.length} — ממבנה החזון המוסדי אל 2 התימות
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/vision-demo')}
              style={{ backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.6)', color: 'white', padding: '0.4rem 0.9rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              למסך המיני-קורס
            </button>
            <button
              onClick={() => navigate('/')}
              style={{ backgroundColor: 'white', border: 'none', color: '#1e3a8a', padding: '0.4rem 0.9rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}
            >
              יציאה לצ'אט
            </button>
          </div>
        </div>

        <div style={{ padding: 'clamp(0.85rem, 3vw, 1.75rem)', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
          <h2 style={{ margin: '0 0 0.75rem 0', fontSize: 'clamp(1.1rem, 1.3vw + 0.4rem, 15.5pt)', color: '#0f172a' }}>
            {current.number}. {current.title}
          </h2>

          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: 'clamp(0.75rem, 2.5vw, 1rem) clamp(0.75rem, 2.5vw, 1.25rem)', marginBottom: '1.25rem' }}>
            <div style={{ fontWeight: '700', color: '#1e3a8a', marginBottom: '0.25rem' }}>מה זה?</div>
            <div style={{ color: '#334155', lineHeight: '1.6' }}>{current.whatIsIt}</div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>מה בית הספר נדרש לעשות בשלב זה?</div>
            <ul style={{ margin: 0, paddingRight: '1.25rem', color: '#334155', lineHeight: '1.7' }}>
              {current.whatToDo.map((line, i) => (
                <li key={i} style={{ marginBottom: '0.35rem' }}>{line}</li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontWeight: '700', fontSize: '0.94rem', color: '#334155' }}>
              דוגמה להשוואה ({exampleIdx + 1} מתוך {current.examples.length})
            </span>
            <button
              onClick={handleNextExample}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.4rem 0.9rem',
                borderRadius: '8px',
                border: '1px solid #93c5fd',
                backgroundColor: '#eff6ff',
                color: '#1e3a8a',
                fontWeight: '600',
                fontSize: '0.86rem',
                cursor: 'pointer'
              }}
            >
              <RefreshCw size={14} /> דוגמה נוספת
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: 'clamp(0.75rem, 2.5vw, 1rem)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700', color: '#b91c1c', marginBottom: '0.4rem' }}>
                <AlertTriangle size={18} /> מלכודת נפוצה
              </div>
              <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', color: '#7f1d1d', lineHeight: '1.55' }}>{currentExample.bad}</div>
            </div>

            <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: 'clamp(0.75rem, 2.5vw, 1rem)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700', color: '#15803d', marginBottom: '0.4rem' }}>
                <CheckCircle2 size={18} /> דוגמה תוצאתית נכונה (למה זה עובד?)
              </div>
              <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', color: '#14532d', lineHeight: '1.55' }}>{currentExample.good}</div>
            </div>
          </div>

          <div style={{ backgroundColor: '#eff6ff', borderRight: '5px solid #2563eb', borderRadius: '10px', padding: 'clamp(0.75rem, 2.5vw, 0.9rem) clamp(0.75rem, 2.5vw, 1.15rem)', marginBottom: '1.5rem' }}>
            <div style={{ fontWeight: '700', color: '#1e3a8a', marginBottom: '0.2rem' }}>{current.checkTitle}</div>
            <div style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', color: '#1e293b' }}>{current.checkText}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
            <button
              onClick={() => handleSelectStep(Math.max(0, stepIdx - 1))}
              disabled={stepIdx === 0}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1.2rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: stepIdx === 0 ? '#f1f5f9' : 'white',
                color: stepIdx === 0 ? '#94a3b8' : '#334155',
                cursor: stepIdx === 0 ? 'default' : 'pointer',
                fontWeight: '600'
              }}
            >
              <ArrowRight size={16} /> הקודם
            </button>

            {stepIdx < STEPS.length - 1 ? (
              <button
                onClick={() => handleSelectStep(stepIdx + 1)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.6rem 1.35rem',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#1e3a8a',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                לרכיב הבא <ArrowLeft size={16} />
              </button>
            ) : (
              <button
                onClick={() => navigate('/vision-demo/lab')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.6rem 1.35rem',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#0284c7',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                המשך לתחנה 2: מעבדת תרגול <ArrowLeft size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
