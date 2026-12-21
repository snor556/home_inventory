import './style.css'
import {
  listItems,
  searchItems,
  createItem,
  updateItem,
  deleteItem,
} from './api.js'

const form = document.getElementById('item-form')
const formTitle = document.getElementById('form-title')
const submitBtn = document.getElementById('submit-btn')
const resetBtn = document.getElementById('reset-btn')
const cancelEditBtn = document.getElementById('cancel-edit')
const formMessage = document.getElementById('form-message')

const nameInput = document.getElementById('name')
const categoryInput = document.getElementById('category')
const quantityInput = document.getElementById('quantity')
const unitInput = document.getElementById('unit')
const minQuantityInput = document.getElementById('minQuantity')
const boughtOnInput = document.getElementById('boughtOn')
const expiresOnInput = document.getElementById('expiresOn')

const searchForm = document.getElementById('search-form')
const searchInput = document.getElementById('search-input')
const clearSearchBtn = document.getElementById('clear-search')

const itemsContainer = document.getElementById('items-container')
const listMessage = document.getElementById('list-message')
const countLabel = document.getElementById('count')
const summaryEl = document.getElementById('summary')

const state = {
  items: [],
  editingId: null,
  query: null,
  loading: false,
  busy: false,
  error: null,
}

/* ---------- helpers ---------- */

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function formatNumber(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return String(value ?? '—')
  return Number.isInteger(num) ? String(num) : String(Math.round(num * 1000) / 1000)
}

function parseDateOnly(value) {
  if (!value) return null
  const parts = String(value).slice(0, 10).split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null
  const [year, month, day] = parts
  return new Date(year, month - 1, day)
}

function formatDate(value) {
  const date = parseDateOnly(value)
  if (!date) return '—'
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function toDateInputValue(value) {
  return value ? String(value).slice(0, 10) : ''
}

function getItemBadges(item) {
  const badges = []
  const quantity = Number(item.quantity ?? 0)
  const minQuantity = Number(item.minQuantity ?? 1)

  if (quantity <= 0) {
    badges.push({ label: 'Out of stock', type: 'danger' })
  } else if (quantity <= minQuantity) {
    badges.push({ label: 'Low stock', type: 'warning' })
  }

  const expiry = parseDateOnly(item.expiresOn)
  if (expiry) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const days = Math.round((expiry - today) / 86400000)
    if (days < 0) {
      badges.push({ label: 'Expired', type: 'danger' })
    } else if (days === 0) {
      badges.push({ label: 'Expires today', type: 'warning' })
    } else if (days <= 3) {
      badges.push({ label: `Expires in ${days}d`, type: 'warning' })
    }
  }

  return badges
}

/* ---------- rendering ---------- */

function setFormMessage(text = '', type = '') {
  formMessage.textContent = text
  formMessage.className = `message ${type ? `message-${type}` : ''}`.trim()
}

function setListMessage(text = '', type = '') {
  listMessage.textContent = text
  listMessage.className = `message ${type ? `message-${type}` : ''}`.trim()
}

function renderSummary() {
  if (state.loading || state.error) {
    summaryEl.innerHTML = ''
    return
  }

  const total = state.items.length
  const lowStock = state.items.filter((item) => {
    const qty = Number(item.quantity ?? 0)
    return qty <= Number(item.minQuantity ?? 1)
  }).length
  const expired = state.items.filter((item) =>
    getItemBadges(item).some((badge) => badge.label === 'Expired')
  ).length

  const parts = [`<span class="chip">${total} ${total === 1 ? 'item' : 'items'}</span>`]
  if (lowStock > 0) parts.push(`<span class="chip chip-warning">${lowStock} low stock</span>`)
  if (expired > 0) parts.push(`<span class="chip chip-danger">${expired} expired</span>`)
  summaryEl.innerHTML = parts.join('')
}

