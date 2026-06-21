import { AlertCircle, Inbox, Search } from 'lucide-react';

/**
 * EmptyState — Reusable component for empty/error states.
 * 
 * Variants:
 * - "no-calls": No calls ingested yet
 * - "no-moments": Call has no detected moments
 * - "not-found": Call not found
 * - "error": API error
 * - "no-selection": No call selected
 */
export default function EmptyState({ type = 'no-calls', message, onAction, actionLabel }) {
  const configs = {
    'no-calls': {
      icon: <Inbox size={48} />,
      title: 'No calls yet',
      description: 'Ingest a call transcript to get started.',
    },
    'no-moments': {
      icon: <Search size={48} />,
      title: 'No moments detected',
      description: 'This call has no flagged moments.',
    },
    'not-found': {
      icon: <AlertCircle size={48} />,
      title: 'Call not found',
      description: 'The requested call could not be found.',
    },
    'error': {
      icon: <AlertCircle size={48} />,
      title: 'Something went wrong',
      description: message || 'An error occurred. Please try again.',
    },
    'no-selection': {
      icon: <Search size={48} />,
      title: 'Select a call',
      description: 'Click on a call from the list to view its transcript and analysis.',
    },
  };

  const config = configs[type] || configs['error'];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-2xl)',
      color: 'var(--text-muted)',
      textAlign: 'center',
      gap: 'var(--space-md)',
      minHeight: '200px',
    }}>
      <div style={{ opacity: 0.4 }}>
        {config.icon}
      </div>
      <div>
        <h3 style={{
          fontSize: '16px',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          marginBottom: '4px',
        }}>
          {config.title}
        </h3>
        <p style={{ fontSize: '14px', maxWidth: '300px' }}>
          {config.description}
        </p>
      </div>
      {onAction && actionLabel && (
        <button
          onClick={onAction}
          style={{
            marginTop: 'var(--space-sm)',
            padding: '8px 20px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--accent-primary)',
            background: 'transparent',
            color: 'var(--accent-primary)',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'var(--transition-fast)',
          }}
          onMouseEnter={e => {
            e.target.style.background = 'var(--accent-glow)';
          }}
          onMouseLeave={e => {
            e.target.style.background = 'transparent';
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
