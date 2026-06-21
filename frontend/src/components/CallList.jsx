import { Phone, Clock, Zap, Filter } from 'lucide-react';
import { formatDuration, getSentimentDisplay } from '../utils/formatters';
import EmptyState from './EmptyState';

/**
 * CallList — Sidebar list of all ingested calls.
 * Filterable by agent name. Click to select a call.
 */
export default function CallList({ calls, selectedCallId, onSelectCall, agentFilter, onFilterChange, loading }) {
  const sentiment = (arc) => getSentimentDisplay(arc);

  return (
    <div className="call-list">
      <div className="call-list-header">
        <h2><Phone size={18} /> Calls {!loading && calls?.length > 0 && <span className="badge-count">{calls.length}</span>}</h2>
      </div>

      {/* Agent Filter */}
      <div className="call-list-filter">
        <Filter size={14} />
        <input
          type="text"
          placeholder="Filter by agent..."
          value={agentFilter}
          onChange={(e) => onFilterChange(e.target.value)}
        />
        {agentFilter && (
          <button onClick={() => onFilterChange('')} className="clear-btn">✕</button>
        )}
      </div>

      {/* Call Items */}
      <div className="call-list-items">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 72, margin: '8px 12px', borderRadius: 10 }} />)
        ) : calls.length === 0 ? (
          <EmptyState type={agentFilter ? 'no-calls' : 'no-calls'} />
        ) : (
          calls.map((call) => {
            const s = sentiment(call.sentimentArc);
            const isActive = call.callId === selectedCallId;
            return (
              <div
                key={call.callId}
                className={`call-item ${isActive ? 'active' : ''}`}
                onClick={() => onSelectCall(call.callId)}
              >
                <div className="call-item-top">
                  <span className="call-agent">{call.agentName}</span>
                  <span className="call-duration">
                    <Clock size={12} /> {formatDuration(call.duration)}
                  </span>
                </div>
                <div className="call-item-bottom">
                  <span className="call-id">{call.callId}</span>
                  <div className="call-meta">
                    {call.momentCount > 0 && (
                      <span className="call-moments">
                        <Zap size={12} /> {call.momentCount}
                      </span>
                    )}
                    <span className="sentiment-badge" style={{ color: s.color }}>
                      {s.emoji} {s.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
