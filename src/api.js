export async function getBouquets() {
  const response = await fetch('/api/bouquets')
  if (!response.ok) throw Error('Ошибка загрузки')
  const data = await response.json()
  if (!Array.isArray(data)) throw Error('Неверные данные')
  return data
}
