const ErrorMessage = ({ message, onClose }) => {
  if (!message) return null;

  const styles = {
    container: {
      backgroundColor: '#fee2e2',
      border: '1px solid #fca5a5',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between'
    },
    content: {
      display: 'flex',
      alignItems: 'flex-start',
      flex: 1
    },
    icon: {
      color: '#dc2626',
      fontSize: '20px',
      marginRight: '12px',
      marginTop: '2px'
    },
    textContainer: {
      flex: 1
    },
    title: {
      color: '#dc2626',
      fontWeight: '600',
      fontSize: '14px',
      marginBottom: '4px'
    },
    message: {
      color: '#991b1b',
      fontSize: '14px',
      lineHeight: '1.5'
    },
    closeButton: {
      background: 'none',
      border: 'none',
      color: '#dc2626',
      fontSize: '20px',
      cursor: 'pointer',
      padding: '0',
      marginLeft: '12px',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '4px',
      transition: 'background-color 0.2s'
    },
    closeButtonHover: {
      backgroundColor: '#fca5a5'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <span style={styles.icon}>⚠</span>
        <div style={styles.textContainer}>
          <div style={styles.title}>Error</div>
          <div style={styles.message}>{message}</div>
        </div>
      </div>
      {onClose && (
        <button
          style={styles.closeButton}
          onClick={onClose}
          onMouseOver={(e) => e.target.style.backgroundColor = '#fca5a5'}
          onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
          aria-label="Close error message"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
