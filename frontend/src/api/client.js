async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const data = await res.json()
      if (data?.detail) detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
    } catch {
      // ignore parse errors
    }
    throw new Error(detail)
  }
  if (res.status === 204) return null
  return res.json()
}

export function fetchItems(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      params.set(k, String(v).trim())
    }
  })
  const qs = params.toString()
  return request(`/api/items${qs ? `?${qs}` : ''}`)
}

export function fetchItem(id) {
  return request(`/api/items/${id}`)
}

export function createItem(payload) {
  return request('/api/items', { method: 'POST', body: JSON.stringify(payload) })
}

export function updateItem(id, patch) {
  return request(`/api/items/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
}

export function deleteItem(id) {
  return request(`/api/items/${id}`, { method: 'DELETE' })
}

export function searchTmdb(query) {
  return request(`/api/tmdb/search?q=${encodeURIComponent(query)}`)
}

export function fetchAnalytics() {
  return request('/api/analytics')
}

export function getRecommendations() {
  return request('/api/ai/recommend', { method: 'POST' })
}

export function draftAiReview(payload) {
  return request('/api/ai/review', { method: 'POST', body: JSON.stringify(payload) })
}
