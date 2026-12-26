import { stripDiacritics, stripTatweel, toWesternDigits } from './arabic'

export interface Change {
  from: string
  to: string
  reason: string
}

/* ---------------- punctuation & spacing ---------------- */

const AR_PUNCT: Record<string, string> = { ',': '،', ';': '؛', '?': '؟' }

export function fixPunctuation(text: string): { text: string; changes: Change[] } {
  const changes: Change[] = []
  let out = text

  // Arabic punctuation instead of Latin, only when the line is mostly Arabic
  const arabicLines = out.split('\n').map((line) => {
    const letters = line.match(/[\u0621-\u064a]/g)?.length ?? 0
    if (letters < 2) return line
    return line.replace(/[,;?]/g, (m) => AR_PUNCT[m] ?? m)
  })
  const joined = arabicLines.join('\n')
  if (joined !== out) {
    changes.push({ from: ', ; ?', to: '، ؛ ؟', reason: 'علامات ترقيم عربية' })
    out = joined
  }

  // no space before punctuation
  const before = out
  out = out.replace(/\s+([،؛؟!.:])(?=\s|$)/g, '$1')
  if (out !== before) changes.push({ from: 'مسافة قبل علامة', to: 'بدون مسافة', reason: 'إزالة مسافة قبل الترقيم' })

  // one space after punctuation
  const before2 = out
  out = out.replace(/([،؛؟!.:])(?=[^\s\d])/g, '$1 ')
  if (out !== before2) changes.push({ from: 'مسافة ناقصة', to: 'مسافة بعد الترقيم', reason: 'إضافة مسافة بعد الترقيم' })

  // collapse repeated spaces and stray spaces around newlines
  const before3 = out
  out = out
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/([\u0621-\u064a])\s+([،؛؟])/g, '$1$2')
  if (out !== before3) changes.push({ from: 'مسافات مكررة', to: 'مسافة واحدة', reason: 'ضبط المسافات' })

  // ellipsis and quotes
  const before4 = out
  out = out.replace(/\.{3,}/g, '…').replace(/"([^"\n]+)"/g, '«$1»')
  if (out !== before4) changes.push({ from: '... و "..."', to: '… و «...»', reason: 'تنضيد عربي' })

  return { text: out.trim(), changes }
}

/* ---------------- spelling / hamza ---------------- */

/** Word boundary that understands Arabic letters (JS \b only knows A-Z0-9_). */
const B = (core: string) => new RegExp(`(?<![\\u0621-\\u064a])${core}(?![\\u0621-\\u064a])`, 'g')

