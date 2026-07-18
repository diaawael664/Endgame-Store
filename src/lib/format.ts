export const formatPrice = (n: number) =>
  n === 0 ? 'Free' : `$${n.toFixed(2)}`

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
