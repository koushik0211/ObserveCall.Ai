import { BarChart3, AlertTriangle, Heart, TrendingUp } from 'lucide-react';
import { getSentimentDisplay } from '../utils/formatters';

/**
 * SummaryPanel — At-a-glance call metrics for supervisors.
 * Shows talk ratio bar, escalation count, empathy score, sentiment arc.
 */
export default function SummaryPanel({ summary }) {
  if (!summary) return null;

  const { talkRatio, escalationCount, empathyScore, sentimentArc } = summary;
  const s = getSentimentDisplay(sentimentArc);

  return (
    <div className="summary-panel">
      <h3 className="section-title"><BarChart3 size={16} /> Call Summary</h3>

      <div className="summary-grid">
        {/* Talk Ratio */}
        <div className="summary-card">
          <div className="summary-label">Talk Ratio</div>
          <div className="talk-ratio-bar">
            <div className="ratio-agent" style={{ width: `${talkRatio.agent}%` }}>
              Agent {talkRatio.agent}%
            </div>
            <div className="ratio-customer" style={{ width: `${talkRatio.customer}%` }}>
              Customer {talkRatio.customer}%
            </div>
          </div>
        </div>

        {/* Escalation Count */}
        <div className="summary-card">
          <div className="summary-label"><AlertTriangle size={14} /> Escalations</div>
          <div className="summary-value" style={{
            color: escalationCount > 0 ? 'var(--color-escalation)' : 'var(--color-empathy)'
          }}>
            {escalationCount}
          </div>
        </div>

        {/* Empathy Score */}
        <div className="summary-card">
          <div className="summary-label"><Heart size={14} /> Empathy Score</div>
          <div className="summary-value" style={{
            color: empathyScore >= 0.7 ? 'var(--color-empathy)'
              : empathyScore >= 0.4 ? 'var(--color-dead-air)'
              : 'var(--color-escalation)'
          }}>
            {(empathyScore * 100).toFixed(0)}%
          </div>
        </div>

        {/* Sentiment Arc */}
        <div className="summary-card">
          <div className="summary-label"><TrendingUp size={14} /> Sentiment</div>
          <div className="summary-value" style={{ color: s.color }}>
            {s.emoji} {s.label}
          </div>
        </div>
      </div>
    </div>
  );
}