const SPELLING: [RegExp, string, string][] = [
  [B('ان\\s*شاء\\s*الله'), 'إن شاء الله', 'همزة قطع + كتابة منفصلة'],
  [B('انشاء\\s*الله'), 'إن شاء الله', 'همزة قطع + كتابة منفصلة'],
  [B('ان\\s*شالله'), 'إن شاء الله', 'همزة قطع'],
  [B('باذن\\s*الله'), 'بإذن الله', 'همزة كسر'],
  [B('ماشاء\\s*الله'), 'ما شاء الله', 'كتابة منفصلة'],
  [B('لا\\s*اله\\s*الا\\s*الله'), 'لا إله إلا الله', 'همزة قطع'],
  [B('لااله'), 'لا إله', 'كتابة منفصلة'],
  [B('الهم'), 'اللهم', 'لام مضعّفة'],
  [B('صلاه'), 'صلاة', 'تاء مربوطة'],
  [B('الصلاه'), 'الصلاة', 'تاء مربوطة'],
  [B('زكاه'), 'زكاة', 'تاء مربوطة'],
  [B('الزكاه'), 'الزكاة', 'تاء مربوطة'],
  [B('حياه'), 'حياة', 'تاء مربوطة'],
  [B('الحياة'), 'الحياة', 'تاء مربوطة'],
  [B('مدرسه'), 'مدرسة', 'تاء مربوطة'],
  [B('المدرسه'), 'المدرسة', 'تاء مربوطة'],
  [B('جامعه'), 'جامعة', 'تاء مربوطة'],
  [B('الجامعه'), 'الجامعة', 'تاء مربوطة'],
  [B('شركه'), 'شركة', 'تاء مربوطة'],
  [B('الشركه'), 'الشركة', 'تاء مربوطة'],
  [B('خدمه'), 'خدمة', 'تاء مربوطة'],
  [B('الخدمه'), 'الخدمة', 'تاء مربوطة'],
  [B('منصه'), 'منصة', 'تاء مربوطة'],
  [B('المنصه'), 'المنصة', 'تاء مربوطة'],
  [B('صفحه'), 'صفحة', 'تاء مربوطة'],
  [B('الصفحه'), 'الصفحة', 'تاء مربوطة'],
  [B('مشكله'), 'مشكلة', 'تاء مربوطة'],
  [B('المشكله'), 'المشكلة', 'تاء مربوطة'],
  [B('نتيجه'), 'نتيجة', 'تاء مربوطة'],
  [B('النتيجه'), 'النتيجة', 'تاء مربوطة'],
  [B('تجربه'), 'تجربة', 'تاء مربوطة'],
  [B('التجربه'), 'التجربة', 'تاء مربوطة'],
  [B('فكره'), 'فكرة', 'تاء مربوطة'],
  [B('الفكره'), 'الفكرة', 'تاء مربوطة'],
  [B('علي\\s+الاقل'), 'على الأقل', 'ألف مقصورة'],
  [B('الي\\s+الان'), 'إلى الآن', 'ألف مقصورة + همزة'],
  [B('الا\\s+اذا'), 'إلا إذا', 'همزة قطع'],
  [B('اذا'), 'إذا', 'همزة كسر'],
  [B('احيانا'), 'أحيانًا', 'همزة قطع + تنوين'],
  [B('ايضا'), 'أيضًا', 'همزة قطع + تنوين'],
  [B('اكثر'), 'أكثر', 'همزة قطع'],
  [B('افضل'), 'أفضل', 'همزة قطع'],
  [B('اول'), 'أول', 'همزة قطع'],
  [B('اخر'), 'آخر', 'مدّة'],
  [B('انشالله'), 'إن شاء الله', 'كتابة منفصلة'],
]

export function fixSpelling(text: string): { text: string; changes: Change[] } {
  const changes: Change[] = []
  let out = text
  for (const [re, to, reason] of SPELLING) {
    const matches = out.match(re)
    if (matches && matches.some((m) => m !== to)) {
      const sample = matches.find((m) => m !== to)!
      out = out.replace(re, to)
      changes.push({ from: sample, to, reason })
    }
  }
  return { text: out, changes }
}

/* ---------------- digits & numbers ---------------- */

export function formatNumbers(text: string): { text: string; changes: Change[] } {
  const changes: Change[] = []
  let out = text
  const arabicDigits = /[\u0660-\u0669]/.test(out)
  if (arabicDigits) {
    out = out.replace(/[\u0660-\u0669]/g, (d) => String(d.codePointAt(0)! - 0x0660))
    changes.push({ from: '٠١٢٣٤٥٦٧٨٩', to: '0123456789', reason: 'أرقام غربية' })
  }
  // 1000 -> 1,000  (only for 4+ digit plain integers)
  const before = out
  out = out.replace(/\b(\d{4,})(?![\d.,])/g, (m) => Number(m).toLocaleString('en-US'))
  if (out !== before) changes.push({ from: '1000000', to: '1,000,000', reason: 'فاصلة الآلاف' })
  return { text: out, changes }
}

/* ---------------- extraction ---------------- */

export interface Extracted {
  phones: string[]
  emails: string[]
  links: string[]
  numbers: string[]
}

