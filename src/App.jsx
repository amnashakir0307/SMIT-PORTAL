import React, { useState } from 'react';
import Signup from './Componenet/Signup';
import User from './Componenet/User';
import AdminDashboard from './Componenet/AdminDashboard';

function App() {
  const [page, setPage] = useState('signup');
  const [userEmail, setUserEmail] = useState('');

  const handleLoginSuccess = (email, role) => {
    setUserEmail(email);
    if (role === 'Admin' && email.includes('32')) {
      setPage('admin-panel');
    } else {
      setPage('user-panel');
    }
  };

  // Ye function handle karega page change ko
  const navigateTo = (targetPage) => {
    if (targetPage === 'login' || targetPage === 'signup') {
        setUserEmail('');
        setPage('signup');
    } else {
        setPage(targetPage);
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'signup':
        return <Signup onLoginSuccess={handleLoginSuccess} />;
      case 'user-panel':
        // YAHAN FIX HAI: setPage bhejna hai logout ki jagah
        return <User setPage={navigateTo} userEmail={userEmail} />;
      case 'admin-panel':
        // Admin ke liye bhi same logic
        return <AdminDashboard setPage={navigateTo} userEmail={userEmail} />;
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