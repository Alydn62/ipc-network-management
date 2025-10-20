import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';
import StatusBadge from '../../components/StatusBadge';

const DeviceList = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [stats, setStats] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    loadDevices();
    loadStats();
  }, [statusFilter, typeFilter]);

  const loadDevices = async () => {
    try {
      setLoading(true);
      setError('');
      const filters = {};
      if (statusFilter) filters.status = statusFilter;
      if (typeFilter) filters.type = typeFilter;

      const response = await deviceService.getAllDevices(filters);
      setDevices(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await deviceService.getDeviceStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleDelete = async (deviceId, deviceName) => {
    if (!window.confirm(`Are you sure you want to delete device "${deviceName}"?`)) {
      return;
    }

    try {
      await deviceService.deleteDevice(deviceId);
      setSuccess(`Device "${deviceName}" deleted successfully`);
      loadDevices();
      loadStats();
    } catch (err) {
      setError(err.message || 'Failed to delete device');
    }
  };

  const filteredDevices = devices.filter((device) => {
    const matchesSearch =
      device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.ip_address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.location?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '1400px',
      margin: '0 auto'
    },
    header: {
      marginBottom: '24px'
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#1f2937',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#6b7280'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: '#ffffff',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb'
    },
    statLabel: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    statValue: {
      fontSize: '32px',
      fontWeight: '700',
      color: '#1f2937'
    },
    controls: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '24px',
      alignItems: 'center'
    },
    searchInput: {
      flex: '1',
      minWidth: '250px',
      padding: '10px 16px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none'
    },
    select: {
      padding: '10px 16px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      outline: 'none'
    },
    button: {
      padding: '10px 20px',
      backgroundColor: '#3b82f6',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    buttonSecondary: {
      padding: '10px 20px',
      backgroundColor: '#ffffff',
      color: '#3b82f6',
      border: '1px solid #3b82f6',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    tableContainer: {
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      backgroundColor: '#f9fafb',
      padding: '12px 16px',
      textAlign: 'left',
      fontSize: '12px',
      fontWeight: '600',
      color: '#6b7280',
      textTransform: 'uppercase',
      borderBottom: '1px solid #e5e7eb'
    },
    td: {
      padding: '16px',
      borderBottom: '1px solid #e5e7eb',
      fontSize: '14px',
      color: '#1f2937'
    },
    actionsCell: {
      display: 'flex',
      gap: '8px',
      justifyContent: 'flex-end'
    },
    actionButton: {
      padding: '6px 12px',
      fontSize: '12px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    viewButton: {
      backgroundColor: '#dbeafe',
      color: '#3b82f6'
    },
    editButton: {
      backgroundColor: '#fef3c7',
      color: '#d97706'
    },
    deleteButton: {
      backgroundColor: '#fee2e2',
      color: '#dc2626'
    },
    emptyState: {
      padding: '60px 20px',
      textAlign: 'center',
      color: '#6b7280'
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading devices..." />;
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <div style={styles.header}>
        <h1 style={styles.title}>Devices</h1>
        <p style={styles.subtitle}>Manage and monitor network devices</p>
      </div>

      {stats && (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Total Devices</div>
            <div style={styles.statValue}>{stats.total || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Online</div>
            <div style={{ ...styles.statValue, color: '#059669' }}>{stats.up || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Offline</div>
            <div style={{ ...styles.statValue, color: '#dc2626' }}>{stats.down || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Warning</div>
            <div style={{ ...styles.statValue, color: '#d97706' }}>{stats.warning || 0}</div>
          </div>
        </div>
      )}

      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search devices..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={styles.select}
        >
          <option value="">All Status</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="warning">Warning</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={styles.select}
        >
          <option value="">All Types</option>
          <option value="router">Router</option>
          <option value="switch">Switch</option>
          <option value="firewall">Firewall</option>
          <option value="access_point">Access Point</option>
          <option value="server">Server</option>
        </select>
        <button
          style={styles.buttonSecondary}
          onClick={loadDevices}
        >
          Refresh
        </button>
        {isAdmin && (
          <button
            style={styles.button}
            onClick={() => navigate('/devices/new')}
            onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
          >
            + Add Device
          </button>
        )}
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>IP Address</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Location</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDevices.length === 0 ? (
              <tr>
                <td colSpan="6" style={styles.td}>
                  <div style={styles.emptyState}>
                    No devices found. {isAdmin && 'Click "Add Device" to create one.'}
                  </div>
                </td>
              </tr>
            ) : (
              filteredDevices.map((device) => (
                <tr key={device.id}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: '600' }}>{device.name}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {device.manufacturer} {device.model}
                    </div>
                  </td>
                  <td style={styles.td}>{device.ip_address}</td>
                  <td style={{ ...styles.td, textTransform: 'capitalize' }}>
                    {device.device_type?.replace('_', ' ')}
                  </td>
                  <td style={styles.td}>{device.location || '-'}</td>
                  <td style={styles.td}>
                    <StatusBadge status={device.status} type="device" />
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionsCell}>
                      <button
                        style={{ ...styles.actionButton, ...styles.viewButton }}
                        onClick={() => navigate(`/devices/${device.id}`)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#bfdbfe'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#dbeafe'}
                      >
                        View
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            style={{ ...styles.actionButton, ...styles.editButton }}
                            onClick={() => navigate(`/devices/${device.id}/edit`)}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#fde68a'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#fef3c7'}
                          >
                            Edit
                          </button>
                          <button
                            style={{ ...styles.actionButton, ...styles.deleteButton }}
                            onClick={() => handleDelete(device.id, device.name)}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#fecaca'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#fee2e2'}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DeviceList;
