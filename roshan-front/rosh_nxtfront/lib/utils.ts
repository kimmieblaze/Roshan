export function formatKES(price: number | string): string {
  const numericPrice = typeof price === 'string' ? parseFloat(price) : price
  if (numericPrice === 0) return 'Free'

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 2,
  }).format(numericPrice)
}
