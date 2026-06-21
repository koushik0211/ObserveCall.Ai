import { getMomentColor } from '../utils/formatters';

const SHORT_LABELS = {
  escalation_signal: 'ESC',
  empathy_statement: 'EMP',
  dead_air: 'DEAD',
  long_monologue: 'LONG'
};

/**
 * TimelineBar — Visual coaching playback timeline (creative feature).
 * 
 * Shows the entire call as a horizontal bar with colored markers
 * at each moment's timestamp. Click a marker to scroll to that turn.
 */
export default function TimelineBar({ moments, duration, onMomentClick }) {
  if (!moments || moments.length === 0 || !duration) return null;

  return (
    <div className="timeline-bar">
      <div className="timeline-track-container">
        <div className="timeline-track">
          {moments.map((m, i) => {
            const leftPercent = (m.t / duration) * 100;
            return (
              <div 
                key={`${m.turnIndex}-${m.type}-${i}`}
                className="timeline-moment-group"
                style={{ left: `${Math.min(leftPercent, 98)}%` }}
              >
                <button
                  className="timeline-marker"
                  style={{
                    background: getMomentColor(m.type),
                    boxShadow: `0 0 8px ${getMomentColor(m.type)}`,
                  }}
                  title={`${m.type.replace('_', ' ')} — ${m.matchedText}`}
                  onClick={() => onMomentClick?.(m.turnIndex)}
                />
                <div className="timeline-moment-text">
                  <span className="moment-time-label">{Math.round(m.t)}s</span>
                  <span className="moment-abbr-label">{SHORT_LABELS[m.type] || m.type}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="timeline-labels">
        <span>0:00</span>
        <span>{Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}</span>
      </div>
    </div>
  );
}
