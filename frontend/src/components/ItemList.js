import { formatDate, getExpiryInfo, getStockBadge } from '../utils/itemStatus.js'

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

function renderItem(item) {
  const quantity = Number(item.quantity ?? 0)
  const minQuantity = Number(item.minQuantity ?? 1)
  const id = escapeHtml(item._id)
  const safeName = escapeHtml(item.name)
  const expiry = getExpiryInfo(item.expiresOn)
  const stockBadge = getStockBadge(item)

  const badgeList = []
  if (stockBadge) {
    badgeList.push(
      `<span class="badge badge-${stockBadge.type}">${escapeHtml(stockBadge.badge)}</span>`
    )
  }
  badgeList.push(
    `<span class="badge badge-${expiry.type}" title="${escapeHtml(expiry.detail)}">${escapeHtml(expiry.badge)}</span>`
  )

  return `
    <article class="item-card ${quantity <= 0 ? 'is-out' : ''}" data-id="${id}">
      <div class="item-top">
        <div>
          <h3 class="item-name">${safeName}</h3>
          <span class="category">${escapeHtml(item.category || 'Uncategorized')}</span>
        </div>
        <div class="badges">${badgeList.join('')}</div>
      </div>

      <dl class="item-details">
        <div>
          <dt>Quantity</dt>
          <dd>
            <strong>${escapeHtml(formatNumber(item.quantity))}</strong> ${escapeHtml(item.unit || '')}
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

export function createItemList({ mount, onEdit, onDelete, onAdjustQuantity }) {
  let currentItems = []

  mount.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]')
    if (!button) return

    const item = currentItems.find((entry) => entry._id === button.dataset.id)
    if (!item) return

    switch (button.dataset.action) {
      case 'edit':
        onEdit?.(item)
        break
      case 'delete':
        onDelete?.(item)
        break
      case 'increase':
        onAdjustQuantity?.(item, 1)
        break
      case 'decrease':
        onAdjustQuantity?.(item, -1)
        break
    }
  })

  function render(items = [], { emptyMessage = 'No items to show.' } = {}) {
    currentItems = items

    if (items.length === 0) {
      mount.innerHTML = emptyMessage
        ? `<p class="empty-state">${escapeHtml(emptyMessage)}</p>`
        : ''
      return
    }

    mount.innerHTML = items.map(renderItem).join('')
  }

  return { render }
}
