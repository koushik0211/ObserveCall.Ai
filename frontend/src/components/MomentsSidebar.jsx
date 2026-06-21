import { Flag, Clock } from 'lucide-react';
import MomentBadge from './MomentBadge';
import EmptyState from './EmptyState';
import { formatTimestamp } from '../utils/formatters';

/**
 * MomentsSidebar — Lists all flagged moments for the selected call.
 * Click a moment to scroll to that turn in the transcript.
 */
export default function MomentsSidebar({ moments, onMomentClick }) {
  return (
    <div className="moments-sidebar">
      <h3 className="section-title"><Flag size={16} /> Moments ({moments?.length || 0})</h3>

      {!moments || moments.length === 0 ? (
        <EmptyState type="no-moments" />
      ) : (
        <div className="moments-list">
          {moments.map((m, i) => (
            <div
              key={`${m.turnIndex}-${m.type}-${i}`}
              className="moment-item"
              onClick={() => onMomentClick?.(m.turnIndex)}
            >
              <div className="moment-item-top">
                <MomentBadge type={m.type} small />
                <span className="moment-time">
                  <Clock size={11} /> {formatTimestamp(m.t)}
                </span>
              </div>
              <div className="moment-matched-text">
                "{m.matchedText}"
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
