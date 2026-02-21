import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import Swal from 'sweetalert2';
import { 
  LayoutDashboard, Search, Box, Users, 
  LogOut, RefreshCw, Trash2, MapPin, Mail 
} from 'lucide-react';

const supabaseUrl = 'https://hdubheficnczadkiggoa.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhkdWBoZWZpY25jemFka2lnZ29hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzUxNjQsImV4cCI6MjA4MDAxMTE2NH0.0WvZeIdVpkU6YM2SofO1RIrvOks21PgwdJ_MsNp7Fuk';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const AdminDashboard = ({ logout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ items: [], volunteers: [], userCount: 0 });

  // --- LOGIC: EXACTLY FROM YOUR WORKING VERSION ---
  const fetchRealData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: items, error: itemErr } = await supabase
        .from('lost_and_found')
        .select('*')
        .order('created_at', { ascending: false });
      
      const { data: volunteers } = await supabase.from('volunteers').select('*');
      const { count: users } = await supabase.from('profiles').select('*', { count: 'exact', head: true });

      if (itemErr) console.error("Supabase Error:", itemErr.message);

      setData({
        items: items || [],
        volunteers: volunteers || [],
        userCount: users || 0
      });
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRealData();
  }, [fetchRealData]);

  const deleteItem = async (id) => {
    const { error } = await supabase.from('lost_and_found').delete().eq('id', id);
    if (!error) {
      Swal.fire('Deleted', 'Record remove ho gaya', 'success');
      fetchRealData();
    }
  };

  const renderContent = () => {
    if (activeTab === 'dashboard') {
      return (
        <div className="fade-in">
          <div className="stats-row">
            <div className="s-card green-top"><p>Total Users</p><h3>{data.userCount}</h3></div>
            {/* EXACT MATCHING AS PER YOUR DB VALUES */}
            <div className="s-card red-top"><p>Lost Reports</p><h3>{data.items.filter(i => i.type === 'Lost' || i.type === 'lost').length}</h3></div>
            <div className="s-card blue-top"><p>Found Reports</p><h3>{data.items.filter(i => i.type === 'Found' || i.type === 'found').length}</h3></div>
            <div className="s-card yellow-top"><p>Volunteers</p><h3>{data.volunteers.length}</h3></div>
          </div>
          <div className="welcome-banner">
            <h2>Saylani Management Portal 👋</h2>
            <p>Admin panel synced. You have <b>{data.items.length}</b> reports to manage today.</p>
          </div>
        </div>
      );
    }

    // --- TAB FILTERING: EXACTLY YOUR LOGIC ---
    const filteredList = activeTab === 'volunteers' 
      ? data.volunteers 
      : data.items.filter(i => i.type.toLowerCase() === activeTab.toLowerCase());

    return (
      <div className="fade-in table-card">
        <h3 style={{marginBottom:'20px', color:'#1e293b'}}>{activeTab.toUpperCase()} RECORDS</h3>
        <div className="table-res">
          <table className="m-table">
            <thead>
              {activeTab === 'volunteers' ? (
                <tr><th>Name</th><th>Email</th><th>Event</th><th>Action</th></tr>
              ) : (
                <tr><th>Detail</th><th>Category</th><th>Contact</th><th>Action</th></tr>
              )}
            </thead>
            <tbody>
              {filteredList.length > 0 ? filteredList.map((item) => (
                <tr key={item.id}>
                  {activeTab === 'volunteers' ? (
                    <>
                      <td><b>{item.full_name}</b></td>
                      <td>{item.email}</td>
                      <td>{item.event_name}</td>
                      <td><button onClick={() => deleteItem(item.id)} className="del-btn"><Trash2 size={16}/></button></td>
                    </>
                  ) : (
                    <>
                      <td>
                        <b>{item.item_name}</b>
                        <div style={{fontSize:'11px', color:'#94a3b8'}}>{item.description}</div>
                      </td>
                      <td><span className="tag-gray">{item.category}</span></td>
                      <td>{item.email || item.contact_number}</td>
                      <td><button onClick={() => deleteItem(item.id)} className="del-btn"><Trash2 size={16}/></button></td>
                    </>
                  )}
                </tr>
              )) : (
                <tr><td colSpan="4" style={{textAlign:'center', padding:'40px', color:'#94a3b8'}}>No data found for {activeTab}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{`
        .admin-panel { display: flex; height: 100vh; width: 100vw; background: #f8fafc; font-family: 'Segoe UI', sans-serif; overflow: hidden; }
        .sidebar { width: 260px; background: white; margin: 20px; border-radius: 24px; display: flex; flex-direction: column; padding: 30px 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.03); position: relative; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 20px; border-radius: 14px; color: #64748b; cursor: pointer; font-weight: 600; font-size: 14px; transition: 0.3s; margin-bottom: 5px; }
        .nav-item:hover { background: #f1f5f9; color: #28a745; }
        .nav-item.active { background: #28a745; color: white; box-shadow: 0 8px 15px rgba(40,167,69,0.2); }
        .main-view { flex: 1; padding: 30px; overflow-y: auto; }
        .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .s-card { background: white; padding: 25px; border-radius: 20px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
        .s-card h3 { font-size: 28px; margin: 8px 0 0; color: #1e293b; }
        .s-card p { font-size: 11px; color: #94a3b8; font-weight: 700; text-transform: uppercase; margin: 0; }
        .green-top { border-top: 4px solid #28a745; }
        .red-top { border-top: 4px solid #ef4444; }
        .blue-top { border-top: 4px solid #3b82f6; }
        .yellow-top { border-top: 4px solid #facc15; }
        .welcome-banner { background: white; padding: 25px; border-radius: 20px; border-left: 5px solid #28a745; margin-bottom: 20px; }
        .table-card { background: white; padding: 25px; border-radius: 20px; }
        .m-table { width: 100%; border-collapse: collapse; }
        .m-table th { text-align: left; padding: 15px; color: #94a3b8; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
        .m-table td { padding: 15px; border-bottom: 1px solid #f1f5f9; color: #334155; font-size: 14px; }
        .del-btn { color: #ef4444; background: #fff1f2; border: none; padding: 8px; border-radius: 8px; cursor: pointer; transition: 0.2s; }
        .del-btn:hover { background: #ef4444; color: white; }
        .tag-gray { background: #f1f5f9; color: #475569; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: bold; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (max-width: 900px) { .sidebar { display:none; } .main-view { padding: 15px; } }
      `}</style>

      <div className="admin-panel">
        <aside className="sidebar">
          <div style={{textAlign:'center', marginBottom:'40px'}}>
            <img src="https://www.saylaniwelfare.com/static/media/logo_saylaniwelfare.22bf3906.png" style={{width:'140px'}} alt="Saylani" />
          </div>
          <nav style={{flex:1}}>
            <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}><LayoutDashboard size={18}/> Dashboard</div>
            <div className={`nav-item ${activeTab === 'Lost' ? 'active' : ''}`} onClick={() => setActiveTab('Lost')}><Search size={18}/> Lost Items</div>
            <div className={`nav-item ${activeTab === 'Found' ? 'active' : ''}`} onClick={() => setActiveTab('Found')}><Box size={18}/> Found Items</div>
            <div className={`nav-item ${activeTab === 'volunteers' ? 'active' : ''}`} onClick={() => setActiveTab('volunteers')}><Users size={18}/> Volunteers</div>
          </nav>
          <div className="nav-item" style={{color: '#ef4444', marginTop: 'auto'}} onClick={logout}><LogOut size={18} /> Logout</div>
        </aside>

        <main className="main-view">
          <header style={{display:'flex', justifyContent:'space-between', marginBottom:'25px'}}>
            <h1 style={{fontSize:'1.2rem', color:'#1e293b'}}>Saylani Admin Console</h1>
            <button onClick={fetchRealData} style={{background:'white', border:'1px solid #ddd', padding:'8px 15px', borderRadius:'10px', cursor:'pointer', display:'flex', alignItems:'center', gap:'8px'}}>
                <RefreshCw size={16} className={loading ? 'spin' : ''} /> {loading ? 'Syncing...' : 'Refresh'}
            </button>
          </header>
          {renderContent()}
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;