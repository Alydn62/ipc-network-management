import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as employeeService from '../../services/employee.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';

const DepartmentManager = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDept, setEditingDept] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    if (!isAdmin) {
      navigate('/employees');
      return;
    }
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await employeeService.getAllDepartments();
      setDepartments(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load departments');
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

    if (!formData.name) {
      setError('Department name is required');
      return;
    }

    try {
      setError('');
      if (editingDept) {
        await employeeService.updateDepartment(editingDept.id, formData);
        setSuccess('Department updated successfully');
      } else {
        await employeeService.createDepartment(formData);
        setSuccess('Department created successfully');
      }
      resetForm();
      loadDepartments();
    } catch (err) {
      setError(err.message || `Failed to ${editingDept ? 'update' : 'create'} department`);
    }
  };

  const handleEdit = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      description: dept.description || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (deptId, deptName) => {
    if (!window.confirm(`Are you sure you want to delete department "${deptName}"?`)) {
      return;
    }

    try {
      await employeeService.deleteDepartment(deptId);
      setSuccess(`Department "${deptName}" deleted successfully`);
      loadDepartments();
    } catch (err) {
      setError(err.message || 'Failed to delete department');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: ''
    });
    setEditingDept(null);
    setShowForm(false);
  };

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '1000px',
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
    formActions: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '20px'
    },
    deptCard: {
      backgroundColor: '#ffffff',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      transition: 'all 0.2s'
    },
    deptCardHover: {
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
    },
    deptName: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '8px'
    },
    deptDesc: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '12px',
      minHeight: '40px'
    },
    deptStat: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '16px',
      paddingBottom: '16px',
      borderBottom: '1px solid #e5e7eb'
    },
    deptActions: {
      display: 'flex',
      gap: '8px'
    },
    actionButton: {
      flex: 1,
      padding: '8px',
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
      backgroundColor: '#ffffff',
      padding: '60px 20px',
      textAlign: 'center',
      color: '#6b7280',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading departments..." />;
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
          <h1 style={styles.title}>Department Manager</h1>
          <p style={styles.subtitle}>Create and manage employee departments</p>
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
          {showForm ? 'Cancel' : '+ New Department'}
        </button>
      </div>

      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>
            {editingDept ? 'Edit Department' : 'Create New Department'}
          </h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                Department Name<span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Information Technology"
                required
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                style={styles.textarea}
                placeholder="Enter department description (optional)"
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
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
                {editingDept ? 'Update Department' : 'Create Department'}
              </button>
            </div>
          </form>
        </div>
      )}

      {departments.length === 0 ? (
        <div style={styles.emptyState}>
          No departments configured. Click "New Department" to create one.
        </div>
      ) : (
        <div style={styles.grid}>
          {departments.map((dept) => (
            <div
              key={dept.id}
              style={styles.deptCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={styles.deptName}>{dept.name}</div>
              <div style={styles.deptDesc}>
                {dept.description || 'No description provided'}
              </div>
              <div style={styles.deptStat}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8 8C9.65685 8 11 6.65685 11 5C11 3.34315 9.65685 2 8 2C6.34315 2 5 3.34315 5 5C5 6.65685 6.34315 8 8 8Z"
                    fill="currentColor"
                  />
                  <path
                    d="M13 14C13 11.7909 10.7614 10 8 10C5.23858 10 3 11.7909 3 14H13Z"
                    fill="currentColor"
                  />
                </svg>
                <span>
                  {dept.employee_count || 0} employee{dept.employee_count !== 1 ? 's' : ''}
                </span>
              </div>
              <div style={styles.deptActions}>
                <button
                  style={{ ...styles.actionButton, ...styles.editButton }}
                  onClick={() => handleEdit(dept)}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#fde68a'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#fef3c7'}
                >
                  Edit
                </button>
                <button
                  style={{ ...styles.actionButton, ...styles.deleteButton }}
                  onClick={() => handleDelete(dept.id, dept.name)}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#fecaca'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#fee2e2'}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DepartmentManager;
