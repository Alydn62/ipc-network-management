import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';

const DeviceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    ip_address: '',
    device_type: 'router',
    manufacturer: '',
    model: '',
    location: '',
    snmp_community: 'public',
    snmp_version: '2c',
    snmp_port: 161,
    status: 'offline',
    ssh_username: '',
    ssh_password: '',
    ssh_port: 22
  });

  useEffect(() => {
    if (isEdit) {
      loadDevice();
    }
  }, [id]);

  const loadDevice = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await deviceService.getDeviceById(id);
      setFormData({
        name: response.data.name || '',
        ip_address: response.data.ip_address || '',
        device_type: response.data.device_type || 'router',
        manufacturer: response.data.manufacturer || '',
        model: response.data.model || '',
        location: response.data.location || '',
        snmp_community: response.data.snmp_community || 'public',
        snmp_version: response.data.snmp_version || '2c',
        snmp_port: response.data.snmp_port || 161,
        status: response.data.status || 'offline',
        ssh_username: response.data.ssh_username || '',
        ssh_password: '', // Don't populate password for security
        ssh_port: response.data.ssh_port || 22
      });
    } catch (err) {
      setError(err.message || 'Failed to load device');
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

    // Validation
    if (!formData.name || !formData.ip_address) {
      setError('Name and IP address are required');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const dataToSend = { ...formData };
      // Remove empty SSH password on edit if not changed
      if (isEdit && !dataToSend.ssh_password) {
        delete dataToSend.ssh_password;
      }

      if (isEdit) {
        await deviceService.updateDevice(id, dataToSend);
        setSuccess('Device updated successfully');
        setTimeout(() => navigate(`/devices/${id}`), 1500);
      } else {
        const response = await deviceService.createDevice(dataToSend);
        setSuccess('Device created successfully');
        setTimeout(() => navigate(`/devices/${response.data.id}`), 1500);
      }
    } catch (err) {
      setError(err.message || `Failed to ${isEdit ? 'update' : 'create'} device`);
    } finally {
      setSaving(false);
    }
  };

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '800px',
      margin: '0 auto'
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
      color: '#6b7280',
      marginBottom: '24px'
    },
    form: {
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb'
    },
    section: {
      marginBottom: '24px',
      paddingBottom: '24px',
      borderBottom: '1px solid #e5e7eb'
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '16px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '6px'
    },
    required: {
      color: '#dc2626',
      marginLeft: '4px'
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      transition: 'border-color 0.2s',
      boxSizing: 'border-box'
    },
    select: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      outline: 'none',
      transition: 'border-color 0.2s',
      boxSizing: 'border-box'
    },
    helpText: {
      fontSize: '12px',
      color: '#6b7280',
      marginTop: '4px'
    },
    actions: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end',
      marginTop: '24px'
    },
    button: {
      padding: '10px 24px',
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
      padding: '10px 24px',
      backgroundColor: '#ffffff',
      color: '#6b7280',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s'
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading device..." />;
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <a
        style={styles.backButton}
        onClick={() => navigate(isEdit ? `/devices/${id}` : '/devices')}
      >
        ← Back
      </a>
      <h1 style={styles.title}>{isEdit ? 'Edit Device' : 'Add New Device'}</h1>
      <p style={styles.subtitle}>
        {isEdit ? 'Update device information' : 'Configure a new network device for monitoring'}
      </p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Basic Information</h2>
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                Device Name<span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Core Switch 1"
                required
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                IP Address<span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="ip_address"
                value={formData.ip_address}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 192.168.1.1"
                required
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
          </div>
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Device Type</label>
              <select
                name="device_type"
                value={formData.device_type}
                onChange={handleChange}
                style={styles.select}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              >
                <option value="router">Router</option>
                <option value="switch">Switch</option>
                <option value="firewall">Firewall</option>
                <option value="access_point">Access Point</option>
                <option value="server">Server</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                style={styles.select}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              >
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="warning">Warning</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Manufacturer</label>
              <input
                type="text"
                name="manufacturer"
                value={formData.manufacturer}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Cisco"
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Model</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Catalyst 2960"
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              style={styles.input}
              placeholder="e.g., Server Room A"
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>SNMP Configuration</h2>
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>SNMP Community</label>
              <input
                type="text"
                name="snmp_community"
                value={formData.snmp_community}
                onChange={handleChange}
                style={styles.input}
                placeholder="public"
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
              <div style={styles.helpText}>SNMP community string for polling</div>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>SNMP Version</label>
              <select
                name="snmp_version"
                value={formData.snmp_version}
                onChange={handleChange}
                style={styles.select}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              >
                <option value="1">v1</option>
                <option value="2c">v2c</option>
              </select>
            </div>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>SNMP Port</label>
            <input
              type="number"
              name="snmp_port"
              value={formData.snmp_port}
              onChange={handleChange}
              style={styles.input}
              placeholder="161"
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>
        </div>

        <div style={{ ...styles.section, borderBottom: 'none', paddingBottom: 0 }}>
          <h2 style={styles.sectionTitle}>SSH Configuration (Optional)</h2>
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>SSH Username</label>
              <input
                type="text"
                name="ssh_username"
                value={formData.ssh_username}
                onChange={handleChange}
                style={styles.input}
                placeholder="admin"
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
              <div style={styles.helpText}>For automation tasks</div>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>SSH Password</label>
              <input
                type="password"
                name="ssh_password"
                value={formData.ssh_password}
                onChange={handleChange}
                style={styles.input}
                placeholder={isEdit ? 'Leave blank to keep current' : ''}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>SSH Port</label>
            <input
              type="number"
              name="ssh_port"
              value={formData.ssh_port}
              onChange={handleChange}
              style={styles.input}
              placeholder="22"
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            style={styles.buttonSecondary}
            onClick={() => navigate(isEdit ? `/devices/${id}` : '/devices')}
            onMouseOver={(e) => e.target.style.backgroundColor = '#f9fafb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#ffffff'}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={styles.button}
            disabled={saving}
            onMouseOver={(e) => !saving && (e.target.style.backgroundColor = '#2563eb')}
            onMouseOut={(e) => (e.target.style.backgroundColor = '#3b82f6')}
          >
            {saving ? 'Saving...' : isEdit ? 'Update Device' : 'Create Device'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DeviceForm;
