import { useState } from 'react';
import { Bot, Loader2, Lightbulb, CheckCircle, AlertTriangle, Sparkles } from 'lucide-react';
import { fetchCallInsights } from '../services/api';

/**
 * AIInsightsPanel — Displays Gemini 2.5 Flash coaching insight.
 * Fetches on-demand when "Generate Insight" is clicked, then caches.
 */
export default function AIInsightsPanel({ callId }) {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchCallInsights(callId);
      setInsight(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-insights-panel">
      <h3 className="section-title"><Bot size={16} /> AI Coaching Insight</h3>

      {!insight && !loading && !error && (
        <div className="ai-generate-prompt">
          <Sparkles size={32} style={{ color: 'var(--accent-primary)', opacity: 0.6 }} />
          <p>Generate an AI-powered coaching recommendation for this call using Gemini 2.5 Flash.</p>
          <button className="btn-generate" onClick={handleGenerate}>
            <Bot size={16} /> Generate Insight
          </button>
        </div>
      )}

      {loading && (
        <div className="ai-loading">
          <Loader2 size={24} className="spin" />
          <p>Analyzing call with Gemini 2.5 Flash...</p>
        </div>
      )}

      {error && (
        <div className="ai-error">
          <AlertTriangle size={16} />
          <p>{error}</p>
          <button className="btn-retry" onClick={handleGenerate}>Retry</button>
        </div>
      )}

      {insight && insight.status === 'unavailable' && (
        <div className="ai-unavailable">
          <AlertTriangle size={16} />
          <p>AI insights unavailable: {insight.reason}</p>
        </div>
      )}

      {insight && insight.status === 'success' && insight.insight && (
        <div className="ai-result">
          {/* Issue */}
          <div className="ai-section">
            <h4><AlertTriangle size={14} /> Issue</h4>
            <p>{insight.insight.issue}</p>
          </div>

          {/* Resolution Steps */}
          <div className="ai-section">
            <h4><CheckCircle size={14} /> Recommended Resolution</h4>
            <ol>
              {insight.insight.resolution?.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          {/* Agent Strengths */}
          {insight.insight.agentStrengths?.length > 0 && (
            <div className="ai-section strengths">
              <h4><Sparkles size={14} /> Agent Strengths</h4>
              <ul>
                {insight.insight.agentStrengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Coaching Opportunities */}
          {insight.insight.coachingOpportunities?.length > 0 && (
            <div className="ai-section opportunities">
              <h4><Lightbulb size={14} /> Coaching Opportunities</h4>
              <ul>
                {insight.insight.coachingOpportunities.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
