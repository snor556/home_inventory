import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Turn axios/network failures into readable Error messages.
function toReadableError(error) {
  const serverMessage = error.response?.data?.message
  if (serverMessage) return new Error(serverMessage)
  if (error.code === 'ERR_NETWORK' || !error.response) {
    return new Error('Could not reach the backend. Make sure the server is running.')
  }
  return new Error(error.message || `Request failed (${error.response.status})`)
}

async function request(config) {
  try {
    const { data } = await api.request(config)
    return data
  } catch (error) {
    throw toReadableError(error)
  }
}

export async function getItems(category) {
  const data = await request({
    method: 'get',
    url: '/items',
    params: category ? { category } : undefined,
  })
  return data.items || []
}

export async function getItemById(id) {
  const data = await request({ method: 'get', url: `/items/${id}` })
  return data.item
}

export async function searchItems(itemName) {
  try {
    const data = await request({
      method: 'get',
      url: '/items/search',
      params: { itemName },
    })
    // The backend returns a single item in the `items` property.
    return data.items ? [data.items] : []
  } catch (error) {
    // Backend responds 400 "item not found" when a search has no match.
    if (/not found/i.test(error.message)) return []
    throw error
  }
}

export async function createItem(payload) {
  const data = await request({ method: 'post', url: '/items', data: payload })
  return data.item
}

export async function updateItem(id, payload) {
  const data = await request({ method: 'patch', url: `/items/${id}`, data: payload })
  return data.changedItem ?? data.item
}

export async function updateItemStock(id, change, reason) {
  const data = await request({
    method: 'patch',
    url: `/items/${id}/stock`,
    data: { change, reason },
  })
  return data.item
}

export async function deleteItem(id) {
  return request({ method: 'delete', url: `/items/${id}` })
}

export function getErrorMessage(error) {
  return error?.message || 'Something went wrong.'
}

export default api
