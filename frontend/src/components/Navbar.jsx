import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: '#0052cc',
      color: 'white',
      padding: '16px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <h1 style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
        Project Manager
      </h1>
      {user && (
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span>{user.name}</span>
          <button onClick={handleLogout} className="btn" style={{ background: 'white', color: '#0052cc' }}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;