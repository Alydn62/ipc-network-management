import React from 'react';

const SuccessMessage = ({ message, onClose, autoHide = true, duration = 5000 }) => {
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    if (autoHide && visible) {
      const timer = setTimeout(() => {
        setVisible(false);
        if (onClose) onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [autoHide, duration, visible, onClose]);

  if (!message || !visible) return null;

  const styles = {
    container: {
      backgroundColor: '#d1fae5',
      border: '1px solid #6ee7b7',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      animation: 'slideIn 0.3s ease-out'
    },
    content: {
      display: 'flex',
      alignItems: 'flex-start',
      flex: 1
    },
    icon: {
      color: '#059669',
      fontSize: '20px',
      marginRight: '12px',
      marginTop: '2px'
    },
    textContainer: {
      flex: 1
    },
    title: {
      color: '#059669',
      fontWeight: '600',
      fontSize: '14px',
      marginBottom: '4px'
    },
    message: {
      color: '#047857',
      fontSize: '14px',
      lineHeight: '1.5'
    },
    closeButton: {
      background: 'none',
      border: 'none',
      color: '#059669',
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
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes slideIn {
            from {
              transform: translateY(-20px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        `}
      </style>
      <div style={styles.container}>
        <div style={styles.content}>
          <span style={styles.icon}>✓</span>
          <div style={styles.textContainer}>
            <div style={styles.title}>Success</div>
            <div style={styles.message}>{message}</div>
          </div>
        </div>
        {onClose && (
          <button
            style={styles.closeButton}
            onClick={() => {
              setVisible(false);
              onClose();
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#6ee7b7'}
            onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
            aria-label="Close success message"
          >
            ×
          </button>
        )}
      </div>
    </>
  );
};

export default SuccessMessage;
