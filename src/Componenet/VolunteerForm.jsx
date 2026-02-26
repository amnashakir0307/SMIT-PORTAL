import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';


// --- CHECK YOUR KEYS HERE ---
const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';
// Agay wali key ko ek baar Supabase Dashboard se dobara copy karke paste karein
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWJoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk'; 

const supabase = createClient(supabaseUrl, supabaseKey);


// Yahan userEmail ko as a Prop liya hai
const VolunteerForm = ({ setPage, userEmail }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    eventName: '',
    availability: 'Yes'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // DEBUG: Console mein check karein email aa raha hai ya nahi
    console.log("Submitting for email:", userEmail);

    if (!userEmail) {
        Swal.fire('Error', 'User email not found. Please re-login.', 'error');
        setLoading(false);
        return;
    }

    const { error } = await supabase.from('volunteers').insert([{ 
      full_name: formData.fullName, 
      event_name: formData.eventName, 
      availability: formData.availability,
      email: userEmail // YE LINE SABSE ZAROORI HAI DATA FETCH KARNE KE LIYE
    }]);

    if (error) {
      Swal.fire('Error', error.message, 'error');
    } else {
      await Swal.fire({
        icon: 'success',
        title: 'Registered!',
        text: 'Thank you for joining Saylani Team.',
        confirmButtonColor: '#009444'
      });
      // Submit ke baad wapis status check karne ke liye 'status' tab par bhej sakte hain
      setPage('status'); 
    }
    setLoading(false);
  };

  return (
    <div style={uiStyles.container}>
      <div style={uiStyles.card}>
        <div style={uiStyles.logoSection}>
           <img 
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-cXFuavrc6SQ1s7DJvs55FQ-BF0bqYSM-iw&s" 
            alt="Saylani Logo" 
            style={{width: '100px'}}
          />
        </div>
        
        <h2 style={uiStyles.title}>Volunteer Registration</h2>
        <p style={uiStyles.subText}>Logged in as: <strong>{userEmail}</strong></p>

        <form onSubmit={handleSubmit}>
          <div style={uiStyles.inputGroup}>
            <label style={uiStyles.label}>Full Name *</label>
            <input 
              type="text" 
              placeholder="Enter your name" 
              style={uiStyles.input} 
              required 
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
            />
          </div>

          <div style={uiStyles.inputGroup}>
            <label style={uiStyles.label}>Event Name *</label>
            <input 
              type="text" 
              placeholder="Which event you want to join?" 
              style={uiStyles.input} 
              required 
              onChange={(e) => setFormData({...formData, eventName: e.target.value})}
            />
          </div>

          <div style={uiStyles.radioGroup}>
            <p style={uiStyles.label}>Are you available? *</p>
            <div style={{display: 'flex', gap: '20px'}}>
              <label style={uiStyles.radioLabel}>
                <input type="radio" value="Yes" checked={formData.availability === 'Yes'} onChange={(e) => setFormData({...formData, availability: e.target.value})} /> Yes
              </label>
              <label style={uiStyles.radioLabel}>
                <input type="radio" value="No" checked={formData.availability === 'No'} onChange={(e) => setFormData({...formData, availability: e.target.value})} /> No
              </label>
            </div>
          </div>

          <button type="submit" disabled={loading} style={uiStyles.submitBtn}>
            {loading ? "Registering..." : "SUBMIT NOW"}
          </button>

          <button type="button" onClick={() => setPage('user-panel')} style={uiStyles.backBtn}>
            Cancel and Return
          </button>
        </form>
      </div>
    </div>
  );
};

// Styles remain the same
const uiStyles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', backgroundColor: '#f0f4f8', padding: '20px', fontFamily: 'Arial, sans-serif' },
  card: { width: '100%', maxWidth: '450px', backgroundColor: '#fff', borderRadius: '15px', padding: '30px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', borderTop: '8px solid #009444' },
  logoSection: { textAlign: 'center', marginBottom: '20px' },
  title: { textAlign: 'center', color: '#0066b2', margin: '0', fontSize: '24px' },
  subText: { textAlign: 'center', color: '#666', fontSize: '13px', marginBottom: '25px' },
  inputGroup: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', boxSizing: 'border-box', outline: 'none' },
  radioGroup: { marginBottom: '30px' },
  radioLabel: { fontSize: '15px', color: '#444', cursor: 'pointer' },
  submitBtn: { width: '100%', padding: '14px', backgroundColor: '#009444', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' },
  backBtn: { width: '100%', marginTop: '15px', background: 'none', border: 'none', color: '#0066b2', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }
};

export default VolunteerForm;