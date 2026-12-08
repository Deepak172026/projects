export const TRACKING_STEPS = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']

export const calculateEstimatedDelivery = (orderDate, businessDays = 5) => {
  const deliveryDate = orderDate instanceof Date ? new Date(orderDate) : new Date(orderDate)
  if (Number.isNaN(deliveryDate.getTime())) return null
  deliveryDate.setHours(12, 0, 0, 0)
  let addedDays = 0
  while (addedDays < businessDays) {
    deliveryDate.setDate(deliveryDate.getDate() + 1)
    if (deliveryDate.getDay() !== 0) addedDays += 1
  }
  return deliveryDate
}

export const formatShopDate = (dateValue) => {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
  }).format(date)
}

export const getOrderEstimatedDelivery = (order) => {
  if (order?.estimatedDelivery) {
    const savedDate = new Date(`${order.estimatedDelivery}T12:00:00`)
    if (!Number.isNaN(savedDate.getTime())) return savedDate
  }
  return calculateEstimatedDelivery(order?.createdAt || new Date())
}

export const getTrackingStep = (createdAt, now = new Date()) => {
  const placedAt = new Date(createdAt)
  if (Number.isNaN(placedAt.getTime())) return 0
  const elapsedDays = Math.max(0, Math.floor((now.getTime() - placedAt.getTime()) / 86_400_000))
  if (elapsedDays >= 5) return 4
  if (elapsedDays >= 3) return 3
  if (elapsedDays >= 2) return 2
  if (elapsedDays >= 1) return 1
  return 0
}

export const toDateKey = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
