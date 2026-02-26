import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';
const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';

const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWJoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk'; 

const supabase = createClient(supabaseUrl, supabaseKey);

const Signup = ({ onLoginSuccess }) => { 
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('Student');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      Swal.fire({ icon: 'warning', title: 'Chota Password', text: 'Password kam se kam 6 characters ka hona chahiye!', confirmButtonColor: '#3b82f6' });
      return;
    }
    if (role === 'Admin' && !formData.email.includes('32')) {
      Swal.fire({ icon: 'error', title: 'Unauthorized', text: 'Admin banne ke liye authorized email (32) hona lazmi hai!', confirmButtonColor: '#d33' });
      return;
    }

    Swal.fire({ title: 'Wait karein...', allowOutsideClick: false, didOpen: () => { Swal.showLoading(); } });

    if (isLogin) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });
      Swal.close();
      if (error) {
        Swal.fire({ icon: 'error', title: 'Login Error', text: error.message, confirmButtonColor: '#3b82f6' });
      } else {
        Swal.fire({ icon: 'success', title: 'Welcome!', text: `Aap kamyabi se as ${role} login ho gaye hain.`, timer: 1500, showConfirmButton: false });
        setTimeout(() => { onLoginSuccess(formData.email, role); }, 1500);
      }
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: { data: { full_name: formData.fullName, role: role } },
      });
      Swal.close();
      if (error) {
        Swal.fire({ icon: 'error', title: 'Signup Failed', text: error.message, confirmButtonColor: '#3b82f6' });
      } else {
        Swal.fire({ icon: 'success', title: 'Registered!', text: 'Account ban gaya hai! Ab login karein.', confirmButtonColor: '#3b82f6' });
        setIsLogin(true);
      }
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap');
        
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; font-family: 'Poppins', sans-serif; overflow: hidden; }
        .main-wrapper { display: flex; width: 100vw; height: 100vh; background: #fff; position: relative; }
        
        .brand-section { flex: 1.2; display: flex; flex-direction: column; justify-content: center; padding-left: 10%; position: relative; background: white; z-index: 1; }
        .brand-logo { width: 180px; margin-bottom: 30px; }
        .brand-content h1 { font-size: 3rem; color: #333; margin: 0; font-weight: 700; letter-spacing: -1px; }
        .brand-content p { font-size: 1.1rem; color: #666; max-width: 380px; line-height: 1.5; margin-top: 10px; }
       .brand-section img{
padding-buttom:0
       } 
        .wave-container { position: absolute; bottom: 0; left: 0; width: 100%; height: 40%; z-index: -1; pointer-events: none; }
        .wave { position: absolute; bottom: 0; left: 0; width: 200%; height: 100%; background: linear-gradient(to top, rgba(76, 175, 80, 0.15), transparent); clip-path: ellipse(60% 40% at 30% 100%); }

        .form-section { flex: 1; display: flex; align-items: center; justify-content: center; z-index: 2; padding-right: 5%; }
        .auth-card { width: 100%; max-width: 400px; padding: 40px; background: #fff; border-radius: 12px; box-shadow: 0 15px 35px rgba(0,0,0,0.1); border: 1px solid #f0f0f0; }
        .auth-card h2 { font-size: 1.6rem; margin-bottom: 25px; color: #1e293b; font-weight: 700; }
        
        .role-toggle { display: flex; background: #f1f5f9; padding: 4px; border-radius: 8px; margin-bottom: 30px; border: 1px solid #e2e8f0; }
        .role-btn { flex: 1; border: none; padding: 10px; border-radius: 6px; cursor: pointer; font-weight: 600; color: #64748b; background: transparent; transition: 0.3s; }
        .role-btn.active { background: white; color: #1e293b; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

        /* Floating Label Styling */
        .input-group { position: relative; margin-bottom: 25px; width: 100%; }
        .input-group input { width: 100%; padding: 14px 15px; border-radius: 8px; border: 1px solid #e2e8f0; background: #fff; font-size: 15px; box-sizing: border-box; outline: none; transition: 0.2s; }
        .input-group label { position: absolute; left: 15px; top: 14px; padding: 0 5px; color: #94a3b8; pointer-events: none; transition: 0.2s ease all; background: white; }
        
        /* Floating logic: when focused or has text */
        .input-group input:focus { border-color: #3b82f6; }
        .input-group input:focus ~ label, 
        .input-group input:not(:placeholder-shown) ~ label { top: -10px; left: 10px; font-size: 12px; color: #3b82f6; font-weight: 600; }

        .submit-btn { width: 100%; background: #4285f4; color: white; padding: 14px; border: none; border-radius: 8px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: 0.3s; margin-top: 10px; }
        .submit-btn:hover { background: #3367d6; box-shadow: 0 4px 12px rgba(66, 133, 244, 0.3); }

        .footer-text { text-align: center; margin-top: 25px; color: #64748b; font-size: 0.9rem; }
        .footer-text span { color: #4285f4; font-weight: 600; cursor: pointer; }
        /* Mobile Responsiveness */
@media (max-width: 768px) {
  body, html { overflow-y: auto; } /* Mobile pe scroll allow karein */
  
  .main-wrapper { 
    flex-direction: column; /* Sections ko ek ke uper ek rakhta hai */
    height: auto; 
    min-height: 100vh;
  }

  .brand-section { 
    padding: 40px 20px; 
    text-align: center; 
    align-items: center; 
    flex: none; 
  }

  .brand-content h1 { font-size: 2.2rem; }
  .brand-content p { font-size: 1rem; margin-inline: auto; }

  .form-section { 
    padding: 20px; 
    flex: none; 
    width: 100%; 
    box-sizing: border-box; 
  }
  .brand-section{
  margin-bottom:0
  background-color:blue
  }
  .brand-logo { 
  width: 180px; 
  margin-bottom: 10px; /* 30px se kam kar ke 10px kar den */
}
  .auth-card { 
    padding: 30px 20px; 
    box-shadow: 0 10px 25px rgba(0,0,0,0.05); 
  }

  .wave-container { display: none; } /* Mobile par design clean rakhne ke liye */
}

/* Extra Small Screens */
@media (max-width: 480px) {
  .brand-logo { width: 140px; }
  .brand-content h1 { font-size: 1.8rem; }
  .auth-card h2 { font-size: 1.4rem; }
}/* Mobile & Tablet Responsiveness */
@media (max-width: 850px) {
  body, html { 
    overflow-y: auto !important; /* Scroll allow karein taake content cut na ho */
    height: auto; 
  }

  .main-wrapper { 
    flex-direction: column; /* Row ko Column mein badal diya */
    height: auto; 
    min-height: 100vh;
    overflow-y: auto;
    padding-bottom: 40px;
  }

  .brand-section { 
    flex: none; 
    padding: 40px 20px 20px 20px; /* Padding adjust ki */
    text-align: center; 
    align-items: center; 
    width: 100%;
    box-sizing: border-box;
  }

  .brand-logo { 
    width: 140px; /* Logo thora chota kiya mobile ke liye */
    margin-bottom: 15px;
    margin-left: auto;
    margin-right: auto;
  }

  .brand-content h1 { 
    font-size: 2rem; 
    letter-spacing: 0;
  }

  .brand-content p { 
    font-size: 1rem; 
    margin: 10px auto;
    max-width: 90%;
  }

  .form-section { 
    flex: none; 
    padding: 0 20px; 
    width: 100%; 
    box-sizing: border-box;
    display: flex;
    justify-content: center;
  }

  .auth-card { 
    width: 100%;
    max-width: 100%; /* Card ko puri width di */
    padding: 30px 20px; 
    margin-top: 10px;
    box-shadow: 0 5px 20px rgba(0,0,0,0.05); 
  }

  .wave-container { 
    display: none; /* Mobile par iski zaroorat nahi, space ghorta hai */
  }
.brand-logo { 
  width: 180px; 
  margin-bottom:0; /* 30px se kam kar ke 10px kar den */
}
  .brand
  /* Role Toggle adjustments for mobile buttons */
  .role-btn {
    font-size: 14px;
    padding: 8px;
  }
}

/* Extra Small Screens (Chote Phones) */
@media (max-width: 400px) {
  .brand-content h1 { font-size: 1.6rem; }
  .auth-card { padding: 20px 15px; }
  .submit-btn { padding: 12px; }
}
      `}</style>

      <div className="main-wrapper">
        <div className="brand-section">
          <div className="brand-content">
            <h1>Campus Portal</h1>
            <p>Manage reports, complaints & events in one place.</p>
          </div>
          <div className="wave-container">
             <div className="wave"></div>
          </div>
        </div>

        <div className="form-section">
          <div className="auth-card">
            <h2>{isLogin ? 'Login' : 'Sign Up'}</h2>
            
            <div className="role-toggle">
              <button className={`role-btn ${role === 'Student' ? 'active' : ''}`} onClick={() => setRole('Student')}>Student</button>
              <button className={`role-btn ${role === 'Admin' ? 'active' : ''}`} onClick={() => setRole('Admin')}>Admin</button>
            </div>

            <form onSubmit={handleAuth}>
              {!isLogin && (
                <div className="input-group">
                  <input type="text" name="fullName" placeholder=" " required onChange={handleChange} />
                  <label>Full Name</label>
                </div>
              )}
              <div className="input-group">
                <input type="email" name="email" placeholder=" " required onChange={handleChange} />
                <label>Email Address</label>
              </div>
              <div className="input-group">
                <input type="password" name="password" placeholder=" " required onChange={handleChange} />
                <label>Password</label>
              </div>
              
              <button type="submit" className="submit-btn">{isLogin ? 'Log In' : 'Create Account'}</button>
            </form>

            <p className="footer-text">
              {isLogin ? "Don't have an account?" : "Already have an account?"} 
              <span onClick={() => setIsLogin(!isLogin)}>{isLogin ? ' Register Now' : ' Login here'}</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;