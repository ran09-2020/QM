import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { X, Loader2, AlertTriangle, Trash2, ArchiveRestore, Archive, ChevronDown, Pencil } from 'lucide-react';
import { useSchool } from '../contexts/SchoolContext';

export default function SettingsModal({ session, onClose }) {
  const metadata = session?.user?.user_metadata || {};
  const { schools, deleteSchool, archiveSchool, unarchiveSchool, renameSchool, role: schoolRole } = useSchool();
  const [userGender, setUserGender] = useState(metadata.user_gender || 'male');
  const [mentorGender, setMentorGender] = useState(metadata.mentor_gender || 'male');
  const [userRole, setUserRole] = useState(metadata.user_role || 'principal');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [showDangerZone, setShowDangerZone] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(schoolRole === 'admin');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const email = session?.user?.email;
    if (!email) return;
    supabase.rpc('get_allowed_role', { check_email: email.toLowerCase().trim() })
      .then(({ data }) => {
        if (data === 'super_admin') setIsSuperAdmin(true);
      });
  }, [session?.user?.email]);

  const handleSave = async () => {
    setMsg('');
    const wantsPasswordChange = Boolean(currentPassword || newPassword || confirmPassword);

    if (wantsPasswordChange) {
      if (!currentPassword) {
        setMsg('שגיאה: יש להזין את הסיסמה הנוכחית כדי לשנות סיסמה.');
        return;
      }
      if (newPassword.length < 6) {
        setMsg('שגיאה: הסיסמה החדשה חייבת להכיל לפחות 6 תווים.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setMsg('שגיאה: אימות הסיסמה החדשה אינו תואם.');
        return;
      }
    }

    setLoading(true);

    if (wantsPasswordChange) {
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: session?.user?.email,
        password: currentPassword
      });
      if (verifyErr) {
        setLoading(false);
        setMsg('שגיאה: הסיסמה הנוכחית שגויה.');
        return;
      }
    }

    const updateData = isSuperAdmin
      ? { user_gender: userGender, mentor_gender: mentorGender, user_role: userRole }
      : { user_gender: userGender, mentor_gender: mentorGender };
    const updatePayload = wantsPasswordChange
      ? { password: newPassword, data: updateData }
      : { data: updateData };
    const { error } = await supabase.auth.updateUser(updatePayload);
    
    // Force refresh the session locally to ensure it's written to localStorage
    await supabase.auth.refreshSession();
    
    setLoading(false);
    
    if (error) {
      setMsg('שגיאה בשמירה. נסה שוב.');
    } else {
      // Clear session storage so that the initial greeting messages get regenerated with the new gender
      sessionStorage.removeItem('reg_messages');
      sessionStorage.removeItem('sim_messages');
      sessionStorage.removeItem('gemini_chatHistory');
      sessionStorage.removeItem('gemini_simulationHistory');
      sessionStorage.removeItem('sim_cluster_title');

      setMsg('ההגדרות נשמרו בהצלחה! מרענן...');
      setTimeout(() => {
        onClose();
        window.location.reload();
      }, 1500);
    }
  };

  return (
    <div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div style={{background:'white', padding:'1.5rem 2rem', borderRadius:'24px', width:'400px', maxWidth:'90%', position:'relative', direction:'rtl'}}>
        <button onClick={onClose} style={{position:'absolute', top:'1.5rem', left:'1.5rem', background:'none', border:'none', cursor:'pointer'}}><X size={24} color="#64748b"/></button>
        
        <h2 style={{marginBottom:'1rem', color:'#1e293b'}}>הגדרות התאמה אישית</h2>
        
        <div style={{marginBottom:'1rem', textAlign:'right'}}>
          <label style={{display:'block', marginBottom:'0.5rem', fontWeight:'600', color:'#475569'}}>צורת הפנייה אליך (מין המשתמש/ת)</label>
          <select value={userGender} onChange={e => setUserGender(e.target.value)} style={{width:'100%', height:'40px', boxSizing:'border-box', padding:'0 0.75rem', borderRadius:'12px', border:'1px solid #cbd5e1', fontFamily:'inherit', fontSize:'1rem'}}>
            <option value="male">לשון זכר</option>
            <option value="female">לשון נקבה</option>
          </select>
        </div>

        <div style={{marginBottom:'1rem', textAlign:'right'}}>
          <label style={{display:'block', marginBottom:'0.5rem', fontWeight:'600', color:'#475569'}}>תפקיד במערכת</label>
          {isSuperAdmin ? (
            <select value={userRole} onChange={e => setUserRole(e.target.value)} style={{width:'100%', height:'40px', boxSizing:'border-box', padding:'0 0.75rem', borderRadius:'12px', border:'1px solid #cbd5e1', fontFamily:'inherit', fontSize:'1rem', background: '#f8fafc'}}>
              <option value="principal">מנהל/ת בית ספר</option>
              <option value="quality_coordinator">רכז/ת איכות</option>
              <option value="mentor">מנחה (מלווה בית ספרי)</option>
            </select>
          ) : (
            <div style={{width:'100%', minHeight:'40px', boxSizing:'border-box', padding:'0.5rem 0.75rem', borderRadius:'12px', border:'1px solid #e2e8f0', background:'#f1f5f9', color:'#475569', fontSize:'0.95rem', fontWeight:'600', display:'flex', alignItems:'center'}}>
              {schoolRole === 'quality_coordinator'
                ? 'רכז/ת איכות'
                : schoolRole === 'mentor'
                ? 'מנחה (מלווה בית ספרי)'
                : 'מנהל/ת בית ספר'}
            </div>
          )}
        </div>

        <div style={{marginBottom:'1rem', textAlign:'right'}}>
          <label style={{display:'block', marginBottom:'0.5rem', fontWeight:'600', color:'#475569'}}>דמות המנטור (AI)</label>
          <select value={mentorGender} onChange={e => setMentorGender(e.target.value)} style={{width:'100%', height:'40px', boxSizing:'border-box', padding:'0 0.75rem', borderRadius:'12px', border:'1px solid #cbd5e1', fontFamily:'inherit', fontSize:'1rem'}}>
            <option value="male">מנטור (יועץ זכר)</option>
            <option value="female">מנטורית (יועצת נקבה)</option>
          </select>
        </div>

        <div style={{marginBottom:'1.25rem', textAlign:'right'}}>
          <details style={{ margin: 0, padding: 0, background: '#f8fafc', borderRadius: '12px', border: '1px solid #cbd5e1', overflow: 'hidden' }}>
            <summary style={{ height:'38px', boxSizing:'border-box', padding: '0 0.75rem', fontSize: '0.95rem', fontFamily: 'inherit', fontWeight: '600', color: '#334155', cursor: 'pointer', outline: 'none', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="settings-accordion-summary">
              <span>שינוי סיסמה (אופציונלי)</span>
              <ChevronDown size={18} />
            </summary>
            <div style={{ padding: '0.75rem', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="סיסמה נוכחית"
                dir="ltr"
                style={{width:'100%', height:'36px', boxSizing:'border-box', padding:'0 0.65rem', borderRadius:'8px', border:'1px solid #cbd5e1', fontFamily:'inherit', fontSize:'0.9rem'}}
              />
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="סיסמה חדשה (לפחות 6 תווים)"
                dir="ltr"
                style={{width:'100%', height:'36px', boxSizing:'border-box', padding:'0 0.65rem', borderRadius:'8px', border:'1px solid #cbd5e1', fontFamily:'inherit', fontSize:'0.9rem'}}
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="אימות סיסמה חדשה"
                dir="ltr"
                style={{width:'100%', height:'36px', boxSizing:'border-box', padding:'0 0.65rem', borderRadius:'8px', border:'1px solid #cbd5e1', fontFamily:'inherit', fontSize:'0.9rem'}}
              />
            </div>
          </details>
        </div>

        {msg && <p style={{color: msg.includes('שגיאה') ? '#ef4444' : '#166534', marginBottom:'1rem', fontSize:'0.9rem', textAlign:'center', fontWeight:'600'}}>{msg}</p>}

        
        {schoolRole === 'mentor' && (
          <div style={{marginBottom:'1.5rem', textAlign:'right'}}>
            <details style={{ margin: 0, padding: 0, background: '#f8fafc', borderRadius: '12px', border: '1px solid #cbd5e1', overflow: 'hidden' }}>
              <summary style={{ height:'38px', boxSizing:'border-box', padding: '0 0.75rem', fontSize: '1rem', fontFamily: 'inherit', fontWeight: 'normal', color: '#000', cursor: 'pointer', outline: 'none', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="settings-accordion-summary">
                <span>ניהול בתי ספר וארכיון</span>
                <ChevronDown size={18} />
              </summary>
              <div style={{ padding: '0 1rem 1rem 1rem', maxHeight: '110px', overflowY: 'auto', borderTop: '1px solid #e2e8f0' }}>
                {schools.filter(s => !s.is_neutral).length === 0 ? (
                  <div style={{fontSize: '0.9rem', color: '#94a3b8', textAlign: 'center'}}>אין בתי ספר.</div>
                ) : (
                  schools.filter(s => !s.is_neutral).map(school => {
                    const isArchived = school.name?.startsWith('[ארכיון]');
                    return (
                      <div key={school.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid #e2e8f0'}}>
                        <span style={{fontSize: '0.9rem', color: isArchived ? '#94a3b8' : '#334155', fontWeight: isArchived ? '400' : '500'}}>{school.name}</span>
                        <div style={{display: 'flex', gap: '0.5rem'}}>
                          <button
                            onClick={() => {
                              const currentBase = isArchived ? school.name.replace(/^\[ארכיון\]\s*/, '') : school.name;
                              const nextInput = window.prompt('הזן שם חדש לבית הספר:', currentBase);
                              if (nextInput === null) return;
                              const trimmed = nextInput.trim();
                              if (!trimmed || trimmed === currentBase) return;
                              const finalName = isArchived ? `[ארכיון] ${trimmed}` : trimmed;
                              renameSchool(school.id, finalName).then(success => {
                                if (success) setMsg('שם בית הספר עודכן בהצלחה.');
                                else setMsg('שגיאה בעדכון שם בית הספר.');
                              });
                            }}
                            style={{background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: '0.2rem'}}
                            title="שנה שם"
                          ><Pencil size={16}/></button>
                          {isArchived ? (
                            <button 
                              onClick={() => unarchiveSchool(school)}
                              style={{background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', padding: '0.2rem'}}
                              title="שחזר לפעילות"
                            ><ArchiveRestore size={16}/></button>
                          ) : (
                            <button 
                              onClick={() => archiveSchool(school)}
                              style={{background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.2rem'}}
                              title="העבר לארכיון"
                            ><Archive size={16}/></button>
                          )}
                          <button 
                            onClick={() => {
                              if (window.confirm(`האם למחוק סופית את "${school.name}" ממסד הנתונים? פעולה זו אינה הפיכה.`)) {
                                deleteSchool(school.id).then(success => {
                                  if (!success) setMsg('שגיאה במחיקה: כנראה שיש לבית הספר סיכומים מקושרים בארכיון שמונעים מחיקה.');
                                });
                              }
                            }}
                            style={{background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.2rem'}}
                            title="מחק לצמיתות"
                          ><Trash2 size={16}/></button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </details>
          </div>
        )}

        {!showDangerZone ? (
          <button 
            onClick={() => setShowDangerZone(true)}
            style={{width:'100%', padding:'0.5rem', borderRadius:'8px', background:'transparent', color:'#ef4444', border:'1px solid #fca5a5', fontWeight:'500', fontSize:'0.85rem', cursor:'pointer', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'}}
          >
            <AlertTriangle size={14} /> אפשרויות איפוס (אזור סכנה)
          </button>
        ) : (
          <div style={{ padding: '0.75rem', background: '#fee2e2', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #fca5a5' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <button onClick={() => setShowDangerZone(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#b91c1c' }}><X size={16} /></button>
              <h3 style={{ fontSize: '1rem', color: '#b91c1c', margin: 0 }}>אזור סכנה</h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#991b1b', marginBottom: '1rem', textAlign: 'right' }}>
              מחיקת כל נתוני ההיסטוריה והסטטיסטיקות מלוח הבקרה שלך (איפוס ה"מצפן"). פעולה זו לא תמחק את המשימות הפתוחות שלך.
            </p>
            <button 
              onClick={async () => {
                if (window.confirm('האם אתה בטוח שברצונך לאפס את כל הסטטיסטיקות שלך? פעולה זו בלתי הפיכה.')) {
                  setLoading(true);
                  
                  // Set a reset timestamp in metadata to filter out old stats on the frontend
                  const resetTime = new Date().toISOString();
                  const { error: metaError } = await supabase.auth.updateUser({
                    data: { dashboard_reset_time: resetTime }
                  });
                  await supabase.auth.refreshSession();
                  
                  // Attempt to delete from db as well (might silently fail due to RLS, but metadata will save us)
                  await supabase.from('user_stats').delete().eq('user_id', session.user.id);
                  
                  setLoading(false);
                  if (metaError) {
                    setMsg('שגיאה באיפוס: ' + metaError.message);
                  } else {
                    setMsg('הסטטיסטיקות אופסו בהצלחה!');
                    setTimeout(() => window.location.reload(), 1500);
                  }
                }
              }}
              disabled={loading}
              style={{width:'100%', padding:'0.5rem', borderRadius:'8px', background:'white', color:'#b91c1c', border:'1px solid #b91c1c', fontWeight:'600', fontSize:'0.95rem', cursor:'pointer'}}
            >
              איפוס נתוני לוח הבקרה
            </button>
          </div>
        )}

        <button onClick={handleSave} disabled={loading} style={{width:'100%', padding:'1rem', borderRadius:'12px', background:'var(--accent-color)', color:'white', border:'none', fontWeight:'600', fontSize:'1.1rem', cursor:'pointer', display:'flex', justifyContent:'center'}}>
          {loading ? <Loader2 className="animate-spin" size={24}/> : 'שמור הגדרות'}
        </button>
        
        <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', marginTop: '1rem', direction: 'ltr' }}>
          Model: gemini-flash-latest
        </div>
      </div>
    </div>
  );
}
