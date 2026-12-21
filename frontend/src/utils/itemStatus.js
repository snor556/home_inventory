// Date and expiry helpers shared by the list, form, and filters.

export function parseDateOnly(value) {
  if (!value) return null
  const parts = String(value).slice(0, 10).split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null
  const [year, month, day] = parts
  return new Date(year, month - 1, day)
}

export function formatDate(value) {
  const date = parseDateOnly(value)
  if (!date) return '—'
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function toDateInputValue(value) {
  return value ? String(value).slice(0, 10) : ''
}

export function getExpiryInfo(expiresOn) {
  if (!expiresOn) {
    return { key: 'no-expiry', badge: 'No expiry', type: 'neutral', detail: 'No expiry date' }
  }

  const expiry = parseDateOnly(expiresOn)
  if (!expiry) {
    return { key: 'invalid', badge: 'Invalid expiry', type: 'neutral', detail: 'Invalid expiry date' }
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Math.round((expiry - today) / 86400000)

  if (days < 0) {
    return {
      key: 'expired',
      badge: 'Expired',
      type: 'danger',
      detail: days === -1 ? 'Expired yesterday' : `Expired ${Math.abs(days)} days ago`,
      days,
    }
  }
  if (days === 0) {
    return { key: 'expiring-soon', badge: 'Expires today', type: 'warning', detail: 'Expires today', days }
  }
  if (days <= 3) {
    const unit = days === 1 ? 'day' : 'days'
    return {
      key: 'expiring-soon',
      badge: `Expires in ${days} ${unit}`,
      type: 'warning',
      detail: `Expires in ${days} ${unit}`,
      days,
    }
  }
  return { key: 'fresh', badge: 'Fresh', type: 'success', detail: `Expires on ${formatDate(expiresOn)}`, days }
}

export function isExpiring(expiresOn) {
  const { key } = getExpiryInfo(expiresOn)
  return key === 'expired' || key === 'expiring-soon'
}

export function getStockBadge(item) {
  const quantity = Number(item.quantity ?? 0)
  const minQuantity = Number(item.minQuantity ?? 1)

  if (quantity <= 0) {
    return { key: 'finished', badge: 'Finished', type: 'finished' }
  }
  if (quantity <= minQuantity) {
    return { key: 'low-stock', badge: 'Low stock', type: 'warning' }
  }
  return null
}
