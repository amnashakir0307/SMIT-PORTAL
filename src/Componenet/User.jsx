import React, { useState, useEffect, useCallback } from 'react';
import { 
  LayoutDashboard, Search, AlertCircle, Users, 
  LogOut, Bell, User as UserIcon, PlusCircle, 
  CheckCircle, History, ClipboardList, Briefcase, Box
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWJoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk'; 

const supabase = createClient(supabaseUrl, supabaseKey);

import Lost from './Lost';
import Found from './Found';
import VolunteerForm from './VolunteerForm';
import Complaint from './Complaint';

const User = ({ setPage, userEmail }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showSubForm, setShowSubForm] = useState(null);
  
  const [complaints, setComplaints] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [lostFound, setLostFound] = useState([]);
  const [loading, setLoading] = useState(false);

  const currentUserName = userEmail ? userEmail.split('@')[0].charAt(0).toUpperCase() + userEmail.split('@')[0].slice(1) : "User";

  const fetchUserData = useCallback(async () => {
    if (!userEmail) return;
    setLoading(true);
    try {
      const [cData, vData, lfData] = await Promise.all([
        supabase.from('complaints').select('*').eq('email', userEmail).order('created_at', { ascending: false }),
        supabase.from('volunteers').select('*').eq('email', userEmail).order('created_at', { ascending: false }),
        supabase.from('lost_and_found').select('*').eq('email', userEmail).order('created_at', { ascending: false })
      ]);

      setComplaints(cData.data || []);
      setVolunteers(vData.data || []);
      setLostFound(lfData.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
    setLoading(false);
  }, [userEmail]);

  useEffect(() => {
    fetchUserData();
  }, [activeTab, fetchUserData]);

  // FIXED LOGOUT FUNCTION
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.clear();
      sessionStorage.clear();
      setPage('login'); 
    } catch (error) {
      console.error("Logout error:", error);
      setPage('login'); // Fallback redirect
    }
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'lostfound', label: 'Lost & Found', icon: <Search size={20} /> },
    { id: 'complaint', label: 'Complaints', icon: <AlertCircle size={20} /> },
    { id: 'volunteer', label: 'Volunteer', icon: <Users size={20} /> },
    { id: 'status', label: 'Your Status', icon: <History size={20} /> },
  ];

  const renderContent = () => {
    if (activeTab === 'volunteer') return <VolunteerForm userEmail={userEmail} setPage={() => setActiveTab('status')} />;
    if (activeTab === 'complaint') return <Complaint userEmail={userEmail} setPage={() => setActiveTab('status')} />;

    if (activeTab === 'lostfound') {
      if (showSubForm === 'lost') return <Lost userEmail={userEmail} setPage={() => {setShowSubForm(null); setActiveTab('status');}} />;
      if (showSubForm === 'found') return <Found userEmail={userEmail} setPage={() => {setShowSubForm(null); setActiveTab('status');}} />;
      return (
        <div className="fade-in selection-card">
          <h2 style={{color: '#0066b2'}}>Lost & Found Department</h2>
          <p>Choose an option to report an item</p>
          <div className="btn-group">
            <button onClick={() => setShowSubForm('lost')} className="act-btn blue-border"><PlusCircle size={20}/> Report Lost</button>
            <button onClick={() => setShowSubForm('found')} className="act-btn green-fill"><CheckCircle size={20}/> Report Found</button>
          </div>
        </div>
      );
    }

    if (activeTab === 'status') {
      return (
        <div className="fade-in">
          <h2 className="tab-title">Your Activity History ({loading ? 'Refreshing...' : 'Updated'})</h2>
          <div className="status-grid">
            <section className="table-card">
              <h3><ClipboardList size={18} color="#0066b2"/> My Complaints</h3>
              <div className="table-res">
                <table className="m-table">
                  <thead><tr><th>Title</th><th>Location</th><th>Status</th></tr></thead>
                  <tbody>
                    {complaints.length > 0 ? complaints.map(c => (
                      <tr key={c.id}><td>{c.title}</td><td>{c.location || 'N/A'}</td><td><span className="tag-pending">Pending</span></td></tr>
                    )) : <tr><td colSpan="3">No complaints found</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="table-card">
              <h3><Briefcase size={18} color="#009444"/> Volunteering Work</h3>
              <div className="table-res">
                <table className="m-table">
                  <thead><tr><th>Event</th><th>Role</th><th>Status</th></tr></thead>
                  <tbody>
                    {volunteers.length > 0 ? volunteers.map(v => (
                      <tr key={v.id}><td>{v.event_name}</td><td>{v.full_name}</td><td><span className="tag-done">Submitted</span></td></tr>
                    )) : <tr><td colSpan="3">No volunteer records</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="table-card">
              <h3><Box size={18} color="#facc15"/> Lost & Found items</h3>
              <div className="table-res">
                <table className="m-table">
                  <thead><tr><th>Item</th><th>Type</th><th>Status</th></tr></thead>
                  <tbody>
                    {lostFound.length > 0 ? lostFound.map(lf => (
                      <tr key={lf.id}><td>{lf.item_name}</td><td>{lf.type}</td><td><span className="tag-pending">{lf.status || 'Checking'}</span></td></tr>
                    )) : <tr><td colSpan="3">No items reported</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      );
    }

    // DASHBOARD TAB (BANNER ON TOP)
    return (
      <div className="fade-in">
        <div className="welcome-banner" style={{ marginBottom: '25px' }}>
          <h2>Hello, {currentUserName}! 👋</h2>
          <p>Everything is running smoothly. Check your status tab for updates.</p>
        </div>
        
        <div className="stats-row">
          <div className="s-card green-top"><p>Items</p><h3>{lostFound.length}</h3></div>
          <div className="s-card blue-top"><p>Complaints</p><h3>{complaints.length}</h3></div>
          <div className="s-card yellow-top"><p>Volunteer</p><h3>{volunteers.length}</h3></div>
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{`
        .user-panel { display: flex; height: 100vh; width: 100vw; background: #f8fafc; font-family: 'Inter', sans-serif; overflow: hidden; }
        .sidebar { width: 260px; background: white; margin: 20px; border-radius: 24px; display: flex; flex-direction: column; padding: 30px 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.03); }
        .logo-box { text-align: center; margin-bottom: 40px; }
        .logo-img { width: 120px; }
        .nav-list { flex: 1; display: flex; flex-direction: column; gap: 8px; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 20px; border-radius: 14px; color: #64748b; cursor: pointer; font-weight: 500; font-size: 14px; transition: 0.3s; }
        .nav-item:hover { background: #f1f5f9; color: #009444; }
        .nav-item.active { background: #009444; color: white; box-shadow: 0 8px 15px rgba(0,148,68,0.2); }
        .main-view { flex: 1; padding: 30px; overflow-y: auto; display: flex; flex-direction: column; }
        .top-nav { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; background: white; padding: 15px 25px; border-radius: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.02); }
        .top-nav h1 { font-size: 1.2rem; color: #1e293b; margin: 0; }
        
        .mobile-logout-btn { display: none; }

        .table-card { background: white; padding: 20px; border-radius: 20px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
        .table-res { overflow-x: auto; width: 100%; -webkit-overflow-scrolling: touch; }
        .m-table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 450px; }
        .m-table th { text-align: left; padding: 12px; color: #94a3b8; border-bottom: 1px solid #f1f5f9; }
        .m-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; color: #475569; }
        
        .tag-pending { background: #fff7ed; color: #c2410c; padding: 4px 10px; border-radius: 20px; font-weight: bold; font-size: 11px; }
        .tag-done { background: #f0fdf4; color: #166534; padding: 4px 10px; border-radius: 20px; font-weight: bold; font-size: 11px; }
        .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
        .s-card { background: white; padding: 25px; border-radius: 20px; text-align: center; }
        .green-top { border-top: 4px solid #009444; }
        .blue-top { border-top: 4px solid #0066b2; }
        .yellow-top { border-top: 4px solid #facc15; }
        .welcome-banner { background: white; padding: 30px; border-radius: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }

        .selection-card { background: white; padding: 40px; border-radius: 24px; text-align: center; max-width: 600px; margin: auto; }
        .btn-group { display: flex; gap: 15px; justify-content: center; margin-top: 25px; }
        .act-btn { padding: 14px 25px; border-radius: 12px; border: none; font-weight: bold; cursor: pointer; display: flex; gap: 10px; align-items: center; }
        .green-fill { background: #009444; color: white; }
        .blue-border { background: transparent; border: 2px solid #0066b2; color: #0066b2; }
        
        @media (max-width: 850px) {
          .user-panel { flex-direction: column; }
          .sidebar { 
            position: fixed; bottom: 0; left: 0; right: 0; 
            width: 100%; height: 70px; margin: 0; 
            border-radius: 20px 20px 0 0; padding: 5px 10px;
            flex-direction: row; box-shadow: 0 -5px 20px rgba(0,0,0,0.1);
            z-index: 1000;
          }
          .logo-box, .nav-item span, .sidebar-logout-text { display: none !important; }
          .nav-list { flex-direction: row; justify-content: space-around; width: 100%; }
          .nav-item { padding: 10px; flex: 1; justify-content: center; }
          .sidebar-logout { display: none !important; }
          
          .mobile-logout-btn { display: flex; color: #ef4444; cursor: pointer; margin-right: 10px; }
          .main-view { padding: 15px; padding-bottom: 90px; height: 100vh; overflow-y: auto; }
          .stats-row { grid-template-columns: 1fr; gap: 10px; }
          .top-nav { padding: 10px 15px; margin-bottom: 15px; }
          .top-nav h1 { font-size: 0.9rem; }
          .btn-group { flex-direction: column; }
          .act-btn { width: 100%; justify-content: center; }
          .welcome-banner { padding: 20px; }
        }
        .fade-in { animation: fadeIn 0.4s ease-in; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div className="user-panel">
        <aside className="sidebar">
          <div className="logo-box">
            <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-cXFuavrc6SQ1s7DJvs55FQ-BF0bqYSM-iw&s" className="logo-img" alt="Saylani" />
          </div>
          <nav className="nav-list">
            {sidebarItems.map(item => (
              <div key={item.id} className={`nav-item ${activeTab === item.id ? 'active' : ''}`} onClick={() => {setActiveTab(item.id); setShowSubForm(null);}}>
                {item.icon} <span>{item.label}</span>
              </div>
            ))}
          </nav>
          <div className="nav-item sidebar-logout" style={{color: '#ef4444', marginTop: 'auto'}} onClick={handleLogout}>
            <LogOut size={20} /> <span className="sidebar-logout-text">Logout</span>
          </div>
        </aside>

        <main className="main-view">
          <header className="top-nav">
            <h1>Activity Panel</h1>
            <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
              <div className="mobile-logout-btn" onClick={handleLogout}>
                <LogOut size={20} />
              </div>
              <Bell size={20} color="#64748b" />
              <div style={{width: '35px', height: '35px', background: '#0066b2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'}}>
                <UserIcon size={18} />
              </div>
            </div>
          </header>

          <section className="content-render">
            {renderContent()}
          </section>
        </main>
      </div>
    </>
  );
};

export default User;