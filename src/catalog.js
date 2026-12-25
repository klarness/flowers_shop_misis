export const money = (n) => n.toLocaleString('ru-RU') + ' ₽'
export const empty = {
  query: '',
  category: '',
  color: '',
  min: '',
  max: '',
  sort: 0,
}
export function select(items, f) {
  const words = f.query.toLowerCase().trim().split(/\s+/)
  const list = items.filter((p) => {
    const text = [p.name, p.flowers, p.category, p.color]
      .join(' ')
      .toLowerCase()
    return (
      words.every((w) => text.includes(w)) &&
      (!f.category || p.category === f.category) &&
      (!f.color || p.color === f.color) &&
      p.price >= Number(f.min) &&
      (!f.max || p.price <= Number(f.max))
    )
  })
  return f.sort ? list.sort((a, b) => f.sort * (a.price - b.price)) : list
}
