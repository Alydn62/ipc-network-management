import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as alertService from '../../services/alert.service';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';
import StatusBadge from '../../components/StatusBadge';

const AlertRuleManager = () => {
  const navigate = useNavigate();
  const [rules, setRules] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);

  const [formData, setFormData] = useState({
    rule_name: '',
    device_id: '',
    metric_type: 'cpu_usage',
    condition: 'greater_than',
    threshold: 80,
    severity: 'warning',
    is_active: true
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    if (!isAdmin) {
      navigate('/alerts');
      return;
    }
    loadRules();
    loadDevices();
  }, []);

  const loadRules = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await alertService.getAllRules();
      setRules(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load alert rules');
    } finally {
      setLoading(false);
    }
  };

  const loadDevices = async () => {
    try {
      const response = await deviceService.getAllDevices();
      setDevices(response.data || []);
    } catch (err) {
      console.error('Failed to load devices:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.rule_name || !formData.device_id) {
      setError('Rule name and device are required');
      return;
    }

    try {
      setError('');
      if (editingRule) {
        await alertService.updateRule(editingRule.id, formData);
        setSuccess('Alert rule updated successfully');
      } else {
        await alertService.createRule(formData);
        setSuccess('Alert rule created successfully');
      }
      resetForm();
      loadRules();
    } catch (err) {
      setError(err.message || `Failed to ${editingRule ? 'update' : 'create'} alert rule`);
    }
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setFormData({
      rule_name: rule.rule_name,
      device_id: rule.device_id,
      metric_type: rule.metric_type,
      condition: rule.condition,
      threshold: rule.threshold,
      severity: rule.severity,
      is_active: rule.is_active
    });
    setShowForm(true);
  };

  const handleDelete = async (ruleId, ruleName) => {
    if (!window.confirm(`Are you sure you want to delete rule "${ruleName}"?`)) {
      return;
    }

    try {
      await alertService.deleteRule(ruleId);
      setSuccess(`Rule "${ruleName}" deleted successfully`);
      loadRules();
    } catch (err) {
      setError(err.message || 'Failed to delete rule');
    }
  };

  const resetForm = () => {
    setFormData({
      rule_name: '',
      device_id: '',
      metric_type: 'cpu_usage',
      condition: 'greater_than',
      threshold: 80,
      severity: 'warning',
      is_active: true
    });
    setEditingRule(null);
    setShowForm(false);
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
      color: '#6b7280',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    formCard: {
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      marginBottom: '24px',
      border: '1px solid #e5e7eb'
    },
    formTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '16px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px',
      marginBottom: '16px'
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
    checkbox: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#374151'
    },
    formActions: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end'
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
    return <LoadingSpinner message="Loading alert rules..." />;
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <div style={styles.header}>
        <div>
          <a
            style={styles.backButton}
            onClick={() => navigate('/alerts')}
          >
            ← Back to Alerts
          </a>
          <h1 style={styles.title}>Alert Rule Manager</h1>
          <p style={styles.subtitle}>Create and manage alert rules for devices</p>
        </div>
        <button
          style={styles.button}
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
        >
          {showForm ? 'Cancel' : '+ New Rule'}
        </button>
      </div>

      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>
            {editingRule ? 'Edit Alert Rule' : 'Create New Alert Rule'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Rule Name</label>
                <input
                  type="text"
                  name="rule_name"
                  value={formData.rule_name}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., High CPU Alert"
                  required
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Device</label>
                <select
                  name="device_id"
                  value={formData.device_id}
                  onChange={handleChange}
                  style={styles.select}
                  required
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                >
                  <option value="">Select Device</option>
                  {devices.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.name} ({device.ip_address})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Metric Type</label>
                <select
                  name="metric_type"
                  value={formData.metric_type}
                  onChange={handleChange}
                  style={styles.select}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                >
                  <option value="cpu_usage">CPU Usage (%)</option>
                  <option value="memory_usage">Memory Usage (%)</option>
                  <option value="bandwidth_in">Bandwidth In (Mbps)</option>
                  <option value="bandwidth_out">Bandwidth Out (Mbps)</option>
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Condition</label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  style={styles.select}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                >
                  <option value="greater_than">Greater Than</option>
                  <option value="less_than">Less Than</option>
                  <option value="equals">Equals</option>
                </select>
              </div>
            </div>

            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Threshold Value</label>
                <input
                  type="number"
                  name="threshold"
                  value={formData.threshold}
                  onChange={handleChange}
                  style={styles.input}
                  step="0.01"
                  required
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Severity</label>
                <select
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  style={styles.select}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                >
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.checkbox}>
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                />
                Active (rule will trigger alerts)
              </label>
            </div>

            <div style={styles.formActions}>
              <button
                type="button"
                style={styles.buttonSecondary}
                onClick={resetForm}
                onMouseOver={(e) => e.target.style.backgroundColor = '#f9fafb'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#ffffff'}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={styles.button}
                onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
              >
                {editingRule ? 'Update Rule' : 'Create Rule'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Rule Name</th>
              <th style={styles.th}>Device</th>
              <th style={styles.th}>Condition</th>
              <th style={styles.th}>Severity</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rules.length === 0 ? (
              <tr>
                <td colSpan="6" style={styles.td}>
                  <div style={styles.emptyState}>
                    No alert rules configured. Click "New Rule" to create one.
                  </div>
                </td>
              </tr>
            ) : (
              rules.map((rule) => (
                <tr key={rule.id}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: '600' }}>{rule.rule_name}</div>
                  </td>
                  <td style={styles.td}>
                    <div>{rule.device_name || 'Unknown Device'}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {rule.ip_address}
                    </div>
                  </td>
                  <td style={styles.td}>
                    <div>{rule.metric_type.replace('_', ' ')}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {rule.condition.replace('_', ' ')} {rule.threshold}
                    </div>
                  </td>
                  <td style={styles.td}>
                    <StatusBadge status={rule.severity} type="alert" />
                  </td>
                  <td style={styles.td}>
                    {rule.is_active ? (
                      <span style={{ color: '#059669', fontWeight: '600', fontSize: '12px' }}>
                        Active
                      </span>
                    ) : (
                      <span style={{ color: '#6b7280', fontWeight: '600', fontSize: '12px' }}>
                        Inactive
                      </span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionsCell}>
                      <button
                        style={{ ...styles.actionButton, ...styles.editButton }}
                        onClick={() => handleEdit(rule)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#fde68a'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#fef3c7'}
                      >
                        Edit
                      </button>
                      <button
                        style={{ ...styles.actionButton, ...styles.deleteButton }}
                        onClick={() => handleDelete(rule.id, rule.rule_name)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#fecaca'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#fee2e2'}
                      >
                        Delete
                      </button>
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

export default AlertRuleManager;
