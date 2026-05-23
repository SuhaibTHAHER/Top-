import { memo, useEffect } from 'react';

interface ToastProps {
  message: string;
  onDone: () => void;
}

export const Toast = memo(function Toast({ message, onDone }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div style={{
      position: 'fixed', bottom: 90, left: '50%', transform: 'translateX(-50%)',
      background: '#1a1a1a', color: '#fff', padding: '11px 22px',
      borderRadius: 30, fontSize: 14, fontWeight: 600, fontFamily: "'Almarai', sans-serif",
      zIndex: 9999, whiteSpace: 'nowrap', maxWidth: '90vw',
      boxShadow: '0 6px 24px rgba(0,0,0,0.3)', animation: 'toastUp 0.25s ease',
      textOverflow: 'ellipsis', overflow: 'hidden',
    }}>
      {message}
    </div>
  );
});
