// Thin wrapper around the backend's /api/items endpoints.
const API_BASE = import.meta.env.VITE_API_URL || '/api'

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Could not reach the backend. Make sure the server is running.')
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    // Response had no JSON body.
  }

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`)
  }
  return data
}

export async function listItems() {
  const data = await request('/items')
  return data?.items || []
}

export async function searchItems(itemName) {
  const data = await request(`/items/search?itemName=${encodeURIComponent(itemName)}`)
  // The backend returns a single item in the `items` property.
  return data?.items ? [data.items] : []
}

export async function createItem(payload) {
  return request('/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateItem(id, payload) {
  return request(`/items/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function deleteItem(id) {
  return request(`/items/${id}`, { method: 'DELETE' })
}
