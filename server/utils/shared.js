// набор от браузера: только то, что нужно показать, с ограничением размеров. null: прислали не набор
const str = (x, max) => typeof x === 'string' && x.trim() && x.length <= max
export function cleanSet(b) {
  if (!str(b?.title, 200) || !Array.isArray(b.cards) || !b.cards.length || b.cards.length > 2000) return null
  const cards = b.cards.map(c => Array.isArray(c) && str(c[0], 500) && str(c[1], 500) ? [c[0], c[1], typeof c[2] === 'string' ? c[2].slice(0, 2000) : ''] : null)
  return cards.includes(null) ? null : { title: b.title.trim(), cards }
}
