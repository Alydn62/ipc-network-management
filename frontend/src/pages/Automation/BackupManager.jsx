import { useState, useEffect } from 'react';
import * as automationService from '../../services/automation.service';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';

const BackupManager = () => {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      setLoading(true);
      const response = await deviceService.getAllDevices();
      setDevices(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  };

  const handleBackup = async () => {
    if (!selectedDevice) {
      setError('Please select a device');
      return;
    }

    try {
      setProcessing(true);
      setError('');
      // Placeholder - backend not implemented yet
      setError('Backup automation module is not yet implemented on the backend');
    } catch (err) {
      setError(err.message || 'Failed to create backup');
    } finally {
      setProcessing(false);
    }
  };

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '1000px',
      margin: '0 auto'
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#1f2937',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '24px'
    },
    card: {
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      marginBottom: '24px',
      border: '1px solid #e5e7eb'
    },
    cardTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '16px',
      paddingBottom: '12px',
      borderBottom: '1px solid #e5e7eb'
    },
    form: {
      display: 'grid',
      gap: '16px'
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    label: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151'
    },
    select: {
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      outline: 'none'
    },
    button: {
      padding: '12px 24px',
      backgroundColor: '#3b82f6',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    warningBox: {
      backgroundColor: '#fef3c7',
      border: '1px solid #fbbf24',
      borderRadius: '6px',
      padding: '16px',
      marginBottom: '24px'
    },
    warningTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#92400e',
      marginBottom: '8px'
    },
    warningText: {
      fontSize: '13px',
      color: '#92400e',
      lineHeight: '1.5'
    },
    featureList: {
      marginTop: '16px'
    },
    featureItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      padding: '12px',
      backgroundColor: '#f9fafb',
      borderRadius: '6px',
      marginBottom: '8px'
    },
    featureIcon: {
      width: '20px',
      height: '20px',
      backgroundColor: '#dbeafe',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#3b82f6',
      fontSize: '12px',
      fontWeight: '600',
      flexShrink: 0
    },
    featureText: {
      fontSize: '14px',
      color: '#374151',
      lineHeight: '1.5'
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading backup manager..." />;
  }

  if (!isAdmin) {
    return (
      <div style={styles.container}>
        <ErrorMessage message="Access denied. Admin privileges required." />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <h1 style={styles.title}>Backup Manager</h1>
      <p style={styles.subtitle}>Automated device configuration backup and restore</p>

      <div style={styles.warningBox}>
        <div style={styles.warningTitle}>⚠ Module Under Development</div>
        <div style={styles.warningText}>
          The backup automation module is currently under development. Backend implementation is pending.
          This interface is ready for integration once the backend endpoints are available.
        </div>
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Create Backup</h2>
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select Device</label>
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              style={styles.select}
              disabled
            >
              <option value="">Choose a device...</option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} ({device.ip_address})
                </option>
              ))}
            </select>
          </div>

          <button
            style={{...styles.button, opacity: 0.5}}
            disabled
          >
            Create Backup (Coming Soon)
          </button>
        </div>
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Planned Features</h2>
        <div style={styles.featureList}>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>1</div>
            <div style={styles.featureText}>
              <strong>Manual Backup:</strong> Create on-demand backups of device configurations via SSH
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>2</div>
            <div style={styles.featureText}>
              <strong>Scheduled Backups:</strong> Automatically backup configurations daily, weekly, or monthly
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>3</div>
            <div style={styles.featureText}>
              <strong>Backup History:</strong> View and manage all historical backups with timestamps
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>4</div>
            <div style={styles.featureText}>
              <strong>Configuration Restore:</strong> Restore previous configurations to devices
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>5</div>
            <div style={styles.featureText}>
              <strong>Backup Comparison:</strong> Compare configurations between different backup versions
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>6</div>
            <div style={styles.featureText}>
              <strong>Export/Download:</strong> Download backup files for offline storage
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupManager;
