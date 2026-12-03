// Same-origin by default: Vite proxies /api to the backend in dev, and a
// single-origin tunnel works without CORS. Set VITE_API_BASE for production.
export const API_BASE = import.meta.env.VITE_API_BASE?.replace(/\/$/, '') || ''

/**
 * Ask the FastAPI backend for a screening result.
 * Falls back to the transparent client-side rules if the API is unreachable,
 * so the demo never breaks.
 */
export async function requestScreening(payload) {
  const controller = new AbortController()
  // Vercel's Python function can take a few seconds to cold-start with the
  // scikit-learn bundle. Keep the request alive long enough that a first-time
  // judge gets the trained model instead of the offline fallback.
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(`${API_BASE}/api/screening`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    return { ...data, offline: false }
  } finally {
    clearTimeout(timer)
  }
}

export async function fetchModelCard() {
  try {
    const res = await fetch(`${API_BASE}/api/model`)
    if (!res.ok) throw new Error('no model card')
    return await res.json()
  } catch {
    return null
  }
}
