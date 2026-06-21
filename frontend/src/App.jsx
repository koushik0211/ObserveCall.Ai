import { useState, useEffect, useCallback } from 'react';
import { Plus, Activity } from 'lucide-react';
import { fetchCalls, fetchCallDetail } from './services/api';
import CallList from './components/CallList';
import TranscriptView from './components/TranscriptView';
import SummaryPanel from './components/SummaryPanel';
import MomentsSidebar from './components/MomentsSidebar';
import TimelineBar from './components/TimelineBar';
import AIInsightsPanel from './components/AIInsightsPanel';
import IngestModal from './components/IngestModal';
import EmptyState from './components/EmptyState';
import './App.css';

/**
 * App — Main application shell. Single-page layout with state-based navigation.
 * 
 * Layout:
 * ┌──────────────────────────────────────────────────────┐
 * │ Header (logo + ingest button)                        │
 * ├──────────┬───────────────────────────┬───────────────┤
 * │ CallList │ Main (Summary + Timeline  │ MomentsSidebar│
 * │ (left)   │  + Transcript + AI)       │ (right)       │
 * └──────────┴───────────────────────────┴───────────────┘
 */
export default function App() {
  // State
  const [calls, setCalls] = useState([]);
  const [selectedCallId, setSelectedCallId] = useState(null);
  const [callDetail, setCallDetail] = useState(null);
  const [agentFilter, setAgentFilter] = useState('');
  const [loadingCalls, setLoadingCalls] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [showIngest, setShowIngest] = useState(false);
  const [scrollToTurn, setScrollToTurn] = useState(null);
  const [error, setError] = useState('');

  // Fetch calls list
  const loadCalls = useCallback(async () => {
    try {
      setLoadingCalls(true);
      const data = await fetchCalls(agentFilter || null);
      setCalls(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingCalls(false);
    }
  }, [agentFilter]);

  useEffect(() => { loadCalls(); }, [loadCalls]);

  // Fetch call detail when selection changes
  useEffect(() => {
    if (!selectedCallId) {
      setCallDetail(null);
      return;
    }
    (async () => {
      try {
        setLoadingDetail(true);
        const data = await fetchCallDetail(selectedCallId);
        setCallDetail(data);
        setScrollToTurn(null);
      } catch (err) {
        setError(err.message);
        setCallDetail(null);
      } finally {
        setLoadingDetail(false);
      }
    })();
  }, [selectedCallId]);

  // Handle moment click — scroll to that turn
  const handleMomentClick = (turnIndex) => {
    setScrollToTurn(null); // Reset first to re-trigger effect
    setTimeout(() => setScrollToTurn(turnIndex), 50);
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <Activity size={24} className="brand-icon" />
          <h1>
            ObserveCall<span className="brand-dot">.</span>AI
          </h1>
        </div>
        <button className="btn-ingest" onClick={() => setShowIngest(true)}>
          <Plus size={18} />
          <span>Ingest Call</span>
        </button>
      </header>

      {/* ── Main Layout ── */}
      <div className="app-body">
        {/* Left: Call List */}
        <aside className="panel-left">
          <CallList
            calls={calls}
            selectedCallId={selectedCallId}
            onSelectCall={setSelectedCallId}
            agentFilter={agentFilter}
            onFilterChange={setAgentFilter}
            loading={loadingCalls}
          />
        </aside>

        {/* Center: Detail View */}
        <main className="panel-center">
          {error && (
            <div className="app-error">
              <EmptyState type="error" message={error} />
            </div>
          )}

          {!selectedCallId && !error && (
            <EmptyState
              type="no-selection"
              onAction={() => setShowIngest(true)}
              actionLabel="Ingest a Call"
            />
          )}

          {loadingDetail && (
            <div className="loading-detail">
              {[1,2,3,4].map(i => (
                <div key={i} className="skeleton" style={{ height: 80, marginBottom: 12, borderRadius: 10 }} />
              ))}
            </div>
          )}

          {callDetail && !loadingDetail && (
            <div className="detail-content animate-fade-in">
              {/* Summary */}
              <SummaryPanel summary={callDetail.summary} />

              {/* Timeline */}
              <TimelineBar
                moments={callDetail.moments}
                duration={callDetail.duration}
                onMomentClick={handleMomentClick}
              />

              {/* Transcript */}
              <div className="transcript-header">
                <h3 className="section-title">
                  📝 Transcript — {callDetail.agentName} ({callDetail.callId})
                </h3>
              </div>
              <TranscriptView
                annotatedTurns={callDetail.annotatedTurns}
                scrollToTurn={scrollToTurn}
              />

              {/* AI Insights */}
              <AIInsightsPanel callId={callDetail.callId} />
            </div>
          )}
        </main>

        {/* Right: Moments Sidebar */}
        <aside className="panel-right">
          {callDetail && (
            <MomentsSidebar
              moments={callDetail.moments}
              onMomentClick={handleMomentClick}
            />
          )}
        </aside>
      </div>

      {/* Ingest Modal */}
      <IngestModal
        isOpen={showIngest}
        onClose={() => setShowIngest(false)}
        onSuccess={loadCalls}
      />
    </div>
  );
}
