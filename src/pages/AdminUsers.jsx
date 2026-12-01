import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Loader2, Users, UserPlus, Trash2, ShieldCheck, Pencil, Check, X } from 'lucide-react';
import './AdminUsers.css';

const ROLE_LABELS = {
  'super_admin': 'מנהל על',
  'principal': 'מנהל בית ספר',
  'quality_coordinator': 'רכז/ת איכות',
  'instructor': 'מנחה (מלווה בית ספרי)',
  'staff': 'רכז/ת איכות'
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('staff');
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingRole, setEditingRole] = useState('');

  useEffect(() => {
    checkAccessAndFetch();
  }, []);

  const checkAccessAndFetch = async () => {
    try {
      // Get current logged in user
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not logged in');
      }

      const userEmail = session.user.email;

      // Check if they are super_admin in allowed_emails
      const { data: roleData, error: roleError } = await supabase.rpc('get_allowed_role', { check_email: userEmail });
      
      if (roleData === 'super_admin') {
        setIsSuperAdmin(true);
        fetchUsers();
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_admin_users_with_status');
      
      if (!rpcError && rpcData) {
        setUsers(rpcData);
      } else {
        // Fallback if RPC doesn't exist
        const { data, error } = await supabase
          .from('allowed_emails')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (error) throw error;
        setUsers(data || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setMessage({ type: 'error', text: 'שגיאה בטעינת משתמשים' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newEmail) return;
    setIsAdding(true);
    setMessage({ type: '', text: '' });

    try {
      const { error } = await supabase
        .from('allowed_emails')
        .insert([{ email: newEmail.toLowerCase().trim(), role: newRole }]);

      if (error) {
        if (error.code === '23505') { // unique violation
          throw new Error('האימייל הזה כבר קיים במערכת.');
        }
        throw error;
      }

      setMessage({ type: 'success', text: 'המשתמש נוסף בהצלחה למורשים!' });
      setNewEmail('');
      setNewRole('staff');
      fetchUsers();
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'שגיאה בהוספת משתמש.' });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteUser = async (id, email) => {
    if (!window.confirm(`האם אתה בטוח שברצונך למחוק את ההרשאה של ${email}?`)) return;
    
    try {
      const { error } = await supabase
        .from('allowed_emails')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchUsers();
    } catch (error) {
      setMessage({ type: 'error', text: 'שגיאה במחיקת משתמש.' });
    }
  };

  const handleUpdateRole = async (id, email) => {
    try {
      const { error } = await supabase
        .from('allowed_emails')
        .update({ role: editingRole })
        .eq('id', id);

      if (error) throw error;
      
      setMessage({ type: 'success', text: `התפקיד של ${email} עודכן בהצלחה.` });
      setEditingId(null);
      fetchUsers();
    } catch (error) {
      setMessage({ type: 'error', text: 'שגיאה בעדכון משתמש.' });
    }
  };

  if (loading) {
    return (
      <div className="admin-users-wrapper" style={{display:'flex', alignItems:'center', justifyContent:'center'}}>
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="admin-users-wrapper" style={{display:'flex', alignItems:'center', justifyContent:'center'}}>
        <div className="admin-users-card" style={{textAlign:'center', maxWidth:'400px'}}>
          <ShieldCheck size={64} color="#ef4444" style={{margin:'0 auto 1rem auto'}} />
          <h2 style={{color:'white', marginBottom:'1rem'}}>אין לך הרשאת גישה</h2>
          <p style={{color:'#9ca3af'}}>עמוד זה מיועד למנהלי מערכת (Super Admin) בלבד.</p>
        </div>
      </div>
    );
  }

  const getBadgeClass = (role) => {
    if (role === 'super_admin') return 'role-super';
    if (role === 'principal') return 'role-principal';
    if (role === 'instructor') return 'role-instructor';
    return 'role-staff';
  };

  return (
    <div className="admin-users-wrapper">
      <div className="admin-users-container">
        
        {/* Header */}
        <div className="admin-users-header">
          <h1 className="admin-users-title">
            ניהול הרשאות ומשתמשים <Users color="#3b82f6" size={32} />
          </h1>
          <button 
            onClick={() => window.location.hash = '/'}
            className="admin-add-btn" 
            style={{backgroundColor: '#374151', height: '40px'}}
          >
            חזרה למערכת
          </button>
        </div>

        {message.text && (
          <div style={{
            padding: '1rem', 
            borderRadius: '0.75rem', 
            backgroundColor: message.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
            color: message.type === 'error' ? '#fca5a5' : '#86efac',
            border: `1px solid ${message.type === 'error' ? '#ef4444' : '#22c55e'}`
          }}>
            {message.text}
          </div>
        )}

        {/* Add User Form */}
        <div className="admin-users-card">
          <h2 style={{fontSize: '1.25rem', color: '#f3f4f6', marginBottom: '1.5rem'}}>הוספת מורשה חדש</h2>
          <form onSubmit={handleAddUser} className="admin-add-form">
            <div className="admin-input-group">
              <label>דואר אלקטרוני</label>
              <input 
                type="email" 
                value={newEmail} 
                onChange={(e) => setNewEmail(e.target.value)} 
                className="admin-input" 
                placeholder="email@example.com"
                required
                dir="ltr"
              />
            </div>
            <div className="admin-input-group">
              <label>תפקיד במערכת</label>
              <select 
                value={newRole} 
                onChange={(e) => setNewRole(e.target.value)} 
                className="admin-select"
              >
                <option value="staff">רכז/ת איכות</option>
                <option value="instructor">מנחה (מלווה בית ספרי)</option>
                <option value="principal">מנהל בית ספר</option>
                <option value="super_admin">מנהל על (Super Admin)</option>
              </select>
            </div>
            <button type="submit" className="admin-add-btn" disabled={isAdding}>
              {isAdding ? <Loader2 className="animate-spin" size={20} /> : <UserPlus size={20} />}
              הוסף משתמש
            </button>
          </form>
        </div>

        {/* Users List */}
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>אימייל</th>
                <th>תפקיד</th>
                <th>סטטוס הרשמה</th>
                <th>תאריך הוספה</th>
                <th style={{textAlign:'center'}}>פעולות</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    <div className="admin-empty-state">
                      אין משתמשים מורשים במערכת
                    </div>
                  </td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.id}>
                    <td dir="ltr" style={{textAlign:'right'}}>
                      <span className="admin-email-text">{user.email}</span>
                    </td>
                    <td>
                      {editingId === user.id ? (
                        <select 
                          value={editingRole}
                          onChange={(e) => setEditingRole(e.target.value)}
                          className="admin-select"
                          style={{padding: '0.25rem', fontSize: '0.875rem', width: 'auto'}}
                        >
                          <option value="staff">רכז/ת איכות</option>
                          <option value="instructor">מנחה (מלווה בית ספרי)</option>
                          <option value="principal">מנהל בית ספר</option>
                          <option value="super_admin">מנהל על (Super Admin)</option>
                        </select>
                      ) : (
                        <span className={`role-badge ${getBadgeClass(user.role)}`}>
                          {ROLE_LABELS[user.role] || user.role}
                        </span>
                      )}
                    </td>
                    <td>
                      {user.is_registered === true ? (
                        <span style={{color: '#22c55e', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem'}}>
                          <Check size={16} /> פעיל
                        </span>
                      ) : user.is_registered === false ? (
                        <span style={{color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem'}}>
                          <Loader2 size={16} /> ממתין להרשמה
                        </span>
                      ) : (
                        <span style={{color: '#6b7280', fontSize: '0.875rem'}}>-</span>
                      )}
                    </td>
                    <td style={{color:'#9ca3af', fontSize:'0.75rem'}}>
                      {new Date(user.created_at).toLocaleDateString('he-IL')}
                    </td>
                    <td>
                      <div style={{display:'flex', justifyContent:'center', gap: '0.5rem'}}>
                        {editingId === user.id ? (
                          <>
                            <button 
                              onClick={() => handleUpdateRole(user.id, user.email)}
                              className="admin-delete-btn"
                              style={{color: '#22c55e'}}
                              title="שמור שינויים"
                            >
                              <Check size={18} />
                            </button>
                            <button 
                              onClick={() => setEditingId(null)}
                              className="admin-delete-btn"
                              style={{color: '#9ca3af'}}
                              title="ביטול"
                            >
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              onClick={() => {
                                setEditingId(user.id);
                                setEditingRole(user.role);
                              }}
                              className="admin-delete-btn"
                              style={{color: '#60a5fa'}}
                              title="ערוך תפקיד"
                            >
                              <Pencil size={18} />
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(user.id, user.email)}
                              className="admin-delete-btn"
                              title="מחק הרשאה"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default AdminUsers;
