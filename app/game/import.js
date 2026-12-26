// Разбор вставленного списка слов. Понимает Quizlet, таблицы, CSV, заметки и списки из учебника.
const CYR = /[а-яё]/i, LAT = /[a-zäöüß]/i
export const SEPS = { auto: 'Определять самому', tab: 'Табуляция', dash: 'Тире', semi: 'Точка с запятой', comma: 'Запятая', colon: 'Двоеточие', eq: 'Знак =' }
const RE = { tab: /\t+/, dash: /\s+[—–-]+\s+|[—–]/, semi: /\s*;\s*/, comma: /\s*,\s*/, colon: /\s*:\s*/, eq: /\s*=\s*/ }
const clean = s => (s || '').trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"').trim()

// умлаут в последнем a/o/u: Apfel → Äpfel, Haus → Häus
export const umlaut = w => w.replace(/(au|[aou])(?!.*[aou])/i, m => ({ a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü', au: 'äu', Au: 'Äu' })[m] || m)

// строка таблицы: поля в кавычках и без, внутри кавычек может стоять сам разделитель
const fields = (line, by) => { const out = [], re = new RegExp(`(?:^|${by})(\\s*"(?:[^"]|"")*"\\s*(?=${by}|$)|[^${by}]*)`, 'g'); for (const m of line.matchAll(re)) out.push(m[1]); return out }
const row = ([a, b, ...rest]) => [a, b, rest.filter(x => x.trim()).join('\n')]

function split(line, sep) {
  if (sep === 'tab' && line.includes('\t')) return row(fields(line.replace(/\t+/g, '\t'), '\t'))
  if (sep !== 'auto') { const m = line.match(RE[sep]); return m ? [line.slice(0, m.index), line.slice(m.index + m[0].length)] : [line, ''] }
  if (line.includes('\t')) return row(fields(line, '\t'))
  const q = line.match(/^"(?:[^"]|"")*"\s*([,;])\s*(.*)$/)
  // второе поле без кавычек: запятые в нём принадлежат переводу
  if (q) { const f = fields(line, q[1]); return q[2].startsWith('"') ? row(f) : [f[0], q[2]] }
  // граница между латиницей и кириллицей: разделитель может быть любым, даже просто пробелом
  const m = line.match(/^([^а-яё]*[a-zäöüß.)!?])["\s,;:=—–-]+(["а-яё].*)$/i) || line.match(/^([^a-zäöüß]*[а-яё.)!?])["\s,;:=—–-]+(["a-zäöüß].*)$/i)
  if (m) return [m[1], m[2]]
  for (const k of ['dash', 'eq', 'semi', 'colon', 'comma']) { const x = line.match(RE[k]); if (x && x.index) return [line.slice(0, x.index), line.slice(x.index + x[0].length)] }
  return [line, '']
}

export function parseWords(text, sep = 'auto') {
  let lines = text.replace(/^\uFEFF/, '').replace(/[ \u00a0]{2,}/g, ' ').split(/\r?\n/).map(l => l.replace(/^\s*(?:\d+[.)]\s+|[•*·–—-]\s+)/, '').replace(/[ \u00a0]+$/, '')).filter(l => l.trim())
  // всё в одну строку через точку с запятой: «der Hund - собака; die Katze - кошка»
  if (lines.length === 1 && lines[0].split(';').filter(x => LAT.test(x) && CYR.test(x)).length > 1) lines = lines[0].split(';').map(x => x.trim()).filter(Boolean)
  let rows = lines.map(l => { const [t, d, n] = split(l, sep); return { t: clean(t), d: clean(d), n: (n || '').split('\n').map(clean).filter(Boolean).join('\n') } })
  // слово и перевод на соседних строках
  if (rows.length > 1 && rows.length % 2 === 0 && rows.every((r, i) => !r.d && (i % 2 ? CYR.test(r.t) : !CYR.test(r.t))))
    rows = rows.filter((_, i) => i % 2 === 0).map((r, i) => ({ ...r, d: rows[i * 2 + 1].t }))
  return rows.map(r => {
    if (CYR.test(r.t) && !CYR.test(r.d) && (LAT.test(r.d) || !r.d)) [r.t, r.d] = [r.d, r.t]
    // «der Hund, die Hunde» и словарное «der Hund, -e» / «der Apfel, ¨-»
    const p = r.t.match(/^((?:der|die|das) (\S+?)),\s*(?:(die \S+)|(¨?)-(¨?)([a-z]*))$/)
    if (p) { r.t = p[1]; r.n = ['Plural: ' + (p[3] || 'die ' + (p[4] || p[5] ? umlaut(p[2]) : p[2]) + p[6]), r.n].filter(Boolean).join('\n') }
    return r
  }).filter(r => r.t || r.d)
}
