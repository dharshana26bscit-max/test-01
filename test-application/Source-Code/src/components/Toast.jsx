import React from 'react';
import { CheckCircle2, Info } from 'lucide-react';

export default function Toast({ toast }) {
  return (
    <div className="toast-wrap" role="status" aria-live="polite" aria-atomic="true">
      {toast && (
        <div className={`toast ${toast.tone === 'success' ? 'toast--success' : ''}`}>
          {toast.tone === 'success' ? (
            <CheckCircle2 size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          ) : (
            <Info size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
