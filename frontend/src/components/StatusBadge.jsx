const StatusBadge = ({ status, type = 'device' }) => {
  const getStatusConfig = () => {
    if (type === 'device') {
      const configs = {
        online: { color: '#059669', bg: '#d1fae5', label: 'Online' },
        offline: { color: '#dc2626', bg: '#fee2e2', label: 'Offline' },
        warning: { color: '#d97706', bg: '#fef3c7', label: 'Warning' },
        maintenance: { color: '#6b7280', bg: '#f3f4f6', label: 'Maintenance' }
      };
      return configs[status] || configs.offline;
    }

    if (type === 'alert') {
      const configs = {
        info: { color: '#3b82f6', bg: '#dbeafe', label: 'Info' },
        warning: { color: '#d97706', bg: '#fef3c7', label: 'Warning' },
        critical: { color: '#dc2626', bg: '#fee2e2', label: 'Critical' },
        resolved: { color: '#059669', bg: '#d1fae5', label: 'Resolved' }
      };
      return configs[status] || configs.info;
    }

    if (type === 'employee') {
      const configs = {
        active: { color: '#059669', bg: '#d1fae5', label: 'Active' },
        inactive: { color: '#6b7280', bg: '#f3f4f6', label: 'Inactive' },
        on_leave: { color: '#d97706', bg: '#fef3c7', label: 'On Leave' }
      };
      return configs[status] || configs.active;
    }

    if (type === 'assignment') {
      const configs = {
        assigned: { color: '#3b82f6', bg: '#dbeafe', label: 'Assigned' },
        returned: { color: '#6b7280', bg: '#f3f4f6', label: 'Returned' }
      };
      return configs[status] || configs.assigned;
    }

    if (type === 'automation') {
      const configs = {
        success: { color: '#059669', bg: '#d1fae5', label: 'Success' },
        failed: { color: '#dc2626', bg: '#fee2e2', label: 'Failed' },
        pending: { color: '#d97706', bg: '#fef3c7', label: 'Pending' },
        running: { color: '#3b82f6', bg: '#dbeafe', label: 'Running' }
      };
      return configs[status] || configs.pending;
    }

    return { color: '#6b7280', bg: '#f3f4f6', label: status };
  };

  const config = getStatusConfig();

  const styles = {
    badge: {
      display: 'inline-flex',
      alignItems: 'center',
      padding: '4px 12px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: '600',
      backgroundColor: config.bg,
      color: config.color,
      textTransform: 'capitalize',
      whiteSpace: 'nowrap'
    },
    dot: {
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      backgroundColor: config.color,
      marginRight: '6px'
    }
  };

  return (
    <span style={styles.badge}>
      <span style={styles.dot}></span>
      {config.label}
    </span>
  );
};

export default StatusBadge;
