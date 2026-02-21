import React, { useState } from 'react';
import Signup from './Componenet/Signup';
import User from './Componenet/User';
import AdminDashboard from './Componenet/AdminDashboard'; // Naya component

function App() {
  const [page, setPage] = useState('signup');
  const [userEmail, setUserEmail] = useState('');

  const handleLoginSuccess = (email, role) => {
    setUserEmail(email);
    // Role aur Email check logic
    if (role === 'Admin' && email.includes('32')) {
      setPage('admin-panel');
    } else {
      setPage('user-panel');
    }
  };

  const handleLogout = () => {
    setUserEmail('');
    setPage('signup');
  };

  const renderPage = () => {
    switch (page) {
      case 'signup':
        return <Signup onLoginSuccess={handleLoginSuccess} />;
      case 'user-panel':
        return <User logout={handleLogout} userEmail={userEmail} />;
      case 'admin-panel':
        return <AdminDashboard logout={handleLogout} userEmail={userEmail} />;
      default:
        return <Signup onLoginSuccess={handleLoginSuccess} />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-100 overflow-x-hidden">
      {renderPage()}
    </div>
  );
}

export default App;