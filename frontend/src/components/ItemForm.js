import { toDateInputValue } from '../utils/itemStatus.js'
import { ITEM_CATEGORIES } from '../constants/categories.js'

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

const CATEGORY_OPTIONS = ITEM_CATEGORIES
  .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
  .join('')

const FORM_MARKUP = `
  <form id="item-form" class="item-form" novalidate>
    <div class="field">
      <label for="name">Name *</label>
      <input id="name" name="name" type="text" placeholder="e.g. Rice" autocomplete="off" required />
    </div>

    <div class="field">
      <label for="category">Category *</label>
      <select id="category" name="category" required>
        <option value="">Select category</option>
        ${CATEGORY_OPTIONS}
      </select>
    </div>

    <div class="field">
      <label for="quantity">Quantity *</label>
      <input id="quantity" name="quantity" type="number" min="0" step="any" placeholder="0" required />
    </div>

    <div class="field">
      <label for="unit">Unit *</label>
      <select id="unit" name="unit" required>
        <option value="">Select unit</option>
        <option value="kg">kg</option>
        <option value="g">g</option>
        <option value="litre">litre</option>
        <option value="ml">ml</option>
        <option value="pcs">pcs</option>
        <option value="pack">pack</option>
      </select>
    </div>

    <div class="field">
      <label for="minQuantity">Minimum quantity</label>
      <input id="minQuantity" name="minQuantity" type="number" min="0" step="any" placeholder="1" />
    </div>

    <div class="field">
      <label for="boughtOn">Bought on</label>
      <input id="boughtOn" name="boughtOn" type="date" />
    </div>

    <div class="field">
      <label for="expiresOn">Expires on</label>
      <input id="expiresOn" name="expiresOn" type="date" />
    </div>

    <div class="form-actions">
      <button type="submit" id="submit-btn" class="btn btn-primary">Add item</button>
      <button type="button" id="reset-btn" class="btn btn-ghost">Clear</button>
    </div>
  </form>
  <p id="item-form-message" class="message" role="status" aria-live="polite"></p>
`

export function createItemForm({ mount, titleEl, cancelButton, onSubmit }) {
  mount.innerHTML = FORM_MARKUP

  const form = mount.querySelector('#item-form')
  const messageEl = mount.querySelector('#item-form-message')
  const submitBtn = mount.querySelector('#submit-btn')
  const resetBtn = mount.querySelector('#reset-btn')

  const fields = {
    name: mount.querySelector('#name'),
    category: mount.querySelector('#category'),
    quantity: mount.querySelector('#quantity'),
    unit: mount.querySelector('#unit'),
    minQuantity: mount.querySelector('#minQuantity'),
    boughtOn: mount.querySelector('#boughtOn'),
    expiresOn: mount.querySelector('#expiresOn'),
  }

  let editingId = null
  let submitting = false

  function setMessage(text = '', type = '') {
    messageEl.textContent = text
    messageEl.className = `message ${type ? `message-${type}` : ''}`.trim()
  }

  function clearInvalid() {
    Object.values(fields).forEach((field) => field.classList.remove('input-error'))
  }

  function invalid(field, message) {
    clearInvalid()
    field.classList.add('input-error')
    field.focus()
    setMessage(message, 'error')
    return null
  }

  function readForm() {
    clearInvalid()

    const name = fields.name.value.trim()
    const category = fields.category.value.trim()
    const quantityRaw = fields.quantity.value.trim()
    const unit = fields.unit.value
    const minRaw = fields.minQuantity.value.trim()
    const boughtOn = fields.boughtOn.value
    const expiresOn = fields.expiresOn.value

    if (!name) return invalid(fields.name, 'Name is required.')
    if (!category) return invalid(fields.category, 'Please select a category.')
    if (quantityRaw === '') return invalid(fields.quantity, 'Quantity is required.')

    const quantity = Number(quantityRaw)
    if (!Number.isFinite(quantity) || quantity < 0) {
      return invalid(fields.quantity, 'Quantity must be a number of 0 or more.')
    }

    if (!unit) return invalid(fields.unit, 'Please select a unit.')

    const minQuantity = minRaw === '' ? 1 : Number(minRaw)
    if (!Number.isFinite(minQuantity) || minQuantity < 0) {
      return invalid(fields.minQuantity, 'Minimum quantity must be a number of 0 or more.')
    }

    if (boughtOn && expiresOn && expiresOn < boughtOn) {
      return invalid(fields.expiresOn, 'Expiry date cannot be before the bought date.')
    }

    return {
      name,
      category,
      quantity,
      unit,
      minQuantity,
      boughtOn: boughtOn || null,
      expiresOn: expiresOn || null,
    }
  }

  // Clears the fields and returns to "Add item" mode without touching the message.
  function resetFields() {
    editingId = null
    form.reset()
    clearInvalid()
    titleEl.textContent = 'Add item'
    submitBtn.textContent = 'Add item'
    cancelButton.classList.add('hidden')
  }

  function reset() {
    resetFields()
    setMessage('')
  }

  function startEdit(item) {
    if (submitting) return

    clearInvalid()
    editingId = item._id
    fields.name.value = item.name || ''
    fields.category.value = item.category || ''
    fields.quantity.value = item.quantity ?? ''
    fields.unit.value = item.unit || ''
    fields.minQuantity.value = item.minQuantity ?? ''
    fields.boughtOn.value = toDateInputValue(item.boughtOn)
    fields.expiresOn.value = toDateInputValue(item.expiresOn)

    titleEl.textContent = 'Edit item'
    submitBtn.textContent = 'Save changes'
    cancelButton.classList.remove('hidden')
    setMessage('')

    mount.scrollIntoView({ behavior: 'smooth', block: 'start' })
    fields.name.focus({ preventScroll: true })
  }

  form.addEventListener('input', (event) => {
    event.target.classList?.remove('input-error')
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (submitting) return

    const values = readForm()
    if (!values) return

    const wasEditing = editingId !== null
    submitting = true
    submitBtn.disabled = true
    resetBtn.disabled = true
    setMessage('Saving…')

    try {
      const successMessage = await onSubmit(values, editingId)
      resetFields()
      setMessage(
        successMessage || (wasEditing ? 'Item updated successfully.' : 'Item added successfully.'),
        'success'
      )
    } catch (error) {
      setMessage(error.message || 'Could not save the item.', 'error')
    } finally {
      submitting = false
      submitBtn.disabled = false
      resetBtn.disabled = false
    }
  })

  resetBtn.addEventListener('click', reset)
  cancelButton.addEventListener('click', reset)

  return {
    startEdit,
    reset,
    setMessage,
    isEditing: (id) => editingId === id,
  }
}
