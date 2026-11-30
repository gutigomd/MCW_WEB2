import React from 'react';

interface StatusPanelProps {
  kind: 'loading' | 'empty' | 'error' | 'info';
  title: string;
  description?: string;
  onRetry?: () => void;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({ kind, title, description, onRetry }) => (
  <div role={kind === 'error' ? 'alert' : 'status'} className={`status-panel status-${kind}`}>
    <strong>{title}</strong>
    {description && <p>{description}</p>}
    {onRetry && (
      <button type="button" onClick={onRetry}>
        Повторити запит
      </button>
    )}
  </div>
);
