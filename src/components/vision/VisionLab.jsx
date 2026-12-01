import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pointer, CheckCircle, AlertCircle, X, RefreshCw, ArrowLeft } from 'lucide-react';

const LAB_SCENARIOS = [
  {
    id: 'community-research',
    title: 'תרחיש 1: בית ספר חוקר וקהילתי',
    bank: [
      { id: 's1-3', type: 'uniqueness', text: 'מסלול "עיר ככיתה" השבועי – שליש מיום הלימודים מתקיים במרחב הקהילתי עם שותפים.' },
      { id: 's1-6', type: 'trap', text: 'בית הספר ישאף להעניק חינוך איכותי ומגוון מגמות לכל התלמידים.', trapReason: 'זו מלכודת כפולה: ניסוח בלשון עתיד/שאיפה ("ישאף") וגם משפט גנרי שמתאים לכל מוסד.' },
      { id: 's1-1', type: 'sentence', text: 'בית חינוך אופק מצמיח לומדים סקרנים ההופכים ידע למעורבות קהילתית משפיעה.' },
      { id: 's1-5', type: 'mission', text: 'הסדרת מערכת שעות גמישה ומנגנון בקרה חודשי לשותפויות בהובלת ההנהלה.' },
      { id: 's1-2', type: 'statement', text: 'בבית חינוך אופק, התלמידים יוזמים מחקרים בשיתוף ארגוני העיר והמורים מלווים אותם כמנחים.' },
      { id: 's1-7', type: 'trap', text: 'רכישת 45 מחשבים ניידים למעבדת המדעים עד חודש נובמבר.', trapReason: 'זו תשומה/רכש טכני (Input), ולא רכיב חזון או תוצאה ארוכת טווח.' },
      { id: 's1-4', type: 'values', text: 'בכל שיעור מוקדשות 15 דקות לשאילת שאלות תלמידים, ומוותרים על הכתבת סיכומים.' }
    ]
  },
  {
    id: 'belonging-climate',
    title: 'תרחיש 2: אקלים מיטיב ושייכות',
    bank: [
      { id: 's2-4', type: 'values', text: 'מוותרים על טקסי מצטיינים תחרותיים ועוברים להוקרה על תרומה ותהליך.' },
      { id: 's2-6', type: 'trap', text: 'נשתדל לשפר את האקלים החברתי ולקיים ימי גיבוש כשיתאפשר.', trapReason: 'ניסוח בלשון שאיפה עתידית ("נשתדל") ללא התחייבות לתוצאה או שגרה.' },
      { id: 's2-2', type: 'statement', text: 'בבית חינוך אלון, כל תלמיד ומורה שותפים בקבלת החלטות כיתתיות, והשיח המכבד מורגש בכל מסדרון.' },
      { id: 's2-5', type: 'mission', text: 'צמצום אירועי האלימות והעלאת מדד השייכות באמצעות מעגלי שיח בהובלת יחידת האיכות.' },
      { id: 's2-1', type: 'sentence', text: 'בית חינוך אלון מטפח קהילה בטוחה שבה כל תלמיד הוא שותף נחוץ ומשמעותי.' },
      { id: 's2-7', type: 'trap', text: 'קיום 2 ימי שיא חגיגיים בשנה בהשתתפות ההורים.', trapReason: 'אירועי שיא בלבד אינם מייצרים ייחודיות בשגרת הלמידה.' },
      { id: 's2-3', type: 'uniqueness', text: 'מודל "מעגל בוקר מוסדי" ושגרות גישור בהובלת תלמידים המשולבים בכל שכבות הגיל.' }
    ]
  },
  {
    id: 'staff-excellence',
    title: 'תרחיש 3: צמיחת צוות ולמידה עצמאית',
    bank: [
      { id: 's3-2', type: 'statement', text: 'בבית חינוך נגה, הצוות לומד בקהילות מקצועיות מדי שבוע והתלמידים מנהלים את יעדי הלמידה שלהם.' },
      { id: 's3-7', type: 'trap', text: 'שליחת כל המורים להשתלמות של 30 שעות במשרד החינוך.', trapReason: 'זו פעולה/תשומה של הכשרה, ולא רכיב של חזון או תוצאה בלמידה.' },
      { id: 's3-4', type: 'values', text: 'כל מורה משתף בישיבת הצוות טעות או ניסוי שלא הצליח כלמידה ארגונית.' },
      { id: 's3-1', type: 'sentence', text: 'בית חינוך נגה מוביל תרבות של לומדים עצמאיים וצוות חוקר המתפתח בהתמדה.' },
      { id: 's3-6', type: 'trap', text: 'בית הספר יהווה מופת למצוינות פדגוגית וערכית במחוז.', trapReason: 'ניסוח בלשון עתיד ("יהווה") וסיסמה כללית ללא מובחנות.' },
      { id: 's3-3', type: 'uniqueness', text: 'תיק התפתחות אישי דיגיטלי ושיחות משוב דו-חודשיות שמחליפות את תעודות הציונים המסורתיות.' },
      { id: 's3-5', type: 'mission', text: 'מיפוי כישורי הצוות ובניית תוכנית חניכה מובנית למורים חדשים בהובלת ההנהלה.' }
    ]
  }
];

