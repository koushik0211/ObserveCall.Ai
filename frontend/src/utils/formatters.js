/**
 * formatters.js — Utility functions for display formatting.
 * 
 * WHY THIS FILE EXISTS:
 * Keeps formatting logic out of components. These pure functions
 * convert raw data into human-readable strings.
 */

/**
 * Format seconds into "Xm Ys" or "Xs" format.
 * Examples: 240 → "4m 0s", 65 → "1m 5s", 8 → "8s"
 */
export function formatDuration(seconds) {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}m ${secs}s`;
}

/**
 * Format a timestamp for display in the transcript.
 * Examples: 0 → "0:00", 65 → "1:05", 240 → "4:00"
 */
export function formatTimestamp(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Get the display-friendly name for a moment type.
 */
export function getMomentLabel(type) {
  const labels = {
    escalation_signal: 'Escalation',
    empathy_statement: 'Empathy',
    dead_air: 'Dead Air',
    long_monologue: 'Monologue',
  };
  return labels[type] || type;
}

/**
 * Get the CSS color variable name for a moment type.
 */
export function getMomentColor(type) {
  const colors = {
    escalation_signal: 'var(--color-escalation)',
    empathy_statement: 'var(--color-empathy)',
    dead_air: 'var(--color-dead-air)',
    long_monologue: 'var(--color-monologue)',
  };
  return colors[type] || 'var(--text-muted)';
}

/**
 * Get the CSS background color for a moment type.
 */
export function getMomentBgColor(type) {
  const colors = {
    escalation_signal: 'var(--color-escalation-bg)',
    empathy_statement: 'var(--color-empathy-bg)',
    dead_air: 'var(--color-dead-air-bg)',
    long_monologue: 'var(--color-monologue-bg)',
  };
  return colors[type] || 'transparent';
}

/**
 * Get the sentiment arc display properties.
 */
export function getSentimentDisplay(arc) {
  const map = {
    improved: { label: 'Improved ↑', color: 'var(--color-improved)', emoji: '📈' },
    declined: { label: 'Declined ↓', color: 'var(--color-declined)', emoji: '📉' },
    neutral:  { label: 'Neutral →', color: 'var(--color-neutral)', emoji: '➡️' },
  };
  return map[arc] || map.neutral;
}
