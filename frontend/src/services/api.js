/**
 * api.js — Frontend API service layer.
 * 
 * WHY THIS FILE EXISTS:
 * Single source of truth for all backend communication.
 * Every component calls these functions instead of using fetch directly.
 * This means if the API URL changes, we only update ONE place.
 * 
 * HOW IT WORKS:
 * - API_BASE_URL points to the FastAPI backend (http://localhost:8000)
 * - Each function maps to one backend endpoint
 * - All functions handle errors consistently
 * - Returns parsed JSON data or throws with a meaningful message
 */

const API_BASE_URL = 'http://localhost:8000';

/**
 * Generic fetch wrapper with error handling.
 * All API functions use this internally.
 */
async function apiFetch(path, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      // Backend returns { error, message, status } for errors
      throw new Error(data.message || `API error: ${response.status}`);
    }

    return data;
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('Cannot connect to backend. Is the server running on port 8000?');
    }
    throw error;
  }
}

/**
 * POST /calls — Ingest a new call transcript.
 * 
 * @param {Object} callData - { callId, agentName, duration, turns }
 * @returns {Object} - { callId, momentCount }
 */
export async function ingestCall(callData) {
  return apiFetch('/calls', {
    method: 'POST',
    body: JSON.stringify(callData),
  });
}

/**
 * GET /calls — List all calls, optionally filtered by agent.
 * 
 * @param {string|null} agentFilter - Optional agent name filter
 * @returns {Array} - List of call summaries
 */
export async function fetchCalls(agentFilter = null) {
  const params = agentFilter ? `?agent=${encodeURIComponent(agentFilter)}` : '';
  return apiFetch(`/calls${params}`);
}

/**
 * GET /calls/:id — Get full call detail with annotated turns.
 * 
 * @param {string} callId - The call identifier
 * @returns {Object} - { callId, agentName, duration, annotatedTurns, moments, summary }
 */
export async function fetchCallDetail(callId) {
  return apiFetch(`/calls/${encodeURIComponent(callId)}`);
}

/**
 * GET /calls/:id/moments — Get only the moments list.
 * 
 * @param {string} callId - The call identifier
 * @returns {Array} - List of moment objects
 */
export async function fetchCallMoments(callId) {
  return apiFetch(`/calls/${encodeURIComponent(callId)}/moments`);
}

/**
 * GET /calls/:id/insights — Get AI coaching insight (Gemini).
 * 
 * @param {string} callId - The call identifier
 * @returns {Object} - { status, insight, reason? }
 */
export async function fetchCallInsights(callId) {
  return apiFetch(`/calls/${encodeURIComponent(callId)}/insights`);
}