function itemCard(item) {
  const quantity = Number(item.quantity ?? 0)
  const minQuantity = Number(item.minQuantity ?? 1)
  const id = escapeHtml(item._id)
  const safeName = escapeHtml(item.name)
  const badges = getItemBadges(item)
  const badgeHtml = badges
    .map((badge) => `<span class="badge badge-${badge.type}">${escapeHtml(badge.label)}</span>`)
    .join('')

  return `
    <article class="item-card ${quantity <= 0 ? 'is-out' : ''}">
      <div class="item-top">
        <div>
          <h3 class="item-name">${safeName}</h3>
          <span class="category">${escapeHtml(item.category || 'Uncategorized')}</span>
        </div>
        <div class="badges">${badgeHtml}</div>
      </div>

      <dl class="item-details">
        <div>
          <dt>Quantity</dt>
          <dd><strong>${escapeHtml(formatNumber(item.quantity))}</strong> ${escapeHtml(item.unit || '')}
            <span class="muted">(min ${escapeHtml(formatNumber(minQuantity))})</span>
          </dd>
        </div>
        <div>
          <dt>Bought on</dt>
          <dd>${escapeHtml(formatDate(item.boughtOn))}</dd>
        </div>
        <div>
          <dt>Expires on</dt>
          <dd>${escapeHtml(formatDate(item.expiresOn))}</dd>
        </div>
      </dl>

      <div class="item-actions">
        <div class="qty-controls" aria-label="Adjust quantity">
          <button type="button" class="btn btn-small" data-action="decrease" data-id="${id}"
            aria-label="Decrease quantity of ${safeName}" ${quantity <= 0 ? 'disabled' : ''}>−</button>
          <button type="button" class="btn btn-small" data-action="increase" data-id="${id}"
            aria-label="Increase quantity of ${safeName}">+</button>
        </div>
        <div class="action-buttons">
          <button type="button" class="btn btn-small" data-action="edit" data-id="${id}">Edit</button>
          <button type="button" class="btn btn-small btn-danger" data-action="delete" data-id="${id}">Delete</button>
        </div>
      </div>
    </article>
  `
}

function renderItems() {
  renderSummary()

  if (state.loading) {
    countLabel.textContent = ''
    setListMessage('Loading items…')
    itemsContainer.innerHTML = ''
    return
  }

  if (state.error) {
    countLabel.textContent = ''
    setListMessage(state.error, 'error')
    itemsContainer.innerHTML = ''
    return
  }

  const total = state.items.length
  countLabel.textContent = state.query
    ? `${total} result${total === 1 ? '' : 's'} for "${state.query}"`
    : `${total} ${total === 1 ? 'item' : 'items'}`

  if (total === 0) {
    setListMessage(
      state.query
        ? 'No item found with that exact name.'
        : 'No items yet. Add your first item using the form above.'
    )
    itemsContainer.innerHTML = ''
    return
  }

  setListMessage('')
  itemsContainer.innerHTML = state.items.map(itemCard).join('')
}

/* ---------- data loading ---------- */

async function loadItems(query = state.query) {
  state.query = query
  state.loading = true
  state.error = null
  renderItems()

  try {
    state.items = query ? await searchItems(query) : await listItems()
  } catch (error) {
    // Backend responds 400 "item not found" when a search has no match.
    if (query && /not found/i.test(error.message)) {
      state.items = []
    } else {
      state.items = []
      state.error = error.message
    }
  } finally {
    state.loading = false
    renderItems()
  }
}

/* ---------- form ---------- */

function resetForm() {
  form.reset()
  state.editingId = null
  formTitle.textContent = 'Add item'
  submitBtn.textContent = 'Add item'
  cancelEditBtn.classList.add('hidden')
}

function exitEditMode() {
  resetForm()
  setFormMessage('')
}

function startEdit(id) {
  const item = state.items.find((entry) => entry._id === id)
  if (!item) return

  state.editingId = id
  nameInput.value = item.name || ''
  categoryInput.value = item.category || ''
  quantityInput.value = item.quantity ?? ''
  unitInput.value = item.unit || ''
  minQuantityInput.value = item.minQuantity ?? ''
  boughtOnInput.value = toDateInputValue(item.boughtOn)
  expiresOnInput.value = toDateInputValue(item.expiresOn)

  formTitle.textContent = 'Edit item'
  submitBtn.textContent = 'Save changes'
  cancelEditBtn.classList.remove('hidden')
  setFormMessage('')

  form.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' })
  nameInput.focus({ preventScroll: true })
}

