import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Loader2, Navigation, ArrowRight } from 'lucide-react';

const mapAllowedRoleToUserRole = (allowedRole) => {
  if (allowedRole === 'instructor' || allowedRole === 'mentor') return 'mentor';
  if (allowedRole === 'quality_coordinator' || allowedRole === 'staff') return 'quality_coordinator';
  return 'principal';
};

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('email'); // 'email', 'login', 'signup'
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [userGender, setUserGender] = useState('male');
  const [mentorGender, setMentorGender] = useState('male');
  const [selectedUserRole, setSelectedUserRole] = useState('principal');
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleEmailCheck = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // 1. Check if user already has an account
      const { data: isRegistered, error: regError } = await supabase.rpc('is_user_registered', { check_email: email.toLowerCase().trim() });
      
      if (regError) {
        // Fallback for dev if SQL is not run
        if (regError.message.includes('Could not find the function')) {
           throw new Error('חסרות פונקציות בבסיס הנתונים (יש להריץ את סקריפט ה-SQL).');
        }
        throw regError;
      }

      if (isRegistered) {
        // User exists -> go to login
        setStep('login');
      } else {
        // User does not exist -> check if they are allowed to sign up
        const { data: isAllowed, error: allowError } = await supabase.rpc('is_email_allowed', { check_email: email.toLowerCase().trim() });
        if (allowError) throw allowError;

        if (isAllowed) {
          const { data: roleData } = await supabase.rpc('get_allowed_role', { check_email: email.toLowerCase().trim() });
          setSelectedUserRole(mapAllowedRoleToUserRole(roleData));
          setStep('signup');
        } else {
          throw new Error('אימייל זה אינו מורשה להירשם למערכת. אנא פנה להנהלת התכנית לקבלת גישה.');
        }
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'אירעה שגיאה. נסה שוב.' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password,
      });
      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('סיסמה שגויה. נסה שוב.');
        }
        throw error;
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
      setLoading(false); // Only set false on error, if success the component will unmount
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { data: roleData } = await supabase.rpc('get_allowed_role', { check_email: email.toLowerCase().trim() });
      const userRole = roleData || 'staff';
      const enforcedUserRole = mapAllowedRoleToUserRole(roleData);

      const { error } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
        options: {
          data: {
            full_name: fullName,
            user_gender: userGender,
            mentor_gender: mentorGender,
            user_role: enforcedUserRole,
            role: userRole
          }
        }
      });
      
      if (error) throw error;
      setMessage({ type: 'success', text: 'הרשמה הצליחה! (אם נדרש אישור מייל, אנא אשר אותו טרם ההתחברות).' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setStep('email');
    setPassword('');
    setMessage({ type: '', text: '' });
  };

  return (
    <div className="auth-container" style={{flexDirection: 'column'}}>
      <div className="auth-box">
        <h2 style={{fontSize: '2rem', margin: '0 0 0.5rem 0', color: '#1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'}}>
          כוכב 
          <Navigation size={36} style={{ transform: 'rotate(-45deg)' }} fill="none" color="#16a34a" />
          צפון
        </h2>
        <p className="auth-subtitle" style={{fontSize: '1.1rem'}}>המנטור למצוינות אירגונית</p>
        
        {message.text && (
          <div className={`auth-message ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* STEP 1: EMAIL */}
        {step === 'email' && (
          <form onSubmit={handleEmailCheck} className="auth-form">
            <div className="input-group">
              <label>דואר אלקטרוני</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@school.edu"
                required
                dir="ltr"
              />
            </div>
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'המשך / המשיכי'}
            </button>
          </form>
        )}

        {/* STEP 2: LOGIN */}
        {step === 'login' && (
          <form onSubmit={handleLogin} className="auth-form">
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', marginBottom: '1rem', cursor: 'pointer'}} onClick={resetFlow}>
              <ArrowRight size={16} />
              <span style={{fontSize: '0.9rem', direction: 'ltr'}}>{email}</span>
            </div>
            
            <div className="input-group">
              <label>סיסמה (חשבון קיים)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                dir="ltr"
                autoFocus
              />
            </div>
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'כניסה למערכת'}
            </button>
            <div style={{ marginTop: '0.75rem', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
              שכחת סיסמה? פנה/י למנהל התכנית לאיפוס מהיר.
            </div>
          </form>
        )}

        {/* STEP 3: SIGNUP */}
        {step === 'signup' && (
          <form onSubmit={handleSignup} className="auth-form">
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', marginBottom: '1rem', cursor: 'pointer'}} onClick={resetFlow}>
              <ArrowRight size={16} />
              <span style={{fontSize: '0.9rem', direction: 'ltr'}}>{email}</span>
            </div>
            <div style={{color: '#16a34a', fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '1rem'}}>
              אימייל זה מורשה - תוכל ליצור כעת חשבון חדש:
            </div>

            <div className="input-group">
              <label>שם מלא</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="הכנס/י שם מלא"
                required
                autoFocus
              />
            </div>
            <div className="input-group" style={{display:'flex', gap:'1rem'}}>
              <div style={{flex:1}}>
                <label>איך לפנות אליך?</label>
                <select value={userGender} onChange={(e) => setUserGender(e.target.value)} style={{width:'100%', padding:'0.75rem', borderRadius:'12px', border:'1px solid var(--panel-border)', fontFamily:'inherit'}}>
                  <option value="male">לשון זכר</option>
                  <option value="female">לשון נקבה</option>
                </select>
              </div>
              <div style={{flex:1}}>
                <label>דמות המנטור/ית</label>
                <select value={mentorGender} onChange={(e) => setMentorGender(e.target.value)} style={{width:'100%', padding:'0.75rem', borderRadius:'12px', border:'1px solid var(--panel-border)', fontFamily:'inherit'}}>
                  <option value="male">מנטור (זכר)</option>
                  <option value="female">מנטורית (נקבה)</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label>תפקיד במערכת (נקבע לפי ההרשאה)</label>
              <div style={{width:'100%', padding:'0.75rem', borderRadius:'12px', border:'1px solid var(--panel-border)', background:'#f1f5f9', color:'#334155', fontWeight:'600', boxSizing:'border-box'}}>
                {selectedUserRole === 'mentor'
                  ? 'מנחה (מלווה בית ספרי)'
                  : selectedUserRole === 'quality_coordinator'
                  ? 'רכז/ת איכות'
                  : 'מנהל/ת בית ספר'}
              </div>
            </div>
            <div className="input-group">
              <label>בחר/י סיסמה</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                dir="ltr"
              />
            </div>
            
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'יצירת חשבון'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
