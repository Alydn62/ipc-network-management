import { Outlet, Link, useNavigate } from 'react-router-dom';
import * as authService from '../../services/auth.service';

const MainLayout = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
  };

  const containerStyle = {
    display: 'flex',
    minHeight: '100vh',
  };

  const sidebarStyle = {
    width: '250px',
    backgroundColor: '#2d3748',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
  };

  const logoStyle = {
    padding: '24px 20px',
    borderBottom: '1px solid #4a5568',
  };

  const logoTextStyle = {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: 0,
  };

  const navStyle = {
    flex: 1,
    padding: '20px 0',
  };

  const navLinkStyle = {
    display: 'block',
    padding: '12px 20px',
    color: '#e2e8f0',
    textDecoration: 'none',
    fontSize: '14px',
    transition: 'all 0.2s',
  };

  const mainContainerStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f7fafc',
  };

  const topbarStyle = {
    height: '64px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
  };

  const userInfoStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  };

  const userNameStyle = {
    fontSize: '14px',
    fontWeight: '500',
    color: '#2d3748',
  };

  const userRoleStyle = {
    fontSize: '12px',
    color: '#718096',
  };

  const logoutButtonStyle = {
    padding: '8px 16px',
    backgroundColor: '#667eea',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  };

  const contentStyle = {
    flex: 1,
    overflow: 'auto',
  };

  return (
    <div style={containerStyle}>
      {/* Sidebar */}
      <div style={sidebarStyle}>
        <div style={logoStyle}>
          <h1 style={logoTextStyle}>IPC Network</h1>
        </div>

        <nav style={navStyle}>
          <Link
            to="/dashboard"
            style={navLinkStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            📊 Dashboard
          </Link>
          <Link
            to="/devices"
            style={navLinkStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            🖥️ Devices
          </Link>
          <Link
            to="/alerts"
            style={navLinkStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            🚨 Alerts
          </Link>
          <Link
            to="/employees"
            style={navLinkStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            👥 Employees
          </Link>
          <div style={{ ...navLinkStyle, color: '#a0aec0', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', padding: '20px 20px 8px' }}>
            Automation
          </div>
          <Link
            to="/automation/vlan"
            style={{ ...navLinkStyle, paddingLeft: '32px' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            → VLAN Config
          </Link>
          <Link
            to="/automation/routing"
            style={{ ...navLinkStyle, paddingLeft: '32px' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            → Routing
          </Link>
          <Link
            to="/automation/backup"
            style={{ ...navLinkStyle, paddingLeft: '32px' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            → Backups
          </Link>
          <Link
            to="/automation/user-access"
            style={{ ...navLinkStyle, paddingLeft: '32px' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            → User Access
          </Link>
          <Link
            to="/chatbot"
            style={navLinkStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4a5568'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            💬 Chatbot
          </Link>
        </nav>
      </div>

      {/* Main Content Area */}
      <div style={mainContainerStyle}>
        {/* Top Navigation Bar */}
        <div style={topbarStyle}>
          <div></div>
          <div style={userInfoStyle}>
            <div>
              <div style={userNameStyle}>{user?.full_name || user?.username}</div>
              <div style={userRoleStyle}>{user?.role}</div>
            </div>
            <button
              style={logoutButtonStyle}
              onClick={handleLogout}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#5568d3'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#667eea'}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Page Content */}
        <div style={contentStyle}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
