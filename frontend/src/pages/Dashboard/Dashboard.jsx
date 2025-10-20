import { useState, useEffect } from 'react';
import * as deviceService from '../../services/device.service';

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, up: 0, down: 0, warning: 0 });
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [statsResponse, devicesResponse] = await Promise.all([
        deviceService.getDeviceStats(),
        deviceService.getAllDevices(),
      ]);

      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      if (devicesResponse.success) {
        setDevices(devicesResponse.data);
      }

      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Auto-refresh every 60 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const containerStyle = {
    padding: '24px',
  };

  const headerStyle = {
    marginBottom: '24px',
  };

  const titleStyle = {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: '8px',
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: '#718096',
  };

  const statsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  };

  const statCardStyle = (color) => ({
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    borderLeft: `4px solid ${color}`,
  });

  const statLabelStyle = {
    fontSize: '13px',
    fontWeight: '600',
    color: '#718096',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  const statValueStyle = {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#1a202c',
  };

  const tableContainerStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  };

  const tableHeaderStyle = {
    padding: '20px 24px',
    borderBottom: '1px solid #e2e8f0',
  };

  const tableTitleStyle = {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a202c',
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
  };

  const thStyle = {
    padding: '16px 24px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: '600',
    color: '#718096',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    backgroundColor: '#f7fafc',
    borderBottom: '1px solid #e2e8f0',
  };

  const tdStyle = {
    padding: '16px 24px',
    fontSize: '14px',
    color: '#2d3748',
    borderBottom: '1px solid #e2e8f0',
  };

  const statusBadgeStyle = (status) => {
    const colors = {
      up: { bg: '#c6f6d5', color: '#22543d' },
      down: { bg: '#fed7d7', color: '#742a2a' },
      warning: { bg: '#feebc8', color: '#7c2d12' },
    };

    const colorSet = colors[status] || colors.warning;

    return {
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: '600',
      backgroundColor: colorSet.bg,
      color: colorSet.color,
      textTransform: 'uppercase',
    };
  };

  const errorStyle = {
    backgroundColor: '#fed7d7',
    border: '1px solid #fc8181',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '20px',
    color: '#742a2a',
  };

  const loadingStyle = {
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px',
    color: '#718096',
  };

  if (loading) {
    return <div style={containerStyle}><div style={loadingStyle}>Loading...</div></div>;
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Dashboard</h1>
        <p style={subtitleStyle}>Network device monitoring overview</p>
      </div>

      {error && (
        <div style={errorStyle}>{error}</div>
      )}

      {/* Stats Cards */}
      <div style={statsGridStyle}>
        <div style={statCardStyle('#667eea')}>
          <div style={statLabelStyle}>Total Devices</div>
          <div style={statValueStyle}>{stats.total}</div>
        </div>

        <div style={statCardStyle('#48bb78')}>
          <div style={statLabelStyle}>Online</div>
          <div style={statValueStyle}>{stats.up}</div>
        </div>

        <div style={statCardStyle('#f56565')}>
          <div style={statLabelStyle}>Offline</div>
          <div style={statValueStyle}>{stats.down}</div>
        </div>

        <div style={statCardStyle('#ed8936')}>
          <div style={statLabelStyle}>Warning</div>
          <div style={statValueStyle}>{stats.warning}</div>
        </div>
      </div>

      {/* Devices Table */}
      <div style={tableContainerStyle}>
        <div style={tableHeaderStyle}>
          <h2 style={tableTitleStyle}>Devices</h2>
        </div>

        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>IP Address</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Location</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Managed By</th>
            </tr>
          </thead>
          <tbody>
            {devices.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ ...tdStyle, textAlign: 'center', color: '#718096' }}>
                  No devices found
                </td>
              </tr>
            ) : (
              devices.map((device) => (
                <tr key={device.id}>
                  <td style={tdStyle}>{device.name}</td>
                  <td style={tdStyle}>{device.ip_address}</td>
                  <td style={tdStyle}>{device.device_type}</td>
                  <td style={tdStyle}>{device.location}</td>
                  <td style={tdStyle}>
                    <span style={statusBadgeStyle(device.status)}>
                      {device.status}
                    </span>
                  </td>
                  <td style={tdStyle}>{device.employee_name || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