function readForm() {
  const name = nameInput.value.trim()
  const category = categoryInput.value.trim()
  const quantityRaw = quantityInput.value.trim()
  const unit = unitInput.value
  const minRaw = minQuantityInput.value.trim()
  const boughtOn = boughtOnInput.value
  const expiresOn = expiresOnInput.value

  if (!name || !category || quantityRaw === '' || !unit) {
    return { error: 'Please fill in name, category, quantity and unit.' }
  }

  const quantity = Number(quantityRaw)
  if (!Number.isFinite(quantity) || quantity < 0) {
    return { error: 'Quantity must be a number of 0 or more.' }
  }

  const minQuantity = minRaw === '' ? 1 : Number(minRaw)
  if (!Number.isFinite(minQuantity) || minQuantity < 0) {
    return { error: 'Minimum quantity must be a number of 0 or more.' }
  }

  if (boughtOn && expiresOn && expiresOn < boughtOn) {
    return { error: 'Expiry date cannot be before the bought date.' }
  }

  return { name, category, quantity, unit, minQuantity, boughtOn, expiresOn }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (state.busy) return

  const values = readForm()
  if (values.error) {
    setFormMessage(values.error, 'error')
    return
  }

  state.busy = true
  submitBtn.disabled = true
  setFormMessage('Saving…')

  try {
    if (state.editingId) {
      // Send null for empty dates so they can be cleared on update.
      await updateItem(state.editingId, {
        ...values,
        boughtOn: values.boughtOn || null,
        expiresOn: values.expiresOn || null,
      })
    } else {
      const payload = { ...values }
      if (!payload.boughtOn) delete payload.boughtOn
      if (!payload.expiresOn) delete payload.expiresOn
      await createItem(payload)
    }

    const message = state.editingId
      ? `"${values.name}" updated.`
      : `"${values.name}" added.`

    exitEditMode()
    searchInput.value = ''
    await loadItems(null)
    setFormMessage(message, 'success')
  } catch (error) {
    setFormMessage(error.message, 'error')
  } finally {
    state.busy = false
    submitBtn.disabled = false
  }
})

resetBtn.addEventListener('click', () => {
  exitEditMode()
})

cancelEditBtn.addEventListener('click', () => {
  exitEditMode()
})

/* ---------- search ---------- */

searchForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const query = searchInput.value.trim()
  loadItems(query || null)
})

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = ''
  loadItems(null)
})

/* ---------- item actions ---------- */

itemsContainer.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]')
  if (!button || state.busy) return

  const { action, id } = button.dataset
  const item = state.items.find((entry) => entry._id === id)
  if (!item) return

  if (action === 'edit') {
    startEdit(id)
    return
  }

  if (action === 'delete') {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    state.busy = true
    try {
      await deleteItem(id)
      if (state.editingId === id) exitEditMode()
      searchInput.value = ''
      await loadItems(null)
      setListMessage(`"${item.name}" deleted.`, 'success')
    } catch (error) {
      setListMessage(error.message, 'error')
    } finally {
      state.busy = false
    }
    return
  }

  if (action === 'increase' || action === 'decrease') {
    const step = action === 'increase' ? 1 : -1
    const nextQuantity = Math.max(
      0,
      Math.round((Number(item.quantity ?? 0) + step) * 1000) / 1000
    )
    if (nextQuantity === Number(item.quantity ?? 0)) return

    state.busy = true
    try {
      await updateItem(id, { quantity: nextQuantity })
      await loadItems(state.query)
    } catch (error) {
      setListMessage(error.message, 'error')
    } finally {
      state.busy = false
    }
  }
})

/* ---------- init ---------- */

loadItems(null)