const createEmptyZones = () => ({
  sentence: { title: '1. משפט חזון (חד ולא גנרי)', items: [] },
  statement: { title: '2. הצהרת חזון ("ההווה העתידי" בלשון הווה)', items: [] },
  uniqueness: { title: '3. ייחודיות והצעת ערך בשגרה', items: [] },
  values: { title: '4. ערך + התנהגות נצפית / מבחן הוויתור', items: [] },
  mission: { title: '5. משימת חזון / תימה להטמעה', items: [] },
  trap: { title: '⚠️ מלכודת ניסוח (שאיפה / תשומה / גנרי)', items: [] }
});

export default function VisionLab() {
  const navigate = useNavigate();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [bank, setBank] = useState(() => LAB_SCENARIOS[0].bank);
  const [zones, setZones] = useState(createEmptyZones);
  const [selectedItem, setSelectedItem] = useState(null);
  const [feedback, setFeedback] = useState({ text: '', isError: false });

  const handleNextScenario = () => {
    const nextIdx = (scenarioIdx + 1) % LAB_SCENARIOS.length;
    setScenarioIdx(nextIdx);
    setBank(LAB_SCENARIOS[nextIdx].bank);
    setZones(createEmptyZones());
    setSelectedItem(null);
    setFeedback({ text: '', isError: false });
  };

  const getGuidingFeedback = (targetZone, item) => {
    if (item.type === 'trap') {
      return `שימו לב למלכודת! ${item.trapReason} לכן מקומו של משפט זה הוא בתיבת "מלכודת ניסוח".`;
    }
    switch (targetZone) {
      case 'sentence':
        return 'לא מתאים. "משפט חזון" הוא משפט קצר וחד (1–2 שורות) שמסכם את הייעוד של המוסד. האם המשפט שבחרת הוא תמצית קצרה או פירוט רחב יותר?';
      case 'statement':
        return 'לא מתאים. "הצהרת חזון" מתארת תמונת עתיד חיה ורחבה בלשון הווה ("איך נראים הלומדים והצוות כשהחזון מתממש").';
      case 'uniqueness':
        return 'לא מתאים. "ייחודיות והצעת ערך" מראה את "טביעת האצבע" הייחודית של בית הספר בשגרה השוטפת.';
      case 'values':
        return 'לא מתאים. "ערכי החזון" כוללים התנהגות נצפית בשטח או "מבחן ויתור" (על מה מוותרים).';
      case 'mission':
        return 'לא מתאים. "משימת חזון / תימה" מתרגמת את החזון למטרה אסטרטגית או לתימה בהובלת ההנהלה או יחידת האיכות.';
      case 'trap':
        return 'המשפט שבחרת דווקא תקין! נסה לשבץ אותו באחד מ-5 רכיבי החזון.';
      default:
        return 'נסה לשבץ בתיבה אחרת.';
    }
  };

  const handlePlaceInZone = (zoneKey) => {
    if (!selectedItem) return;
    if (selectedItem.type !== zoneKey) {
      setFeedback({ text: getGuidingFeedback(zoneKey, selectedItem), isError: true });
      setSelectedItem(null);
      return;
    }
    setBank(prev => prev.filter(i => i.id !== selectedItem.id));
    setZones(prev => ({
      ...prev,
      [zoneKey]: { ...prev[zoneKey], items: [...prev[zoneKey].items, selectedItem] }
    }));
    setSelectedItem(null);
    setFeedback({
      text: zoneKey === 'trap' ? `זיהוי מצוין! ${selectedItem.trapReason}` : 'שיבוץ מדויק!',
      isError: false
    });
  };

  const handleRemoveFromZone = (item, zoneKey) => {
    setZones(prev => ({
      ...prev,
      [zoneKey]: { ...prev[zoneKey], items: prev[zoneKey].items.filter(i => i.id !== item.id) }
    }));
    setBank(prev => [...prev, item]);
  };

  const isComplete = bank.length === 0;

  return (
    <div className="vision-page-scroll">
      <div style={{ maxWidth: '1040px', margin: '0 auto', backgroundColor: 'white', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ backgroundColor: '#0f172a', color: 'white', padding: 'clamp(0.9rem, 2.5vw, 1.4rem) clamp(0.9rem, 3vw, 1.75rem)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 1.5vw + 0.45rem, 18pt)' }}>תחנה 2: מעבדת ניסוח ושיבוץ — {LAB_SCENARIOS[scenarioIdx].title}</h1>
            <p style={{ margin: '0.4rem 0 0 0', opacity: 0.9, fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)' }}>
              הוראות: לחצו על כרטיס מבנק המשפטים בצד ימין, ולאחר מכן לחצו על הרכיב המתאים בצד שמאל (כולל תיבת המלכודות!).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={handleNextScenario}
              style={{ backgroundColor: '#2563eb', border: 'none', color: 'white', padding: '0.45rem 0.95rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <RefreshCw size={15} /> תירגול נוסף ({scenarioIdx + 1}/{LAB_SCENARIOS.length})
            </button>
            <button
              onClick={() => navigate('/vision-demo')}
              style={{ backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.5)', color: 'white', padding: '0.4rem 0.85rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              חזרה
            </button>
            <button
              onClick={() => navigate('/')}
              style={{ backgroundColor: 'transparent', border: '1px solid white', color: 'white', padding: '0.4rem 0.85rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              יציאה
            </button>
          </div>
        </div>

        <div style={{ backgroundColor: '#eff6ff', borderBottom: '1px solid #bfdbfe', padding: 'clamp(0.7rem, 2vw, 0.85rem) clamp(0.85rem, 3vw, 1.75rem)', color: '#1e3a8a', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', lineHeight: '1.6' }}>
          <strong>מהות הפעילות:</strong> בפעילות זו נתאמן בזיהוי מדויק של חמשת רכיבי החזון ובאבחנה בין ניסוח איכותי ותוצאתי לבין מלכודות נפוצות (סיסמאות כלליות, ניסוח בלשון עתיד או התמקדות בפעילות במקום בתוצאה) — כדי שנוכל לבנות ולדייק את חזון בית הספר.
        </div>

        {feedback.text && (
          <div
            onClick={() => setFeedback({ text: '', isError: false })}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', direction: 'rtl' }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ backgroundColor: 'white', borderRadius: '16px', maxWidth: '470px', width: '100%', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)', borderTop: `6px solid ${feedback.isError ? '#dc2626' : '#16a34a'}`, position: 'relative', textAlign: 'right' }}
            >
              <button
                onClick={() => setFeedback({ text: '', isError: false })}
                aria-label="סגור"
                style={{ position: 'absolute', top: '1rem', left: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: feedback.isError ? '#b91c1c' : '#15803d' }}>
                {feedback.isError ? <AlertCircle size={22} /> : <CheckCircle size={22} />}
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{feedback.isError ? 'שאלת הכוונה' : 'כל הכבוד!'}</h3>
              </div>
              <p style={{ margin: '0 0 1.25rem 0', fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', lineHeight: '1.6', color: '#334155' }}>{feedback.text}</p>
              <button
                onClick={() => setFeedback({ text: '', isError: false })}
                style={{ width: '100%', padding: '0.7rem 1rem', borderRadius: '10px', border: 'none', backgroundColor: feedback.isError ? '#dc2626' : '#16a34a', color: 'white', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer' }}
              >
                {feedback.isError ? 'הבנתי, אנסה שוב' : 'המשך'}
              </button>
            </div>
          </div>
        )}

        {isComplete && (
          <div style={{ padding: '0.85rem clamp(0.85rem, 3vw, 1.5rem)', backgroundColor: '#f0fdf4', color: '#15803d', borderBottom: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', fontWeight: 'bold' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={20} /> מעולה! זיהית בהצלחה את כל 5 הרכיבים ואת המלכודות.
            </span>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button onClick={handleNextScenario} style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', padding: '0.45rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <RefreshCw size={15} /> תירגול נוסף?
              </button>
              <button onClick={() => navigate('/vision-demo/roadmap')} style={{ backgroundColor: '#1e3a8a', color: 'white', border: 'none', padding: '0.45rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                לתחנה 3: תכנית ההטמעה <ArrowLeft size={15} />
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', padding: 'clamp(0.8rem, 3vw, 1.75rem)', gap: 'clamp(0.9rem, 3vw, 1.75rem)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: 'min(290px, 100%)', backgroundColor: '#f1f5f9', borderRadius: '10px', padding: 'clamp(0.8rem, 2.5vw, 1.25rem)', border: '1px dashed #cbd5e1' }}>
            <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: '#1e293b', borderBottom: '2px solid #cbd5e1', paddingBottom: '0.5rem' }}>
              בנק משפטים לסיווג ({bank.length})
            </h2>
            {bank.length === 0 ? (
              <div style={{ color: '#64748b', textAlign: 'center', padding: '2rem 0' }}>כל המשפטים שובצו!</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {bank.map(item => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      style={{
                        backgroundColor: isSelected ? '#dbeafe' : 'white',
                        border: isSelected ? '2px solid #2563eb' : '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '0.75rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.5rem',
                        userSelect: 'none'
                      }}
                    >
                      <Pointer size={16} color={isSelected ? '#2563eb' : '#94a3b8'} style={{ marginTop: '3px', flexShrink: 0 }} />
                      <span style={{ fontSize: 'clamp(0.95rem, 1.1vw + 0.35rem, 13pt)', color: '#1e293b', fontWeight: isSelected ? '600' : '400', lineHeight: '1.5' }}>
                        {item.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ flex: '1.6', minWidth: 'min(340px, 100%)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {Object.entries(zones).map(([zoneKey, zoneData]) => (
              <div
                key={zoneKey}
                onClick={() => handlePlaceInZone(zoneKey)}
                style={{
                  backgroundColor: zoneKey === 'trap' ? '#fffbeb' : (selectedItem ? '#f8fafc' : 'white'),
                  border: selectedItem
                    ? `2px dashed ${zoneKey === 'trap' ? '#d97706' : '#3b82f6'}`
                    : `1px solid ${zoneKey === 'trap' ? '#fde68a' : '#cbd5e1'}`,
                  borderRadius: '10px',
                  padding: '0.85rem clamp(0.8rem, 2.5vw, 1.25rem)',
                  cursor: selectedItem ? 'pointer' : 'default'
                }}
              >
                <h3 style={{ margin: '0 0 0.6rem 0', fontSize: '0.98rem', color: zoneKey === 'trap' ? '#92400e' : '#0f172a' }}>
                  {zoneData.title}
                </h3>
                {zoneData.items.length === 0 ? (
                  <div style={{ color: '#94a3b8', fontSize: '0.86rem', fontStyle: 'italic' }}>
                    {selectedItem ? 'לחץ כאן כדי לשבץ את המשפט' : 'ממתין לשיבוץ...'}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {zoneData.items.map(item => (
                      <div
                        key={item.id}
                        onClick={(e) => { e.stopPropagation(); handleRemoveFromZone(item, zoneKey); }}
                        title="לחץ להחזרה לבנק"
                        style={{
                          backgroundColor: zoneKey === 'trap' ? '#fef3c7' : '#e0f2fe',
                          border: `1px solid ${zoneKey === 'trap' ? '#fcd34d' : '#bae6fd'}`,
                          borderRadius: '6px',
                          padding: '0.5rem 0.75rem',
                          fontSize: '0.88rem',
                          color: '#0f172a',
                          cursor: 'pointer'
                        }}
                      >
                        {item.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
