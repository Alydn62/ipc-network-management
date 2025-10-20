import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as deviceService from '../../services/device.service';
import * as snmpService from '../../services/snmp.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';
import StatusBadge from '../../components/StatusBadge';
import MetricsChart from '../../components/MetricsChart';

const DeviceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [device, setDevice] = useState(null);
  const [metrics, setMetrics] = useState([]);
  const [latestMetrics, setLatestMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    loadDeviceData();
    const interval = setInterval(() => {
      loadMetrics();
    }, 30000); // Refresh metrics every 30 seconds

    return () => clearInterval(interval);
  }, [id]);

  const loadDeviceData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load device info (CRITICAL - must succeed)
      try {
        await loadDevice();
      } catch (err) {
        console.error('Failed to load device:', err);
        setError(err.message || 'Failed to load device');
        setLoading(false);
        return; // Stop if device load fails
      }

      // Load metrics (OPTIONAL - can fail gracefully)
      await loadMetrics();
      await loadLatestMetrics();

    } catch (err) {
      console.error('Error in loadDeviceData:', err);
      setError(err.message || 'Failed to load device data');
    } finally {
      setLoading(false);
    }
  };

  const loadDevice = async () => {
    console.log('Loading device with ID:', id);
    const response = await deviceService.getDeviceById(id);
    if (!response || !response.success) {
      throw new Error(response?.message || 'Device not found');
    }
    console.log('Device loaded successfully:', response.data?.name);
    setDevice(response.data);
  };

  const loadMetrics = async () => {
    try {
      console.log('Loading metrics for device:', id);
      const response = await snmpService.getDeviceMetrics(id);
      const metricsData = response?.data || [];
      console.log('Metrics loaded:', metricsData.length, 'entries');
      // Get last 20 entries for chart
      setMetrics(metricsData.slice(-20));
    } catch (err) {
      console.warn('Metrics unavailable (non-critical):', err.message);
      setMetrics([]); // Show empty instead of error
    }
  };

  const loadLatestMetrics = async () => {
    try {
      console.log('Loading latest metrics for device:', id);
      const response = await snmpService.getLatestMetrics(id);
      console.log('Latest metrics loaded:', response?.data ? 'Yes' : 'No');
      setLatestMetrics(response?.data || null);
    } catch (err) {
      console.warn('Latest metrics unavailable (non-critical):', err.message);
      setLatestMetrics(null); // Show no metrics instead of error
    }
  };

  const handlePollDevice = async () => {
    try {
      setPolling(true);
      setError('');
      const response = await snmpService.pollDevice(id);
      if (response.success) {
        setSuccess('Device polled successfully');
        await loadMetrics();
        await loadLatestMetrics();
        await loadDevice();
      } else {
        setError(response.message || 'Polling failed');
      }
    } catch (err) {
      setError(err.message || 'Failed to poll device');
    } finally {
      setPolling(false);
    }
  };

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
    backButton: {
      display: 'inline-block',
      color: '#3b82f6',
      textDecoration: 'none',
      fontSize: '14px',
      marginBottom: '12px',
      cursor: 'pointer'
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
    buttonSecondary: {
      padding: '10px 20px',
      backgroundColor: '#ffffff',
      color: '#3b82f6',
      border: '1px solid #3b82f6',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
      whiteSpace: 'nowrap'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '20px',
      marginBottom: '24px'
    },
    card: {
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb'
    },
    cardTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '16px',
      paddingBottom: '12px',
      borderBottom: '1px solid #e5e7eb'
    },
    infoGrid: {
      display: 'grid',
      gap: '12px'
    },
    infoRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '8px 0',
      borderBottom: '1px solid #f3f4f6'
    },
    infoLabel: {
      fontSize: '14px',
      color: '#6b7280',
      fontWeight: '500'
    },
    infoValue: {
      fontSize: '14px',
      color: '#1f2937',
      fontWeight: '600',
      textAlign: 'right'
    },
    metricsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginBottom: '16px'
    },
    metricCard: {
      backgroundColor: '#f9fafb',
      padding: '16px',
      borderRadius: '6px',
      textAlign: 'center'
    },
    metricLabel: {
      fontSize: '12px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    metricValue: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#1f2937'
    },
    metricUnit: {
      fontSize: '14px',
      color: '#6b7280',
      marginLeft: '4px'
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading device details..." />;
  }

  if (!device) {
    return (
      <div style={styles.container}>
        <ErrorMessage message="Device not found" />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <a
            style={styles.backButton}
            onClick={() => navigate('/devices')}
          >
            ← Back to Devices
          </a>
          <h1 style={styles.title}>{device.name}</h1>
          <p style={styles.subtitle}>{device.ip_address}</p>
        </div>
        <div style={styles.headerRight}>
          <button
            style={styles.buttonSecondary}
            onClick={handlePollDevice}
            disabled={polling}
            onMouseOver={(e) => !polling && (e.target.style.backgroundColor = '#f3f4f6')}
            onMouseOut={(e) => (e.target.style.backgroundColor = '#ffffff')}
          >
            {polling ? 'Polling...' : 'Poll Now'}
          </button>
          {isAdmin && (
            <button
              style={styles.button}
              onClick={() => navigate(`/devices/${id}/edit`)}
              onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
            >
              Edit Device
            </button>
          )}
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Device Information</h2>
          <div style={styles.infoGrid}>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Status</span>
              <StatusBadge status={device.status} type="device" />
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Type</span>
              <span style={styles.infoValue}>{device.device_type?.replace('_', ' ')}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Description</span>
              <span style={styles.infoValue}>{device.description || '-'}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Location</span>
              <span style={styles.infoValue}>{device.location || '-'}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>SNMP Community</span>
              <span style={styles.infoValue}>{device.snmp_community || '-'}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>SNMP Version</span>
              <span style={styles.infoValue}>{device.snmp_version || '-'}</span>
            </div>
          </div>
        </div>

        {latestMetrics && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Current Metrics</h2>
            <div style={styles.metricsGrid}>
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>CPU Usage</div>
                <div>
                  <span style={styles.metricValue}>
                    {latestMetrics.cpu_usage?.toFixed(1) || '-'}
                  </span>
                  <span style={styles.metricUnit}>%</span>
                </div>
              </div>
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>Memory Usage</div>
                <div>
                  <span style={styles.metricValue}>
                    {latestMetrics.memory_usage?.toFixed(1) || '-'}
                  </span>
                  <span style={styles.metricUnit}>%</span>
                </div>
              </div>
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>Bandwidth In</div>
                <div>
                  <span style={styles.metricValue}>
                    {latestMetrics.bandwidth_in?.toFixed(2) || '-'}
                  </span>
                  <span style={styles.metricUnit}>Mbps</span>
                </div>
              </div>
              <div style={styles.metricCard}>
                <div style={styles.metricLabel}>Bandwidth Out</div>
                <div>
                  <span style={styles.metricValue}>
                    {latestMetrics.bandwidth_out?.toFixed(2) || '-'}
                  </span>
                  <span style={styles.metricUnit}>Mbps</span>
                </div>
              </div>
            </div>
            {latestMetrics.timestamp && (
              <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', marginTop: '12px' }}>
                Last updated: {new Date(latestMetrics.timestamp).toLocaleString()}
              </div>
            )}
          </div>
        )}
      </div>

      {metrics.length > 0 && (
        <>
          <MetricsChart
            data={metrics}
            metrics={['cpu_usage', 'memory_usage']}
            title="CPU & Memory Usage"
            height={300}
          />
          <MetricsChart
            data={metrics}
            metrics={['bandwidth_in', 'bandwidth_out']}
            title="Bandwidth Usage"
            height={300}
          />
        </>
      )}

      {metrics.length === 0 && (
        <div style={styles.card}>
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            No metrics data available. Click "Poll Now" to collect metrics.
          </div>
        </div>
      )}
    </div>
  );
};

export default DeviceDetail;
