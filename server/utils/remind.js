// Что и когда напомнить. День считается так же, как в app/game/main.js: по местному календарю человека
export function local(tz, now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, +x.value]))
  return { day: Date.UTC(p.year, p.month - 1, p.day) / 864e5, hour: p.hour }
}
const words = n => { const m = n % 10, h = n % 100; return n + ' ' + (m === 1 && h !== 11 ? 'слово' : m >= 2 && m <= 4 && (h < 12 || h > 14) ? 'слова' : 'слов') }
// "" если сегодня уже занимался или учить нечего
export function message(data, day) {
  if (data?.log?.[day]) return ''
  const cards = new Map()
  for (const s of data?.sets ?? []) for (const c of s.cards ?? []) cards.set(c.t, c)
  const all = [...cards.values()], isNew = c => c.lv === 0 && c.bx == null
  const due = all.filter(c => !isNew(c) && (c.due ?? 0) <= day).length, fresh = Math.min(5, all.filter(isNew).length)
  let run = 0
  while (data?.log?.[day - 1 - run]) run++
  const what = due ? `Пора повторить ${words(due)}` : fresh ? `Тебя ждут новые слова: ${fresh}` : ''
  return what && what + (run > 1 ? `. Дней подряд уже ${run}, не прерывай` : '')
}
