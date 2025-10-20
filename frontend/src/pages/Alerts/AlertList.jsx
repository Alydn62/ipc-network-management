import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as alertService from '../../services/alert.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';
import StatusBadge from '../../components/StatusBadge';

const AlertList = () => {
  const navigate = useNavigate();
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [alertHistory, setAlertHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tab, setTab] = useState('active'); // 'active' or 'history'
  const [severityFilter, setSeverityFilter] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    loadAlerts();
    loadStats();

    if (autoRefresh) {
      const interval = setInterval(() => {
        loadAlerts();
        loadStats();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(interval);
    }
  }, [tab, severityFilter, autoRefresh]);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      setError('');

      if (tab === 'active') {
        const filters = severityFilter ? { severity: severityFilter } : {};
        const response = await alertService.getActiveAlerts(filters);
        setActiveAlerts(response.data || []);
      } else {
        const filters = severityFilter ? { severity: severityFilter } : {};
        const response = await alertService.getAlertHistory(filters);
        setAlertHistory(response.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await alertService.getAlertStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleAcknowledge = async (alertId, deviceName) => {
    try {
      await alertService.acknowledgeAlert(alertId, {
        acknowledged_by: user.username || user.email
      });
      setSuccess(`Alert for "${deviceName}" acknowledged`);
      loadAlerts();
      loadStats();
    } catch (err) {
      setError(err.message || 'Failed to acknowledge alert');
    }
  };

  const alerts = tab === 'active' ? activeAlerts : alertHistory;

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '1400px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '16px'
    },
    headerLeft: {
      flex: 1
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
    headerRight: {
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap'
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
      transition: 'background-color 0.2s',
      whiteSpace: 'nowrap'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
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
    tabs: {
      display: 'flex',
      gap: '8px',
      marginBottom: '16px',
      borderBottom: '2px solid #e5e7eb',
      paddingBottom: '0'
    },
    tab: {
      padding: '12px 24px',
      backgroundColor: 'transparent',
      border: 'none',
      borderBottom: '2px solid transparent',
      fontSize: '14px',
      fontWeight: '600',
      color: '#6b7280',
      cursor: 'pointer',
      transition: 'all 0.2s',
      marginBottom: '-2px'
    },
    tabActive: {
      color: '#3b82f6',
      borderBottomColor: '#3b82f6'
    },
    controls: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '24px',
      alignItems: 'center'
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
    checkbox: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#374151'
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
    deviceName: {
      fontWeight: '600',
      marginBottom: '4px'
    },
    message: {
      fontSize: '13px',
      color: '#6b7280'
    },
    timestamp: {
      fontSize: '12px',
      color: '#9ca3af'
    },
    actionButton: {
      padding: '6px 12px',
      fontSize: '12px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      backgroundColor: '#dbeafe',
      color: '#3b82f6'
    },
    emptyState: {
      padding: '60px 20px',
      textAlign: 'center',
      color: '#6b7280'
    }
  };

  if (loading && !alerts.length) {
    return <LoadingSpinner message="Loading alerts..." />;
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h1 style={styles.title}>Alerts</h1>
          <p style={styles.subtitle}>Monitor and manage system alerts</p>
        </div>
        <div style={styles.headerRight}>
          {isAdmin && (
            <button
              style={styles.button}
              onClick={() => navigate('/alerts/rules')}
              onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
            >
              Manage Rules
            </button>
          )}
        </div>
      </div>

      {stats && (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Total Active</div>
            <div style={styles.statValue}>{stats.total || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Critical</div>
            <div style={{ ...styles.statValue, color: '#dc2626' }}>{stats.critical || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Warning</div>
            <div style={{ ...styles.statValue, color: '#d97706' }}>{stats.warning || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Info</div>
            <div style={{ ...styles.statValue, color: '#3b82f6' }}>{stats.info || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Unacknowledged</div>
            <div style={{ ...styles.statValue, color: '#ef4444' }}>{stats.unacknowledged || 0}</div>
          </div>
        </div>
      )}

      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            ...(tab === 'active' && styles.tabActive)
          }}
          onClick={() => setTab('active')}
        >
          Active Alerts ({activeAlerts.length})
        </button>
        <button
          style={{
            ...styles.tab,
            ...(tab === 'history' && styles.tabActive)
          }}
          onClick={() => setTab('history')}
        >
          History
        </button>
      </div>

      <div style={styles.controls}>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          style={styles.select}
        >
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
        </select>
        <label style={styles.checkbox}>
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
          />
          Auto-refresh (30s)
        </label>
        <button
          style={{ ...styles.actionButton, marginLeft: 'auto' }}
          onClick={loadAlerts}
          onMouseOver={(e) => e.target.style.backgroundColor = '#bfdbfe'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#dbeafe'}
        >
          Refresh Now
        </button>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Device</th>
              <th style={styles.th}>Severity</th>
              <th style={styles.th}>Message</th>
              <th style={styles.th}>Time</th>
              {tab === 'active' && <th style={styles.th}>Status</th>}
              {tab === 'active' && <th style={styles.th}>Action</th>}
              {tab === 'history' && <th style={styles.th}>Resolved</th>}
            </tr>
          </thead>
          <tbody>
            {alerts.length === 0 ? (
              <tr>
                <td colSpan={tab === 'active' ? '6' : '5'} style={styles.td}>
                  <div style={styles.emptyState}>
                    {tab === 'active'
                      ? 'No active alerts. All systems operational.'
                      : 'No alert history available.'}
                  </div>
                </td>
              </tr>
            ) : (
              alerts.map((alert) => (
                <tr key={alert.id}>
                  <td style={styles.td}>
                    <div style={styles.deviceName}>{alert.device_name}</div>
                    <div style={styles.message}>{alert.rule_name}</div>
                  </td>
                  <td style={styles.td}>
                    <StatusBadge status={alert.severity} type="alert" />
                  </td>
                  <td style={styles.td}>
                    <div>{alert.message}</div>
                    {alert.metric_value !== null && (
                      <div style={styles.timestamp}>
                        Value: {alert.metric_value.toFixed(2)}
                      </div>
                    )}
                  </td>
                  <td style={styles.td}>
                    <div>{new Date(alert.triggered_at).toLocaleDateString()}</div>
                    <div style={styles.timestamp}>
                      {new Date(alert.triggered_at).toLocaleTimeString()}
                    </div>
                  </td>
                  {tab === 'active' && (
                    <>
                      <td style={styles.td}>
                        {alert.acknowledged ? (
                          <div>
                            <div style={{ color: '#059669', fontWeight: '600', fontSize: '12px' }}>
                              Acknowledged
                            </div>
                            <div style={styles.timestamp}>
                              by {alert.acknowledged_by}
                            </div>
                          </div>
                        ) : (
                          <div style={{ color: '#ef4444', fontWeight: '600', fontSize: '12px' }}>
                            Pending
                          </div>
                        )}
                      </td>
                      <td style={styles.td}>
                        {!alert.acknowledged && isAdmin && (
                          <button
                            style={styles.actionButton}
                            onClick={() => handleAcknowledge(alert.id, alert.device_name)}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#bfdbfe'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#dbeafe'}
                          >
                            Acknowledge
                          </button>
                        )}
                      </td>
                    </>
                  )}
                  {tab === 'history' && (
                    <td style={styles.td}>
                      {alert.resolved_at ? (
                        <>
                          <div>{new Date(alert.resolved_at).toLocaleDateString()}</div>
                          <div style={styles.timestamp}>
                            {new Date(alert.resolved_at).toLocaleTimeString()}
                          </div>
                        </>
                      ) : (
                        '-'
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AlertList;
