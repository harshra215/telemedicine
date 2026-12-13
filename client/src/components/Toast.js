import React from 'react';
import { useApp } from '../context/AppContext';

const cfg = {
  success: { icon: '✓', label: 'Success' },
  error:   { icon: '✕', label: 'Error' },
  info:    { icon: 'ℹ', label: 'Info' },
  warning: { icon: '⚠', label: 'Warning' },
};

export default function Toast() {
  const { toasts, removeToast } = useApp();
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} onClick={() => removeToast(t.id)} role="alert">
          <span className="toast-icon">{cfg[t.type]?.icon}</span>
          <span style={{ flex: 1, lineHeight: 1.4 }}>{t.message}</span>
          <span style={{ marginLeft: 8, opacity: 0.7, fontSize: 16, cursor: 'pointer' }}>✕</span>
        </div>
      ))}
    </div>
  );
}
