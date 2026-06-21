import { useState } from 'react';
import { Upload, FileJson, Loader2, CheckCircle } from 'lucide-react';
import { ingestCall } from '../services/api';

// The example transcript from the problem statement
const EXAMPLE_TRANSCRIPT = JSON.stringify({
  callId: `c${String(Date.now()).slice(-4)}`,
  agentName: "Priya",
  duration: 240,
  turns: [
    { speaker: "agent", text: "Thank you for calling support, how can I help you today?", t: 0 },
    { speaker: "customer", text: "I've been waiting three weeks for my refund and I still haven't received anything. This is completely unacceptable.", t: 7 },
    { speaker: "agent", text: "I completely understand your frustration and I'm really sorry about the delay.", t: 18 },
    { speaker: "customer", text: "I want to speak to a manager. I'm going to cancel my account if this isn't resolved today.", t: 25 },
    { speaker: "agent", text: "Absolutely, let me pull up your account right now and get this sorted for you.", t: 48 }
  ]
}, null, 2);

/**
 * IngestModal — Modal form to paste and submit transcript JSON.
 * 
 * Features:
 * - Large textarea for JSON paste
 * - "Load Example" button with the problem statement's sample transcript
 * - Real-time JSON validation indicator
 * - Submit with loading state
 * - Success/error feedback
 */
export default function IngestModal({ isOpen, onClose, onSuccess }) {
  const [jsonText, setJsonText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const isValidJson = (() => {
    if (!jsonText.trim()) return null; // empty = neutral
    try {
      const parsed = JSON.parse(jsonText);
      return parsed.callId && parsed.agentName && parsed.turns;
    } catch {
      return false;
    }
  })();

  const handleLoadExample = () => {
    // Generate a fresh callId each time
    const example = JSON.parse(EXAMPLE_TRANSCRIPT);
    example.callId = `c${String(Date.now()).slice(-4)}`;
    setJsonText(JSON.stringify(example, null, 2));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setError('Invalid JSON. Please check the format.');
      return;
    }

    if (!parsed.callId || !parsed.agentName || !parsed.turns) {
      setError('Missing required fields: callId, agentName, turns');
      return;
    }

    setLoading(true);
    try {
      const result = await ingestCall(parsed);
      setSuccess(`Call "${result.callId}" ingested — ${result.momentCount} moments detected!`);
      setTimeout(() => {
        onSuccess?.();
        onClose();
        setJsonText('');
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 200ms ease',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          width: '90%',
          maxWidth: '640px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: 'var(--shadow-lg)',
          animation: 'fadeIn 250ms ease',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-lg)',
          borderBottom: '1px solid var(--border-color)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <Upload size={20} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Ingest Call Transcript</h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '20px',
              padding: '4px 8px',
              borderRadius: 'var(--radius-sm)',
              transition: 'var(--transition-fast)',
            }}
            onMouseEnter={e => e.target.style.color = 'var(--text-primary)'}
            onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 'var(--space-lg)' }}>
          {/* Actions row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'var(--space-sm)',
          }}>
            <label style={{
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              <FileJson size={14} />
              Paste JSON transcript
            </label>
            <button
              onClick={handleLoadExample}
              style={{
                padding: '4px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                background: 'var(--surface)',
                color: 'var(--accent-primary)',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
              }}
              onMouseEnter={e => e.target.style.background = 'var(--surface-hover)'}
              onMouseLeave={e => e.target.style.background = 'var(--surface)'}
            >
              Load Example
            </button>
          </div>

          {/* Textarea */}
          <textarea
            value={jsonText}
            onChange={(e) => { setJsonText(e.target.value); setError(''); }}
            placeholder='{\n  "callId": "c001",\n  "agentName": "Priya",\n  "duration": 240,\n  "turns": [\n    { "speaker": "agent", "text": "...", "t": 0 }\n  ]\n}'
            spellCheck={false}
            style={{
              width: '100%',
              height: '280px',
              padding: 'var(--space-md)',
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${
                isValidJson === null ? 'var(--border-color)' :
                isValidJson ? 'var(--color-empathy-border)' :
                'var(--color-escalation-border)'
              }`,
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              fontFamily: "'SF Mono', 'Fira Code', monospace",
              fontSize: '13px',
              lineHeight: 1.5,
              resize: 'vertical',
              outline: 'none',
              transition: 'border-color var(--transition-fast)',
            }}
          />

          {/* Validation indicator */}
          {isValidJson !== null && (
            <div style={{
              fontSize: '12px',
              marginTop: '6px',
              color: isValidJson ? 'var(--color-empathy)' : 'var(--color-escalation)',
            }}>
              {isValidJson ? '✓ Valid JSON with required fields' : '✗ Invalid JSON or missing fields'}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div style={{
              marginTop: 'var(--space-md)',
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-escalation-bg)',
              color: 'var(--color-escalation)',
              fontSize: '13px',
              border: '1px solid var(--color-escalation-border)',
            }}>
              {error}
            </div>
          )}

          {/* Success message */}
          {success && (
            <div style={{
              marginTop: 'var(--space-md)',
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-empathy-bg)',
              color: 'var(--color-empathy)',
              fontSize: '13px',
              border: '1px solid var(--color-empathy-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <CheckCircle size={16} />
              {success}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 'var(--space-sm)',
          padding: 'var(--space-lg)',
          borderTop: '1px solid var(--border-color)',
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              background: 'transparent',
              color: 'var(--text-secondary)',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'var(--transition-fast)',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !isValidJson}
            style={{
              padding: '10px 24px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: loading || !isValidJson
                ? 'var(--surface-hover)'
                : 'var(--accent-primary)',
              color: loading || !isValidJson
                ? 'var(--text-muted)'
                : 'white',
              fontSize: '14px',
              fontWeight: 600,
              cursor: loading || !isValidJson ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'var(--transition-fast)',
            }}
          >
            {loading ? (
              <>
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                Processing...
              </>
            ) : (
              <>
                <Upload size={16} />
                Ingest Call
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
