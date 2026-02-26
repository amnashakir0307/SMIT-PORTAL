import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';
import { AlertCircle, MapPin, Tag, Clock } from 'lucide-react';

const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWJoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk';
const supabase = createClient(supabaseUrl, supabaseKey);

// userEmail prop add kiya hai
const Complaint = ({ setPage, userEmail }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Pickpocketing',
    description: '',
    location: 'Main Campus',
    urgency: 'Low'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!userEmail) {
        Swal.fire('Error', 'Please login to submit a complaint.', 'error');
        setLoading(false);
        return;
    }

    const { error } = await supabase.from('complaints').insert([{ 
      title: formData.title, 
      description: formData.description,
      category: formData.category,
      location: formData.location,
      urgency: formData.urgency,
      email: userEmail // Ye line data fetch karne ke liye zaroori hai
    }]);

    if (error) {
      // Agar abhi bhi RLS error aaye toh niche wala step follow karein
      Swal.fire('Error', error.message, 'error');
    } else {
      await Swal.fire({
        icon: 'success',
        title: 'Complaint Filed',
        text: 'Your complaint has been submitted successfully.',
        confirmButtonColor: '#0066b2'
      });
      // Submit ke baad dashboard ya status page par le jayein
      setPage('status'); 
    }
    setLoading(false);
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <AlertCircle size={20} color="#009444" />
        <span style={styles.headerTitle}>Submit Complaint</span>
      </div>
      
      {/* Informative Label */}
      <p style={{fontSize: '12px', textAlign: 'center', color: '#666', marginTop: '10px'}}>
        Reporting as: <b>{userEmail}</b>
      </p>

      <form onSubmit={handleSubmit} style={styles.body}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Complaint Title</label>
          <input 
            type="text" 
            placeholder="What is the issue?" 
            style={styles.input} 
            required
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}><Tag size={14} /> Category</label>
          <select 
            style={styles.input} 
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            <option value="Pickpocketing">Pickpocketing</option>
            <option value="Security">Security Issue</option>
            <option value="Infrastructure">Infrastructure</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Description</label>
          <textarea 
            placeholder="Describe your problem in detail..." 
            style={{...styles.input, height: '80px', resize: 'none'}} 
            required
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}><MapPin size={14} /> Location</label>
          <select 
            style={styles.input} 
            value={formData.location}
            onChange={(e) => setFormData({...formData, location: e.target.value})}
          >
            <option value="Main Campus">Main Campus</option>
<option value="Gulshan Campus">Gulshan Campus</option>
<option value="North Campus">North Campus</option>
<option value="Nazimabad Campus">Nazimabad Campus</option>
<option value="FB Area Campus">FB Area Campus</option>
<option value="Defence Campus">Defence Campus</option>
<option value="Clifton Campus">Clifton Campus</option>
<option value="Malir Campus">Malir Campus</option>
<option value="Korangi Campus">Korangi Campus</option>
<option value="Bahria Town Campus">Bahria Town Campus</option>
<option value="Surjani Campus">Surjani Campus</option>
<option value="Orangi Campus">Orangi Campus</option>
<option value="Saddar Campus">Saddar Campus</option>
<option value="Liaquatabad Campus">Liaquatabad Campus</option>
<option value="Airport Campus">Airport Campus</option>
          </select>
        </div>

        <div style={styles.urgencySection}>
          <label style={styles.label}><Clock size={14} /> Urgency</label>
          <div style={styles.radioGroup}>
            {['Low', 'Medium', 'High'].map((level) => (
              <label key={level} style={styles.radioLabel}>
                <input 
                  type="radio" 
                  name="urgency" 
                  value={level} 
                  checked={formData.urgency === level}
                  onChange={(e) => setFormData({...formData, urgency: e.target.value})}
                /> {level}
              </label>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} style={styles.submitBtn}>
          {loading ? "Processing..." : "Submit Complaint"}
        </button>
      </form>
    </div>
  );
};

// Styles (Aapka original style use kiya hai)
const styles = {
  card: { width: '100%', maxWidth: '500px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', overflow: 'hidden', margin: 'auto' },
  header: { padding: '15px 20px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: '10px' },
  headerTitle: { fontWeight: '700', color: '#333', fontSize: '16px' },
  body: { padding: '25px' },
  inputGroup: { marginBottom: '18px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#555', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e0e0e0', fontSize: '14px', outline: 'none', boxSizing: 'border-box', backgroundColor: '#fafafa' },
  urgencySection: { marginBottom: '25px' },
  radioGroup: { display: 'flex', gap: '15px', marginTop: '10px' },
  radioLabel: { fontSize: '14px', color: '#444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' },
  submitBtn: { width: '100%', padding: '14px', backgroundColor: '#0066b2', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '15px' }
};

export default Complaint;