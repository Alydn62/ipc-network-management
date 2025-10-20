import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as employeeService from '../../services/employee.service';
import * as deviceService from '../../services/device.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';
import StatusBadge from '../../components/StatusBadge';

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [assets, setAssets] = useState([]);
  const [availableDevices, setAvailableDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignFormData, setAssignFormData] = useState({
    device_id: '',
    notes: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    loadEmployeeData();
    if (isAdmin) {
      loadAvailableDevices();
    }
  }, [id]);

  const loadEmployeeData = async () => {
    try {
      setLoading(true);
      setError('');
      await Promise.all([loadEmployee(), loadAssets()]);
    } catch (err) {
      setError(err.message || 'Failed to load employee data');
    } finally {
      setLoading(false);
    }
  };

  const loadEmployee = async () => {
    const response = await employeeService.getEmployeeById(id);
    setEmployee(response.data);
  };

  const loadAssets = async () => {
    try {
      const response = await employeeService.getEmployeeAssets(id);
      setAssets(response.data || []);
    } catch (err) {
      console.error('Failed to load assets:', err);
    }
  };

  const loadAvailableDevices = async () => {
    try {
      const response = await deviceService.getAllDevices();
      // Filter devices that are not currently assigned
      const unassigned = (response.data || []).filter(d => !d.assigned_employee_id);
      setAvailableDevices(unassigned);
    } catch (err) {
      console.error('Failed to load available devices:', err);
    }
  };

  const handleAssignAsset = async (e) => {
    e.preventDefault();

    if (!assignFormData.device_id) {
      setError('Please select a device');
      return;
    }

    try {
      setError('');
      await employeeService.assignAsset(id, assignFormData);
      setSuccess('Asset assigned successfully');
      setShowAssignForm(false);
      setAssignFormData({ device_id: '', notes: '' });
      await loadAssets();
      await loadAvailableDevices();
    } catch (err) {
      setError(err.message || 'Failed to assign asset');
    }
  };

  const handleReturnAsset = async (assignmentId, deviceName) => {
    if (!window.confirm(`Confirm return of "${deviceName}"?`)) {
      return;
    }

    try {
      setError('');
      await employeeService.returnAsset(assignmentId, {
        notes: 'Returned via employee detail page'
      });
      setSuccess('Asset returned successfully');
      await loadAssets();
      await loadAvailableDevices();
    } catch (err) {
      setError(err.message || 'Failed to return asset');
    }
  };

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '1200px',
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
      color: '#3b82f6',
      border: '1px solid #3b82f6',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s'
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
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px'
    },
    infoRow: {
      padding: '12px 0',
      borderBottom: '1px solid #f3f4f6'
    },
    infoLabel: {
      fontSize: '12px',
      color: '#6b7280',
      textTransform: 'uppercase',
      fontWeight: '600',
      marginBottom: '4px'
    },
    infoValue: {
      fontSize: '14px',
      color: '#1f2937',
      fontWeight: '500'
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
    textarea: {
      padding: '10px 12px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      resize: 'vertical',
      minHeight: '80px',
      fontFamily: 'inherit',
      outline: 'none'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      textAlign: 'left',
      padding: '12px',
      fontSize: '12px',
      fontWeight: '600',
      color: '#6b7280',
      textTransform: 'uppercase',
      borderBottom: '2px solid #e5e7eb'
    },
    td: {
      padding: '12px',
      fontSize: '14px',
      color: '#1f2937',
      borderBottom: '1px solid #f3f4f6'
    },
    actionButton: {
      padding: '6px 12px',
      fontSize: '12px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      backgroundColor: '#fee2e2',
      color: '#dc2626'
    },
    emptyState: {
      padding: '40px 20px',
      textAlign: 'center',
      color: '#6b7280'
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading employee details..." />;
  }

  if (!employee) {
    return (
      <div style={styles.container}>
        <ErrorMessage message="Employee not found" />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <div style={styles.header}>
        <div>
          <a
            style={styles.backButton}
            onClick={() => navigate('/employees')}
          >
            ← Back to Employees
          </a>
          <h1 style={styles.title}>{employee.full_name}</h1>
          <p style={styles.subtitle}>{employee.email}</p>
        </div>
        {isAdmin && (
          <button
            style={styles.button}
            onClick={() => navigate(`/employees/${id}/edit`)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
          >
            Edit Employee
          </button>
        )}
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Employee Information</h2>
        <div style={styles.infoGrid}>
          <div style={styles.infoRow}>
            <div style={styles.infoLabel}>Employee ID / NIK</div>
            <div style={styles.infoValue}>{employee.nik || '-'}</div>
          </div>
          <div style={styles.infoRow}>
            <div style={styles.infoLabel}>Status</div>
            <div><StatusBadge status={employee.status || 'active'} type="employee" /></div>
          </div>
          <div style={styles.infoRow}>
            <div style={styles.infoLabel}>Department</div>
            <div style={styles.infoValue}>{employee.department_name || 'Unassigned'}</div>
          </div>
          <div style={styles.infoRow}>
            <div style={styles.infoLabel}>Position</div>
            <div style={styles.infoValue}>{employee.position || '-'}</div>
          </div>
          <div style={styles.infoRow}>
            <div style={styles.infoLabel}>Phone</div>
            <div style={styles.infoValue}>{employee.phone || '-'}</div>
          </div>
          <div style={styles.infoRow}>
            <div style={styles.infoLabel}>Hire Date</div>
            <div style={styles.infoValue}>
              {employee.hire_date ? new Date(employee.hire_date).toLocaleDateString() : '-'}
            </div>
          </div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={styles.cardTitle} style={{ marginBottom: 0, paddingBottom: 0, borderBottom: 'none' }}>
            Assigned Assets
          </h2>
          {isAdmin && !showAssignForm && (
            <button
              style={styles.buttonSecondary}
              onClick={() => setShowAssignForm(true)}
            >
              + Assign Asset
            </button>
          )}
        </div>

        {showAssignForm && (
          <div style={{ ...styles.card, backgroundColor: '#f9fafb', marginBottom: '16px' }}>
            <form onSubmit={handleAssignAsset} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Select Device</label>
                <select
                  value={assignFormData.device_id}
                  onChange={(e) => setAssignFormData({ ...assignFormData, device_id: e.target.value })}
                  style={styles.select}
                  required
                >
                  <option value="">Choose a device...</option>
                  {availableDevices.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.name} ({device.type}) - {device.ip_address}
                    </option>
                  ))}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Notes (Optional)</label>
                <textarea
                  value={assignFormData.notes}
                  onChange={(e) => setAssignFormData({ ...assignFormData, notes: e.target.value })}
                  style={styles.textarea}
                  placeholder="Add any notes about this assignment..."
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  style={{ ...styles.buttonSecondary, backgroundColor: '#ffffff' }}
                  onClick={() => {
                    setShowAssignForm(false);
                    setAssignFormData({ device_id: '', notes: '' });
                  }}
                >
                  Cancel
                </button>
                <button type="submit" style={styles.button}>
                  Assign Device
                </button>
              </div>
            </form>
          </div>
        )}

        {assets.filter(a => a.status === 'assigned').length === 0 ? (
          <div style={styles.emptyState}>
            No assets currently assigned to this employee.
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Device</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Assigned Date</th>
                <th style={styles.th}>Notes</th>
                {isAdmin && <th style={styles.th}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {assets.filter(a => a.status === 'assigned').map((asset) => (
                <tr key={asset.id}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: '600' }}>{asset.device_name}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {asset.ip_address}
                    </div>
                  </td>
                  <td style={styles.td}>{asset.device_type}</td>
                  <td style={styles.td}>
                    {new Date(asset.assigned_date).toLocaleDateString()}
                  </td>
                  <td style={styles.td}>{asset.notes || '-'}</td>
                  {isAdmin && (
                    <td style={styles.td}>
                      <button
                        style={styles.actionButton}
                        onClick={() => handleReturnAsset(asset.id, asset.device_name)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#fecaca'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#fee2e2'}
                      >
                        Return
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default EmployeeDetail;
