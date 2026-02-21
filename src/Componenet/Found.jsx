import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';

// Supabase Connection
const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWJoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk';
const supabase = createClient(supabaseUrl, supabaseKey);

const Found = ({ setPage, userEmail }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ 
    itemName: '', 
    contact: '',
    category: 'General',
    description: '',
    campus: 'Main Campus' // Added for your schema
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!userEmail) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'User email nahi mila. Dobara login karein.',
        confirmButtonColor: '#10b981'
      });
      setLoading(false);
      return;
    }

    try {
      // ZAROORI: Table name 'lost_and_found' aur column 'email'
      const { error } = await supabase.from('lost_and_found').insert([{ 
        item_name: formData.itemName, 
        contact_number: formData.contact, 
        category: formData.category,
        description: formData.description,
        campus_location: formData.campus, 
        email: userEmail,   // schema column is 'email'
        type: 'Found',      // Capital 'Found' as per your SQL check constraint
        status: 'pending' 
      }]);

      if (error) throw error;

      await Swal.fire({ 
        icon: 'success', 
        title: 'Report Submitted!', 
        text: 'Found item record kar liya gaya hai.', 
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      });
      
      setPage('user-panel');
    } catch (err) {
      console.error("Submission Error:", err);
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: err.message || 'Database error: Column mismatch.',
        confirmButtonColor: '#10b981'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={uiStyles.container}>
      <div style={uiStyles.card}>
        <div style={{...uiStyles.header, borderTop: '6px solid #10b981'}}>
           <span style={{fontSize: '30px'}}>🟢</span>
           <div style={{marginTop: '10px', fontSize: '22px', fontWeight: '800'}}>Found Item Form</div>
           <p style={{fontSize: '12px', color: '#999'}}>Help someone find their lost belongings</p>
        </div>
        
        <div style={uiStyles.body}>
          <div style={uiStyles.userBadge}>
            Reporting as: <b>{userEmail}</b>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={uiStyles.label}>What did you find?</label>
            <input 
              type="text" 
              placeholder="e.g. Keys, Glasses, Bag" 
              style={uiStyles.input} 
              required 
              onChange={(e) => setFormData({...formData, itemName: e.target.value})} 
            />
            
            <div style={{display: 'flex', gap: '15px'}}>
              <div style={{flex: 1}}>
                <label style={uiStyles.label}>Category</label>
                <select 
                  style={uiStyles.input} 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  <option value="General">General</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Documents">Documents</option>
                  <option value="Wallet/Cash">Wallet/Cash</option>
                </select>
              </div>
              <div style={{flex: 1}}>
                <label style={uiStyles.label}>Campus</label>
                <select 
                  style={uiStyles.input} 
                  value={formData.campus}
                  onChange={(e) => setFormData({...formData, campus: e.target.value})}
                >
                  <option value="Main Campus">Main Campus</option>
                  <option value="City Campus">City Campus</option>
                </select>
              </div>
            </div>

            <label style={uiStyles.label}>Your Contact No</label>
            <input 
              type="text" 
              placeholder="03xx-xxxxxxx" 
              style={uiStyles.input} 
              required 
              onChange={(e) => setFormData({...formData, contact: e.target.value})} 
            />

            <label style={uiStyles.label}>Where did you find it? (Description)</label>
            <textarea 
              placeholder="Provide some details like location, color or brand..." 
              style={{...uiStyles.input, height: '80px', resize: 'none'}} 
              required
              onChange={(e) => setFormData({...formData, description: e.target.value})} 
            />
            
            <button type="submit" disabled={loading} style={uiStyles.submitBtn}>
              {loading ? "Saving Report..." : "Submit Found Item"}
            </button>
            
            <button type="button" onClick={() => setPage('user-panel')} style={uiStyles.backLink}>
              ← Cancel and Go Back
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const uiStyles = {
  container: { background: '#f4f7fa', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' },
  card: { 
    width: '100%', 
    maxWidth: '480px', 
    backgroundColor: '#fff', 
    borderRadius: '24px', 
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)', 
    overflow: 'hidden' 
  },
  header: { padding: '30px 20px', textAlign: 'center', background: '#fff' },
  body: { padding: '0 35px 35px' },
  userBadge: {
    fontSize: '11px', textAlign: 'center', color: '#10b981', marginBottom: '25px', 
    padding: '10px', background: '#ecfdf5', borderRadius: '12px', border: '1px dashed #6ee7b7'
  },
  label: { display: 'block', fontSize: '12px', fontWeight: '700', color: '#333', marginBottom: '8px', textTransform: 'uppercase' },
  input: { 
    width: '100%', padding: '14px', marginBottom: '20px', borderRadius: '12px', border: '2px solid #f1f1f1', boxSizing: 'border-box', outline: 'none', fontSize: '14px'
  },
  submitBtn: { 
    width: '100%', padding: '16px', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '16px', background: '#10b981', boxShadow: '0 10px 20px rgba(16, 185, 129, 0.2)'
  },
  backLink: { width: '100%', marginTop: '20px', background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '14px' }
};

export default Found;