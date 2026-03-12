import React, { useEffect } from 'react';
import './Toast.css';

function Toast({ message, type, onClose, duration = 5000 }) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-content">
        <span className="toast-icon">
          {type === 'sucesso' && '✓'}
          {type === 'info' && 'ℹ'}
          {type === 'aviso' && '⚠'}
          {type === 'erro' && '✕'}
        </span>
        <span className="toast-message">{message}</span>
        <button className="toast-close" onClick={onClose}>×</button>
      </div>
    </div>
  );
}

export default Toast;

