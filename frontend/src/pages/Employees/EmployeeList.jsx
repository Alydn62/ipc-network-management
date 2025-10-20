import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as employeeService from '../../services/employee.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import SuccessMessage from '../../components/SuccessMessage';
import StatusBadge from '../../components/StatusBadge';

const EmployeeList = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    loadEmployees();
    loadDepartments();
    loadStats();
  }, [departmentFilter, statusFilter]);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError('');
      const filters = {};
      if (departmentFilter) filters.department_id = departmentFilter;
      if (statusFilter) filters.status = statusFilter;

      const response = await employeeService.getAllEmployees(filters);
      setEmployees(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async () => {
    try {
      const response = await employeeService.getAllDepartments();
      setDepartments(response.data || []);
    } catch (err) {
      console.error('Failed to load departments:', err);
    }
  };

  const loadStats = async () => {
    try {
      const response = await employeeService.getEmployeeStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleDelete = async (employeeId, employeeName) => {
    if (!window.confirm(`Are you sure you want to delete employee "${employeeName}"?`)) {
      return;
    }

    try {
      await employeeService.deleteEmployee(employeeId);
      setSuccess(`Employee "${employeeName}" deleted successfully`);
      loadEmployees();
      loadStats();
    } catch (err) {
      setError(err.message || 'Failed to delete employee');
    }
  };

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.nik?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '1400px',
      margin: '0 auto'
    },
    header: {
      marginBottom: '24px'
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
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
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
    controls: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '24px',
      alignItems: 'center'
    },
    searchInput: {
      flex: '1',
      minWidth: '250px',
      padding: '10px 16px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none'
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
    button: {
      padding: '10px 20px',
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
    viewButton: {
      backgroundColor: '#dbeafe',
      color: '#3b82f6'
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
    return <LoadingSpinner message="Loading employees..." />;
  }

  return (
    <div style={styles.container}>
      {error && <ErrorMessage message={error} onClose={() => setError('')} />}
      {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

      <div style={styles.header}>
        <h1 style={styles.title}>Employees</h1>
        <p style={styles.subtitle}>Manage employee information and asset assignments</p>
      </div>

      {stats && (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Total Employees</div>
            <div style={styles.statValue}>{stats.total || 0}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Active</div>
            <div style={{ ...styles.statValue, color: '#059669' }}>{stats.active || 0}</div>
          </div>
          {stats.by_department && stats.by_department.length > 0 && (
            <div style={styles.statCard}>
              <div style={styles.statLabel}>Departments</div>
              <div style={styles.statValue}>{stats.by_department.length}</div>
            </div>
          )}
        </div>
      )}

      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search employees..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          style={styles.select}
        >
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name} ({dept.employee_count})
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={styles.select}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="on_leave">On Leave</option>
        </select>
        <button
          style={styles.buttonSecondary}
          onClick={loadEmployees}
        >
          Refresh
        </button>
        {isAdmin && (
          <>
            <button
              style={styles.buttonSecondary}
              onClick={() => navigate('/employees/departments')}
            >
              Manage Departments
            </button>
            <button
              style={styles.button}
              onClick={() => navigate('/employees/new')}
              onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
            >
              + Add Employee
            </button>
          </>
        )}
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Employee ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Department</th>
              <th style={styles.th}>Phone</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan="7" style={styles.td}>
                  <div style={styles.emptyState}>
                    No employees found. {isAdmin && 'Click "Add Employee" to create one.'}
                  </div>
                </td>
              </tr>
            ) : (
              filteredEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: '600' }}>{employee.nik || '-'}</div>
                  </td>
                  <td style={styles.td}>
                    <div style={{ fontWeight: '600' }}>{employee.full_name}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {employee.position || 'No position'}
                    </div>
                  </td>
                  <td style={styles.td}>{employee.email || '-'}</td>
                  <td style={styles.td}>{employee.department_name || 'Unassigned'}</td>
                  <td style={styles.td}>{employee.phone || '-'}</td>
                  <td style={styles.td}>
                    <StatusBadge status={employee.status || 'active'} type="employee" />
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionsCell}>
                      <button
                        style={{ ...styles.actionButton, ...styles.viewButton }}
                        onClick={() => navigate(`/employees/${employee.id}`)}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#bfdbfe'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#dbeafe'}
                      >
                        View
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            style={{ ...styles.actionButton, ...styles.editButton }}
                            onClick={() => navigate(`/employees/${employee.id}/edit`)}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#fde68a'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#fef3c7'}
                          >
                            Edit
                          </button>
                          <button
                            style={{ ...styles.actionButton, ...styles.deleteButton }}
                            onClick={() => handleDelete(employee.id, employee.full_name)}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#fecaca'}
                            onMouseOut={(e) => e.target.style.backgroundColor = '#fee2e2'}
                          >
                            Delete
                          </button>
                        </>
                      )}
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

export default EmployeeList;
