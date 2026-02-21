import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';

// Supabase Configuration
const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWJoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk';
const supabase = createClient(supabaseUrl, supabaseKey);

const Lost = ({ setPage, userEmail }) => { 
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ 
    itemName: '', 
    contact: '', 
    description: '', 
    category: 'General',
    campus: 'Main Campus'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!userEmail) {
        Swal.fire({ icon: 'error', title: 'Session Expired', text: 'Please login again.' });
        setLoading(false);
        return;
    }

    try {
      // Database Table: lost_and_found
      const { error } = await supabase.from('lost_and_found').insert([{ 
        item_name: formData.itemName, 
        contact_number: formData.contact, 
        description: formData.description,
        category: formData.category,
        campus_location: formData.campus, // schema column
        email: userEmail,                // schema column 'email'
        type: 'Lost',                    // 'Lost' capital as per your check constraint
        status: 'pending' 
      }]);

      if (error) throw error;

      await Swal.fire({ 
        icon: 'success', 
        title: 'Reported!', 
        text: 'Apki report database mein save ho gayi hai.',
        timer: 2000,
        showConfirmButton: false
      });
      
      setPage('user-panel'); 

    } catch (error) {
      console.error("Submission Error:", error);
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: error.message,
        footer: 'Check karein ke table aur columns schema se match kar rahe hain.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={uiStyles.container}>
      <div style={uiStyles.card}>
        <div style={{...uiStyles.header, borderTop: '6px solid #10b981'}}>
          <span style={{fontSize: '32px'}}>🚩</span>
          <h2 style={{margin: '10px 0 0', color: '#1f2937'}}>Report Lost Item</h2>
        </div>
        
        <div style={uiStyles.body}>
          <div style={uiStyles.userBadge}>
            Account: <b>{userEmail}</b>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={uiStyles.label}>Item Name</label>
            <input 
              type="text" 
              placeholder="e.g. Blue Wallet" 
              style={uiStyles.input} 
              required 
              onChange={(e) => setFormData({...formData, itemName: e.target.value})} 
            />

            <div style={{display: 'flex', gap: '10px'}}>
              <div style={{flex: 1}}>
                <label style={uiStyles.label}>Category</label>
                <select 
                  style={uiStyles.input} 
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option value="General">General</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Documents">Documents</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div style={{flex: 1}}>
                <label style={uiStyles.label}>Campus</label>
                <select 
                  style={uiStyles.input} 
                  onChange={(e) => setFormData({...formData, campus: e.target.value})}
                >
                  <option value="Main Campus">Main Campus</option>
                  <option value="City Campus">City Campus</option>
                </select>
              </div>
            </div>

            <label style={uiStyles.label}>Contact Number</label>
            <input 
              type="text" 
              placeholder="03xx-xxxxxxx" 
              style={uiStyles.input} 
              required 
              onChange={(e) => setFormData({...formData, contact: e.target.value})} 
            />

            <label style={uiStyles.label}>Details / Description</label>
            <textarea 
              placeholder="Where did you lose it? Any specific marks?" 
              style={{...uiStyles.input, height: '90px', resize: 'none'}} 
              required
              onChange={(e) => setFormData({...formData, description: e.target.value})} 
            />

            <button type="submit" disabled={loading} style={uiStyles.submitBtn}>
              {loading ? "Submitting..." : "Submit Report"}
            </button>
            
            <button type="button" onClick={() => setPage('user-panel')} style={uiStyles.backLink}>
              ← Back to Panel
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const uiStyles = {
  container: { background: '#f8fafc', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' },
  card: { width: '100%', maxWidth: '460px', backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', overflow: 'hidden' },
  header: { padding: '25px', textAlign: 'center', background: '#fff' },
  body: { padding: '0 30px 30px' },
  userBadge: { fontSize: '11px', color: '#10b981', textAlign: 'center', marginBottom: '20px', padding: '8px', background: '#fff5f5', borderRadius: '10px' },
  label: { display: 'block', fontSize: '12px', fontWeight: '700', color: '#4b5563', marginBottom: '6px', textTransform: 'uppercase' },
  input: { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid #e5e7eb', boxSizing: 'border-box', outline: 'none', fontSize: '14px' },
  submitBtn: { width: '100%', padding: '14px', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '16px', background: '#10b981', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)' },
  backLink: { width: '100%', marginTop: '15px', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '14px' }
};

export default Lost;