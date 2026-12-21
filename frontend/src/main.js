import './style.css'
import { createItemForm } from './components/ItemForm.js'
import { createItemList } from './components/ItemList.js'
import * as api from './services/api.js'
import { getExpiryInfo, isExpiring } from './utils/itemStatus.js'
import { ITEM_CATEGORIES } from './constants/categories.js'

const tabsEl = document.getElementById('filter-tabs')
const categoryFilter = document.getElementById('category-filter')
const itemsContainer = document.getElementById('items-container')
const listMessage = document.getElementById('list-message')
const countLabel = document.getElementById('count')
const summaryEl = document.getElementById('summary')

const searchForm = document.getElementById('search-form')
const searchInput = document.getElementById('search-input')
const clearSearchBtn = document.getElementById('clear-search')

ITEM_CATEGORIES.forEach((category) => {
  const option = document.createElement('option')
  option.value = category
  option.textContent = category
  categoryFilter.appendChild(option)
})

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'finished', label: 'Finished' },
  { key: 'expiring', label: 'Expiring' },
]

const state = {
  items: [],
  query: null,
  filter: 'all',
  category: '',
  loading: false,
  error: null,
  busy: false,
}

const form = createItemForm({
  mount: document.getElementById('item-form-root'),
  titleEl: document.getElementById('form-title'),
  cancelButton: document.getElementById('cancel-edit'),
  onSubmit: handleFormSubmit,
})

const itemList = createItemList({
  mount: itemsContainer,
  onEdit: (item) => form.startEdit(item),
  onDelete: handleDelete,
  onAdjustQuantity: handleAdjustQuantity,
})

/* ---------- helpers ---------- */

function setListMessage(text = '', type = '') {
  listMessage.textContent = text
  listMessage.className = `message ${type ? `message-${type}` : ''}`.trim()
}

function filterItems(items, filter) {
  if (filter === 'finished') {
    return items.filter((item) => Number(item.quantity ?? 0) === 0)
  }
  if (filter === 'expiring') {
    return items.filter((item) => isExpiring(item.expiresOn))
  }
  return items
}

function getEmptyMessage() {
  if (state.query) {
    return state.category
      ? `No item named "${state.query}" found in ${state.category}.`
      : `No item found with the exact name "${state.query}".`
  }
  if (state.filter === 'finished') return 'No finished items. Items with quantity 0 appear here.'
  if (state.filter === 'expiring') return 'No items are expiring soon or expired.'
  if (state.category) return `No items in ${state.category} yet.`
  return 'No items yet. Add your first item using the form above.'
}

/* ---------- rendering ---------- */

function renderSummary() {
  if (state.loading || state.error) {
    summaryEl.innerHTML = ''
    return
  }

  const total = state.items.length
  const lowStock = state.items.filter((item) => {
    const quantity = Number(item.quantity ?? 0)
    return quantity > 0 && quantity <= Number(item.minQuantity ?? 1)
  }).length
  const finished = state.items.filter((item) => Number(item.quantity ?? 0) === 0).length
  const expired = state.items.filter(
    (item) => getExpiryInfo(item.expiresOn).key === 'expired'
  ).length

  const parts = [`<span class="chip">${total} ${total === 1 ? 'item' : 'items'}</span>`]
  if (lowStock > 0) parts.push(`<span class="chip chip-warning">${lowStock} low stock</span>`)
  if (finished > 0) parts.push(`<span class="chip">${finished} finished</span>`)
  if (expired > 0) parts.push(`<span class="chip chip-danger">${expired} expired</span>`)
  summaryEl.innerHTML = parts.join('')
}

function renderTabs() {
  tabsEl.innerHTML = FILTERS.map(({ key, label }) => {
    const active = state.filter === key
    const count = filterItems(state.items, key).length
    return `
      <button type="button" role="tab" class="tab${active ? ' active' : ''}"
        aria-selected="${active}" data-filter="${key}">
        ${label} <span class="tab-count">${count}</span>
      </button>
    `
  }).join('')
}

function render() {
  renderSummary()
  renderTabs()

  if (state.loading) {
    countLabel.textContent = ''
    setListMessage('Loading items…')
    itemList.render([], { emptyMessage: '' })
    return
  }

  if (state.error) {
    countLabel.textContent = ''
    setListMessage(state.error, 'error')
    itemList.render([], { emptyMessage: '' })
    return
  }

  const visible = filterItems(state.items, state.filter)
  const total = state.items.length

  if (state.query || state.filter !== 'all' || state.category) {
    const categoryText = state.category ? ` in ${state.category}` : ''
    countLabel.textContent = `${visible.length} of ${total} ${total === 1 ? 'item' : 'items'}${categoryText}`
  } else {
    countLabel.textContent = `${visible.length} ${visible.length === 1 ? 'item' : 'items'}`
  }

  setListMessage('')
  itemList.render(visible, { emptyMessage: getEmptyMessage() })
}

/* ---------- data loading ---------- */

async function loadItems(query = state.query) {
  state.query = query
  state.loading = true
  state.error = null
  render()

  try {
    if (query) {
      // The search endpoint returns one item; apply the category filter here.
      let results = await api.searchItems(query)
      if (state.category) {
        results = results.filter((item) => item.category === state.category)
      }
      state.items = results
    } else {
      state.items = await api.getItems(state.category || undefined)
    }
  } catch (error) {
    state.items = []
    state.error = api.getErrorMessage(error)
  } finally {
    state.loading = false
    render()
  }
}

/* ---------- handlers ---------- */

async function handleFormSubmit(values, editingId) {
  if (editingId) {
    await api.updateItem(editingId, values)
  } else {
    await api.createItem(values)
  }

  const message = editingId
    ? `"${values.name}" updated.`
    : `"${values.name}" added.`

  searchInput.value = ''
  categoryFilter.value = ''
  state.category = ''
  state.filter = 'all'
  await loadItems(null)
  return message
}

async function handleDelete(item) {
  if (state.busy) return
  if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return

  state.busy = true
  try {
    await api.deleteItem(item._id)
    if (form.isEditing(item._id)) form.reset()
    searchInput.value = ''
    categoryFilter.value = ''
    state.category = ''
    state.filter = 'all'
    await loadItems(null)
    setListMessage(`"${item.name}" deleted.`, 'success')
  } catch (error) {
    setListMessage(api.getErrorMessage(error), 'error')
  } finally {
    state.busy = false
  }
}

async function handleAdjustQuantity(item, direction) {
  if (state.busy) return

  const current = Number(item.quantity ?? 0)
  const next = Math.max(0, Math.round((current + direction) * 1000) / 1000)
  if (next === current) return

  const change = Math.round((next - current) * 1000) / 1000
  const reason = change > 0 ? 'bought' : 'used'

  state.busy = true
  try {
    await api.updateItemStock(item._id, change, reason)
    await loadItems(state.query)
  } catch (error) {
    setListMessage(api.getErrorMessage(error), 'error')
  } finally {
    state.busy = false
  }
}

/* ---------- events ---------- */

searchForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const query = searchInput.value.trim()
  loadItems(query || null)
})

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = ''
  loadItems(null)
})

tabsEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]')
  if (!button) return
  state.filter = button.dataset.filter
  render()
})

categoryFilter.addEventListener('change', () => {
  state.category = categoryFilter.value
  loadItems(state.query)
})

/* ---------- init ---------- */

loadItems(null)
