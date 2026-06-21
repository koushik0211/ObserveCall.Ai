import { useRef, useEffect } from 'react';
import { User, Headphones } from 'lucide-react';
import MomentBadge from './MomentBadge';
import { formatTimestamp, getMomentColor } from '../utils/formatters';

/**
 * Helper to highlight exact matches of empathy and escalation words in text.
 */
const highlightText = (text, moments) => {
  if (!moments || moments.length === 0 || !text) return text;
  
  const highlights = [];
  moments.forEach(m => {
    if ((m.type === 'escalation_signal' || m.type === 'empathy_statement') && m.matchedText) {
      highlights.push({ text: m.matchedText, type: m.type });
    }
  });

  if (highlights.length === 0) return text;

  let parts = [{ text: text, highlight: null }];
  
  highlights.forEach(h => {
    // Escape special regex characters in matchedText just in case
    const safeText = h.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${safeText})`, 'gi');
    const newParts = [];
    
    parts.forEach(part => {
      if (part.highlight) {
        newParts.push(part);
      } else {
        const split = part.text.split(regex);
        split.forEach((s, i) => {
          if (i % 2 === 1) { // Matched group
            newParts.push({ text: s, highlight: h.type });
          } else if (s !== '') {
            newParts.push({ text: s, highlight: null });
          }
        });
      }
    });
    parts = newParts;
  });

  return parts.map((part, i) => {
    if (part.highlight === 'escalation_signal') {
      return <span key={i} className="highlight highlight-escalation">{part.text}</span>;
    }
    if (part.highlight === 'empathy_statement') {
      return <span key={i} className="highlight highlight-empathy">{part.text}</span>;
    }
    return <span key={i}>{part.text}</span>;
  });
};

/**
 * TranscriptView — Turn-by-turn display of the call transcript.
 * Turns with moments get a colored left border.
 * Supports scroll-to-turn when clicking a moment in the sidebar.
 */
export default function TranscriptView({ annotatedTurns, scrollToTurn }) {
  const turnRefs = useRef({});

  useEffect(() => {
    if (scrollToTurn !== null && scrollToTurn !== undefined && turnRefs.current[scrollToTurn]) {
      turnRefs.current[scrollToTurn].scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Flash highlight
      const el = turnRefs.current[scrollToTurn];
      el.classList.add('turn-flash');
      setTimeout(() => el.classList.remove('turn-flash'), 1500);
    }
  }, [scrollToTurn]);

  if (!annotatedTurns || annotatedTurns.length === 0) return null;

  return (
    <div className="transcript-view">
      {annotatedTurns.map((turn, i) => {
        const hasMoments = turn.moments && turn.moments.length > 0;
        // Get the "most important" moment color for the left border
        const borderColor = hasMoments
          ? getMomentColor(turn.moments[0].type)
          : 'transparent';
        const isAgent = turn.speaker === 'agent';

        return (
          <div
            key={i}
            ref={(el) => (turnRefs.current[i] = el)}
            className={`turn-card ${hasMoments ? 'has-moment' : ''} ${isAgent ? 'agent' : 'customer'}`}
            style={{ borderLeftColor: borderColor }}
          >
            <div className="turn-header">
              <div className="turn-speaker">
                {isAgent ? <Headphones size={14} /> : <User size={14} />}
                <span>{isAgent ? 'Agent' : 'Customer'}</span>
              </div>
              <span className="turn-timestamp">{formatTimestamp(turn.t)}</span>
            </div>

            <p className="turn-text">{highlightText(turn.text, turn.moments)}</p>

            {hasMoments && (
              <div className="turn-moments">
                {turn.moments.map((m, j) => (
                  <MomentBadge key={j} type={m.type} matchedText={m.matchedText} small />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
