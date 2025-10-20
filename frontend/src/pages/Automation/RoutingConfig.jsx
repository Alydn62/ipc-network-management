import { useState, useEffect } from 'react';
import * as automationService from '../../services/automation.service';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';

const RoutingConfig = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mode, setMode] = useState('add'); // 'add' or 'delete'

  const [formData, setFormData] = useState({
    device_id: '',
    destination: '',
    mask: '',
    next_hop: '',
    admin_distance: 1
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

    if (!formData.device_id || !formData.destination || !formData.mask || !formData.next_hop) {
      setError('All fields are required');
      return;
    }

    try {
      setProcessing(true);
      setError('');

      const routeData = {
        device_id: formData.device_id,
        destination: formData.destination,
        mask: formData.mask,
        next_hop: formData.next_hop,
        admin_distance: parseInt(formData.admin_distance)
      };

      if (mode === 'add') {
        const response = await automationService.configureRoute(routeData);
        if (response.success) {
          setSuccess(`Route to ${formData.destination} configured successfully`);
        } else {
          setError(response.message || 'Configuration failed');
        }
      } else {
        const response = await automationService.deleteRoute(routeData);
        if (response.success) {
          setSuccess(`Route to ${formData.destination} deleted successfully`);
        } else {
          setError(response.message || 'Deletion failed');
        }
      }

      setFormData({
        device_id: '',
        destination: '',
        mask: '',
        next_hop: '',
        admin_distance: 1
      });
    } catch (err) {
      setError(err.message || `Failed to ${mode} route`);
    } finally {
      setProcessing(false);
    }
  };

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '900px',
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
    required: {
      color: '#dc2626',
      marginLeft: '4px'
    },
    input: {
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      transition: 'border-color 0.2s'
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
    helpText: {
      fontSize: '12px',
      color: '#6b7280',
      marginTop: '4px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px'
    },
    button: {
      padding: '12px 24px',
      backgroundColor: mode === 'delete' ? '#dc2626' : '#3b82f6',
      color: '#ffffff',
      border: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    infoBox: {
      backgroundColor: '#dbeafe',
      border: '1px solid #93c5fd',
      borderRadius: '6px',
      padding: '16px',
      marginTop: '16px'
    },
    infoTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#1e40af',
      marginBottom: '8px'
    },
    infoText: {
      fontSize: '13px',
      color: '#1e40af',
      lineHeight: '1.5'
    },
    example: {
      backgroundColor: '#f3f4f6',
      padding: '12px',
      borderRadius: '4px',
      marginTop: '12px',
      fontSize: '12px',
      fontFamily: 'monospace',
      color: '#374151'
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading routing configuration..." />;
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

      <h1 style={styles.title}>Static Route Configuration</h1>
      <p style={styles.subtitle}>Configure static routes on network devices via SSH</p>

      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            ...(mode === 'add' && styles.tabActive)
          }}
          onClick={() => setMode('add')}
        >
          Add Route
        </button>
        <button
          style={{
            ...styles.tab,
            ...(mode === 'delete' && styles.tabActive)
          }}
          onClick={() => setMode('delete')}
        >
          Delete Route
        </button>
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>
          {mode === 'add' ? 'Add Static Route' : 'Delete Static Route'}
        </h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Select Device<span style={styles.required}>*</span>
            </label>
            <select
              name="device_id"
              value={formData.device_id}
              onChange={handleChange}
              style={styles.select}
              required
            >
              <option value="">Choose a device...</option>
              {devices.filter(d => d.ssh_username).map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} ({device.ip_address})
                </option>
              ))}
            </select>
            <div style={styles.helpText}>Only devices with SSH credentials configured are shown</div>
          </div>

          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                Destination Network<span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 10.0.0.0"
                required
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Subnet Mask<span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="mask"
                value={formData.mask}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 255.255.255.0"
                required
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
          </div>

          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                Next Hop<span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="next_hop"
                value={formData.next_hop}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 192.168.1.1"
                required
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>

            {mode === 'add' && (
              <div style={styles.formGroup}>
                <label style={styles.label}>Administrative Distance</label>
                <input
                  type="number"
                  name="admin_distance"
                  value={formData.admin_distance}
                  onChange={handleChange}
                  style={styles.input}
                  min="1"
                  max="255"
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                />
                <div style={styles.helpText}>Default: 1 (Range: 1-255)</div>
              </div>
            )}
          </div>

          <button
            type="submit"
            style={styles.button}
            disabled={processing}
            onMouseOver={(e) => !processing && (e.target.style.backgroundColor = mode === 'delete' ? '#b91c1c' : '#2563eb')}
            onMouseOut={(e) => (e.target.style.backgroundColor = mode === 'delete' ? '#dc2626' : '#3b82f6')}
          >
            {processing ? 'Processing...' : mode === 'add' ? 'Configure Route' : 'Delete Route'}
          </button>
        </form>

        <div style={styles.infoBox}>
          <div style={styles.infoTitle}>Example Configuration:</div>
          <div style={styles.example}>
            ip route 10.0.0.0 255.255.255.0 192.168.1.1 1
          </div>
          <div style={styles.infoText} style={{ marginTop: '12px' }}>
            This configures a route to network 10.0.0.0/24 via gateway 192.168.1.1 with administrative distance 1.
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutingConfig;
