import { getMomentLabel, getMomentColor, getMomentBgColor } from '../utils/formatters';

/**
 * MomentBadge — Color-coded pill/badge for moment types.
 * 
 * Used in: TranscriptView (on turns), MomentsSidebar (in list items)
 * 
 * Colors:
 *  - escalation_signal → red
 *  - empathy_statement → green
 *  - dead_air → orange
 *  - long_monologue → blue
 */
export default function MomentBadge({ type, matchedText, small = false }) {
  return (
    <span
      className="moment-badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: small ? '2px 8px' : '4px 10px',
        borderRadius: 'var(--radius-full)',
        fontSize: small ? '11px' : '12px',
        fontWeight: 600,
        color: getMomentColor(type),
        background: getMomentBgColor(type),
        border: `1px solid ${getMomentColor(type)}33`,
        whiteSpace: 'nowrap',
        letterSpacing: '0.02em',
      }}
      title={matchedText || ''}
    >
      {getMomentLabel(type)}
      {matchedText && !small && (
        <span style={{ fontWeight: 400, opacity: 0.8, fontSize: '11px' }}>
          · {matchedText}
        </span>
      )}
    </span>
  );
}
