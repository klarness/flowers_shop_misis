export async function getBouquets() {
  const response = await fetch(import.meta.env.DEV ? '/api/bouquets' : './products.json')
  if (!response.ok) throw Error('Ошибка загрузки')
  const data = await response.json()
  if (!Array.isArray(data)) throw Error('Неверные данные')
  return data
}
