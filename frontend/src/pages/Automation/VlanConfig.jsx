import { useState, useEffect } from 'react';
import * as automationService from '../../services/automation.service';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';

const VlanConfig = () => {
  const [devices, setDevices] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    device_id: '',
    vlan_id: '',
    vlan_name: '',
    ports: '',
    use_template: false,
    template_type: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [devicesRes, templatesRes] = await Promise.all([
        deviceService.getAllDevices(),
        automationService.getVlanTemplates()
      ]);
      setDevices(devicesRes.data || []);
      setTemplates(templatesRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTemplateChange = (e) => {
    const templateType = e.target.value;
    if (templateType && templates[templateType]) {
      setFormData((prev) => ({
        ...prev,
        template_type: templateType,
        vlan_name: templates[templateType].name
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.device_id || !formData.vlan_id || !formData.vlan_name) {
      setError('Device, VLAN ID, and VLAN name are required');
      return;
    }

    try {
      setProcessing(true);
      setError('');

      const configData = {
        device_id: formData.device_id,
        vlan_id: parseInt(formData.vlan_id),
        vlan_name: formData.vlan_name,
        ports: formData.ports
      };

      const response = await automationService.configureVlan(configData);

      if (response.success) {
        setSuccess(`VLAN ${formData.vlan_id} configured successfully`);
        setFormData({
          device_id: '',
          vlan_id: '',
          vlan_name: '',
          ports: '',
          use_template: false,
          template_type: ''
        });
      } else {
        setError(response.message || 'Configuration failed');
      }
    } catch (err) {
      setError(err.message || 'Failed to configure VLAN');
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
    checkbox: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#374151'
    },
    helpText: {
      fontSize: '12px',
      color: '#6b7280',
      marginTop: '4px'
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
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading VLAN configuration..." />;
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

      <h1 style={styles.title}>VLAN Configuration</h1>
      <p style={styles.subtitle}>Configure VLANs on network devices via SSH</p>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Configure VLAN</h2>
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

          <div style={styles.formGroup}>
            <label style={styles.checkbox}>
              <input
                type="checkbox"
                name="use_template"
                checked={formData.use_template}
                onChange={handleChange}
              />
              Use VLAN Template
            </label>
          </div>

          {formData.use_template && (
            <div style={styles.formGroup}>
              <label style={styles.label}>VLAN Template</label>
              <select
                name="template_type"
                value={formData.template_type}
                onChange={handleTemplateChange}
                style={styles.select}
              >
                <option value="">Choose a template...</option>
                {Object.keys(templates).map((key) => (
                  <option key={key} value={key}>
                    {templates[key].name} (VLAN {templates[key].vlan_range})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={styles.formGroup}>
            <label style={styles.label}>
              VLAN ID<span style={styles.required}>*</span>
            </label>
            <input
              type="number"
              name="vlan_id"
              value={formData.vlan_id}
              onChange={handleChange}
              style={styles.input}
              placeholder="e.g., 100"
              min="1"
              max="4094"
              required
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
            <div style={styles.helpText}>Valid range: 1-4094</div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              VLAN Name<span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="vlan_name"
              value={formData.vlan_name}
              onChange={handleChange}
              style={styles.input}
              placeholder="e.g., Guest Network"
              required
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Port Assignment (Optional)</label>
            <input
              type="text"
              name="ports"
              value={formData.ports}
              onChange={handleChange}
              style={styles.input}
              placeholder="e.g., 1-10,15,20-25"
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
            <div style={styles.helpText}>
              Specify ports to assign to this VLAN. Use ranges (1-10) or comma-separated values.
            </div>
          </div>

          <button
            type="submit"
            style={styles.button}
            disabled={processing}
            onMouseOver={(e) => !processing && (e.target.style.backgroundColor = '#2563eb')}
            onMouseOut={(e) => (e.target.style.backgroundColor = '#3b82f6')}
          >
            {processing ? 'Configuring...' : 'Configure VLAN'}
          </button>
        </form>

        <div style={styles.infoBox}>
          <div style={styles.infoTitle}>How it works:</div>
          <div style={styles.infoText}>
            • Connects to device via SSH using stored credentials<br />
            • Executes VLAN configuration commands<br />
            • Optionally assigns VLAN to specified ports<br />
            • Saves configuration automatically<br />
            • Logs all automation actions for audit trail
          </div>
        </div>
      </div>
    </div>
  );
};

export default VlanConfig;
