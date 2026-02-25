import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldCheck, Users, AlertCircle, Package, 
  LogOut, RefreshCw, CheckCircle, XCircle, Check, LayoutDashboard, Bell, User as UserIcon
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWJoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk'; 

const supabase = createClient(supabaseUrl, supabaseKey);

const Admin = ({ setPage }) => {
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ volunteers: 0, lost: 0, found: 0, complaints: 0 });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.clear();
    setPage('login');
  };

  const fetchStats = useCallback(async () => {
    try {
      const { count: v } = await supabase.from('volunteers').select('*', { count: 'exact', head: true });
      const { count: l } = await supabase.from('lost_and_found').select('*', { count: 'exact', head: true }).eq('type', 'Lost');
      const { count: f } = await supabase.from('lost_and_found').select('*', { count: 'exact', head: true }).eq('type', 'Found');
      const { count: c } = await supabase.from('complaints').select('*', { count: 'exact', head: true });
      setStats({ volunteers: v || 0, lost: l || 0, found: f || 0, complaints: c || 0 });
    } catch (e) { console.error(e); }
  }, []);

  const fetchTableData = useCallback(async (tab) => {
    if (tab === 'dashboard') return;
    setLoading(true);
    try {
      let table = tab === 'lost' || tab === 'found' ? 'lost_and_found' : tab;
      let query = supabase.from(table).select('*');
      if (tab === 'lost') query = query.eq('type', 'Lost');
      if (tab === 'found') query = query.eq('type', 'Found');
      const { data: res } = await query.order('created_at', { ascending: false });
      setData(res || []);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchStats(); fetchTableData(activeTab); }, [activeTab, fetchStats, fetchTableData]);

  const updateStatus = async (id, newStatus) => {
    await supabase.from('volunteers').update({ status: newStatus }).eq('id', id);
    setData(prev => prev.map(item => item.id === id ? {...item, status: newStatus} : item));
    fetchStats();
  };

  return (
    <>
      <style>{`
        .admin-panel { display: flex; height: 100vh; width: 100vw; background: #f8fafc; font-family: 'Inter', sans-serif; overflow: hidden; }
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
        .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .s-card { background: white; padding: 25px; border-radius: 20px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
        .green-top { border-top: 4px solid #009444; }
        .blue-top { border-top: 4px solid #0066b2; }
        .yellow-top { border-top: 4px solid #facc15; }
        .red-top { border-top: 4px solid #ef4444; }
        .table-card { background: white; padding: 20px; border-radius: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
        .table-res { overflow-x: auto; width: 100%; }
        .m-table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 600px; }
        .m-table th { text-align: left; padding: 15px; color: #94a3b8; border-bottom: 1px solid #f1f5f9; text-transform: uppercase; font-size: 11px; }
        .m-table td { padding: 15px; border-bottom: 1px solid #f1f5f9; color: #475569; }
        .tag-pill { padding: 4px 10px; border-radius: 20px; font-weight: bold; font-size: 11px; }
        .Approved { background: #f0fdf4; color: #166534; }
        .Pending { background: #fff7ed; color: #c2410c; }
        .Rejected { background: #fef2f2; color: #991b1b; }
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (max-width: 850px) {
          .admin-panel { flex-direction: column; }
          .sidebar { position: fixed; bottom: 0; left: 0; right: 0; width: 100%; height: 70px; margin: 0; border-radius: 20px 20px 0 0; flex-direction: row; padding: 5px; z-index: 1000; box-shadow: 0 -5px 20px rgba(0,0,0,0.05); }
          .logo-box, .nav-item span { display: none !important; }
          .nav-list { flex-direction: row; justify-content: space-around; }
          .main-view { padding: 15px; padding-bottom: 90px; }
          .stats-row { grid-template-columns: 1fr 1fr; }
        }
        .fade-in { animation: fadeIn 0.4s ease-in; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div className="admin-panel">
        <aside className="sidebar">
          <div className="logo-box">
            <img src="/download.png" className="logo-img" alt="Saylani" />
          </div>
          <nav className="nav-list">
            <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}><LayoutDashboard size={20}/> <span>Dashboard</span></div>
            <div className={`nav-item ${activeTab === 'volunteers' ? 'active' : ''}`} onClick={() => setActiveTab('volunteers')}><Users size={20}/> <span>Volunteers</span></div>
            <div className={`nav-item ${activeTab === 'lost' ? 'active' : ''}`} onClick={() => setActiveTab('lost')}><Package size={20}/> <span>Lost</span></div>
            <div className={`nav-item ${activeTab === 'found' ? 'active' : ''}`} onClick={() => setActiveTab('found')}><CheckCircle size={20}/> <span>Found</span></div>
            <div className={`nav-item ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => setActiveTab('complaints')}><AlertCircle size={20}/> <span>Complaints</span></div>
          </nav>
          <div className="nav-item" style={{color: '#ef4444', marginTop: 'auto'}} onClick={handleLogout}><LogOut size={20}/> <span>Logout</span></div>
        </aside>

        <main className="main-view">
          <header className="top-nav">
            <h1>Admin Control Center</h1>
            <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
               <RefreshCw size={18} color="#64748b" className={loading ? 'spinning' : ''} onClick={() => {fetchStats(); fetchTableData(activeTab)}} style={{cursor:'pointer'}}/>
               <Bell size={20} color="#64748b" />
               <div style={{width: '35px', height: '35px', background: '#009444', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'}}><UserIcon size={18} /></div>
            </div>
          </header>

          <div className="content-render">
            {activeTab === 'dashboard' ? (
              <div className="stats-row fade-in">
                <div className="s-card blue-top"><p>Volunteers</p><h3>{stats.volunteers}</h3></div>
                <div className="s-card yellow-top"><p>Lost Items</p><h3>{stats.lost}</h3></div>
                <div className="s-card green-top"><p>Found Items</p><h3>{stats.found}</h3></div>
                <div className="s-card red-top"><p>Complaints</p><h3>{stats.complaints}</h3></div>
              </div>
            ) : (
              <div className="table-card fade-in">
                <h3 style={{marginBottom: '20px', color: '#1e293b'}}>{activeTab.toUpperCase()} Records</h3>
                <div className="table-res">
                  <table className="m-table">
                    <thead>
                      <tr>
                        {activeTab === 'volunteers' ? 
                          (<><th>Name</th><th>Email</th><th>Event</th><th>Status</th><th>Action</th></>) : 
                          (<><th>Title</th><th>Location</th><th>Email</th><th>Status</th></>)
                        }
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? <tr><td colSpan="5" style={{textAlign:'center'}}>Loading...</td></tr> : 
                        data.length > 0 ? data.map(item => (
                        <tr key={item.id}>
                          {activeTab === 'volunteers' ? (
                            <>
                              <td><strong>{item.full_name}</strong></td>
                              <td>{item.email}</td>
                              <td>{item.event_name}</td>
                              <td><span className={`tag-pill ${item.status || 'Pending'}`}>{item.status || 'Pending'}</span></td>
                              <td>
                                <div style={{display:'flex', gap:'5px'}}>
                                  <button onClick={() => updateStatus(item.id, 'Approved')} style={{border:'none', background:'#f0fdf4', color:'#166534', cursor:'pointer', padding:'5px', borderRadius:'5px'}}><Check size={14}/></button>
                                  <button onClick={() => updateStatus(item.id, 'Rejected')} style={{border:'none', background:'#fef2f2', color:'#991b1b', cursor:'pointer', padding:'5px', borderRadius:'5px'}}><XCircle size={14}/></button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td><strong>{item.item_name || item.title}</strong></td>
                              <td>{item.campus_location || item.location}</td>
                              <td>{item.email}</td>
                              <td><span className={`tag-pill ${item.status || 'Pending'}`}>{item.status || 'Pending'}</span></td>
                            </>
                          )}
                        </tr>
                      )) : <tr><td colSpan="5" style={{textAlign:'center', padding:'20px'}}>No records found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default Admin;