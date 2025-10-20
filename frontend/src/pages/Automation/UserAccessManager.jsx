import { useState, useEffect } from 'react';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';

const UserAccessManager = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    device_id: '',
    username: '',
    password: '',
    privilege_level: '15'
  });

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('User Access automation module is not yet implemented on the backend');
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
    tabs: {
      display: 'flex',
      gap: '8px',
      marginBottom: '24px',
      borderBottom: '2px solid #e5e7eb'
    },
    tab: {
      padding: '12px 24px',
      backgroundColor: 'transparent',
      border: 'none',
      borderBottom: '2px solid #3b82f6',
      fontSize: '14px',
      fontWeight: '600',
      color: '#3b82f6',
      marginBottom: '-2px'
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
    input: {
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none'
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
      transition: 'background-color 0.2s',
      opacity: 0.5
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
    return <LoadingSpinner message="Loading user access manager..." />;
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

      <h1 style={styles.title}>User Access Manager</h1>
      <p style={styles.subtitle}>Automated user account creation on network devices</p>

      <div style={styles.warningBox}>
        <div style={styles.warningTitle}>⚠ Module Under Development</div>
        <div style={styles.warningText}>
          The user access automation module is currently under development. Backend implementation is pending.
          This interface is ready for integration once the backend endpoints are available.
        </div>
      </div>

      <div style={styles.tabs}>
        <button style={styles.tab}>
          Single User
        </button>
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Create User Account</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select Device</label>
            <select
              name="device_id"
              value={formData.device_id}
              onChange={handleChange}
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

          <div style={styles.formGroup}>
            <label style={styles.label}>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter username"
              disabled
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter password"
              disabled
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Privilege Level</label>
            <select
              name="privilege_level"
              value={formData.privilege_level}
              onChange={handleChange}
              style={styles.select}
              disabled
            >
              <option value="1">1 - User EXEC</option>
              <option value="15">15 - Privileged EXEC</option>
            </select>
          </div>

          <button type="submit" style={styles.button} disabled>
            Create User (Coming Soon)
          </button>
        </form>
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Planned Features</h2>
        <div style={styles.featureList}>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>1</div>
            <div style={styles.featureText}>
              <strong>Single User Creation:</strong> Create individual user accounts on devices via SSH
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>2</div>
            <div style={styles.featureText}>
              <strong>Bulk User Creation:</strong> Upload CSV files to create multiple users at once
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>3</div>
            <div style={styles.featureText}>
              <strong>Privilege Management:</strong> Set appropriate privilege levels (1-15) for different user roles
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>4</div>
            <div style={styles.featureText}>
              <strong>Password Encryption:</strong> Automatic password encryption before deployment
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>5</div>
            <div style={styles.featureText}>
              <strong>User Deletion:</strong> Remove user accounts from devices when access is no longer needed
            </div>
          </div>
          <div style={styles.featureItem}>
            <div style={styles.featureIcon}>6</div>
            <div style={styles.featureText}>
              <strong>Audit Logging:</strong> Track all user creation and deletion actions with timestamps
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserAccessManager;