export function extractEntities(text: string): Extracted {
  const western = toWesternDigits(text)
  const phones = new Set<string>()
  // Egypt: 010/011/012/015 + 8 digits, with optional +20 / 002
  for (const m of western.matchAll(/(?:\+?20|0020)?0?1[0125]\d{8}\b/g)) {
    let v = m[0].replace(/^\+?20/, '0').replace(/^0020/, '0')
    if (!v.startsWith('0')) v = '0' + v
    phones.add(v)
  }
  // landlines and other international numbers
  for (const m of western.matchAll(/\+\d{8,15}\b/g)) phones.add(m[0])
  const emails = new Set<string>()
  for (const m of text.matchAll(/[\w.+-]+@[\w-]+\.[\w.-]{2,}/g)) emails.add(m[0].toLowerCase())
  const links = new Set<string>()
  for (const m of text.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>()"']+/gi)) links.add(m[0].replace(/[.,؛،]$/, ''))
  const numbers = new Set<string>()
  for (const m of western.matchAll(/(?<![\w.])\d+(?:[.,]\d+)?(?![\w.])/g)) numbers.add(m[0])
  return { phones: [...phones], emails: [...emails], links: [...links], numbers: [...numbers] }
}

/* ---------------- lines ---------------- */

export function sortLines(text: string, mode: 'alpha' | 'alpha-desc' | 'length' = 'alpha'): string {
  const lines = text.split('\n')
  const collator = new Intl.Collator('ar', { sensitivity: 'base', numeric: true })
  const sorted = [...lines]
  if (mode === 'length') sorted.sort((a, b) => a.length - b.length)
  else sorted.sort((a, b) => (mode === 'alpha-desc' ? collator.compare(b, a) : collator.compare(a, b)))
  return sorted.join('\n')
}

export function dedupeLines(text: string, normalize = true): { text: string; removed: number } {
  const seen = new Set<string>()
  const out: string[] = []
  let removed = 0
  for (const line of text.split('\n')) {
    const key = normalize ? stripDiacritics(line).replace(/\s+/g, ' ').trim() : line
    if (key === '') {
      out.push(line)
      continue
    }
    if (seen.has(key)) {
      removed++
      continue
    }
    seen.add(key)
    out.push(line)
  }
  return { text: out.join('\n'), removed }
}

export function cleanLines(text: string): string {
  return text
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/g, '').replace(/^[ \t]+/g, ''))
    .filter((l, i, arr) => !(l === '' && arr[i - 1] === ''))
    .join('\n')
    .trim()
}

/* ---------------- styling ---------------- */

export function addKashida(text: string, width = 3): string {
  // elongate the last letter of each word with a tatweel run
  return text.replace(/([\u0621-\u064a])(\s|$)/g, (_m, letter, tail) => letter + '\u0640'.repeat(width) + tail)
}

export function removeKashida(text: string): string {
  return stripTatweel(text)
}

/** "hELLO wORLD" -> "Hello World" (Caps Lock was on for the first letter). */
export function fixCapsLock(text: string): { text: string; changed: boolean } {
  const words = text.split(/\s+/)
  const inverted = words.filter((w) => w.length > 1 && /^[a-z]/.test(w) && /[A-Z]/.test(w) && (w.match(/[A-Z]/g)?.length ?? 0) > w.length / 2).length
  if (inverted === 0) return { text, changed: false }
  const fixed = words
    .map((w) => {
      if (!/^[a-z]/.test(w) || !/[A-Z]/.test(w)) return w
      const lower = w.toLowerCase()
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')
  return { text: fixTrailingSpace(text, fixed), changed: true }
}

function fixTrailingSpace(original: string, fixed: string): string {
  return /\s$/.test(original) ? fixed + ' ' : fixed
}

export function stats(text: string) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = Array.from(text).length
  const charsNoSpace = Array.from(text.replace(/\s/g, '')).length
  const lines = text ? text.split('\n').length : 0
  const sentences = text.split(/[.!؟?\n]+/).filter((s) => s.trim().length > 0).length
  const minutes = words / 200
  const readTime = minutes < 1 ? 'أقل من دقيقة' : `${Math.round(minutes)} دقيقة`
  return { words, chars, charsNoSpace, lines, sentences, readTime }
}

export function lastWord(text: string): { head: string; last: string } {
  const m = text.match(/^(.*?)([\u0621-\u064aA-Za-z\u0660-\u0669]+)\s*$/s)
  if (!m) return { head: text, last: '' }
  return { head: m[1], last: m[2] }
}

export function lastSentence(text: string): { head: string; last: string } {
  const m = text.match(/^(.*[.!؟?\n])([^.!؟?\n]+)\s*$/s)
  if (!m) return { head: '', last: text }
  return { head: m[1], last: m[2] }
}

export function stripFormatting(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
