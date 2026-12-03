// Russian price convention: thousands grouped with spaces — «34 000 руб.»
export function formatPrice(price: number): string {
  return `${String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} руб.`
}
