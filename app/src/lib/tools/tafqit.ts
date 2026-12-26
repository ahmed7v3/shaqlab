/**
 * تفقيط: writing an amount in Arabic words.
 * 1500 -> "ألف وخمسمائة", 1234.50 -> "ألف ومئتان وأربعة وثلاثون جنيهًا وخمسون قرشًا"
 */

const ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة']
const TEENS = [
  'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر',
  'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر',
]
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون']
const HUNDREDS = [
  '', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة',
  'ثمانمائة', 'تسعمائة',
]

interface Scale {
  one: string
  two: string
  few: string
  acc: string
}

const SCALES: Scale[] = [
  { one: 'ألف', two: 'ألفان', few: 'آلاف', acc: 'ألفًا' },
  { one: 'مليون', two: 'مليونان', few: 'ملايين', acc: 'مليونًا' },
  { one: 'مليار', two: 'ملياران', few: 'مليارات', acc: 'مليارًا' },
]

/** 1..999 in words, as a list of parts joined later with " و". */
function under1000(n: number): string[] {
  const parts: string[] = []
  const h = Math.floor(n / 100)
  const r = n % 100
  if (h) parts.push(HUNDREDS[h])
  if (r) {
    if (r <= 10) parts.push(ONES[r])
    else if (r < 20) parts.push(TEENS[r - 10])
    else {
      const t = Math.floor(r / 10)
      const u = r % 10
      parts.push(u ? `${ONES[u]} و${TENS[t]}` : TENS[t])
    }
  }
  return parts
}

/** The counted noun form follows the last two digits of the group. */
function countedNoun(g: number, forms: { one: string; two: string; few: string; acc: string }): string {
  if (g === 1) return forms.one
  if (g === 2) return forms.two
  const r = g % 100
  if (r >= 3 && r <= 10) return forms.few
  if (r >= 11 && r <= 99) return forms.acc
  return forms.one
}

function groupWords(g: number, scale: Scale): string {
  if (g === 1) return scale.one
  if (g === 2) return scale.two
  return `${under1000(g).join(' و')} ${countedNoun(g, scale)}`
}

/** Integer part (0..999,999,999,999) in words. */
export function integerToArabicWords(value: number): string {
  const n = Math.abs(Math.trunc(value))
  if (n === 0) return 'صفر'
  const groups: number[] = []
  let rest = n
  while (rest > 0) {
    groups.push(rest % 1000)
    rest = Math.floor(rest / 1000)
  }
  const parts: string[] = []
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i]
    if (!g) continue
    parts.push(i === 0 ? under1000(g).join(' و') : groupWords(g, SCALES[i - 1]))
  }
  return parts.join(' و')
}

export type CurrencyCode = 'EGP' | 'SAR' | 'USD' | 'AED' | 'KWD' | 'none'

interface Currency {
  one: string
  two: string
  few: string
  acc: string
  sub?: { one: string; two: string; few: string; acc: string; per: number }
}

const CURRENCIES: Record<Exclude<CurrencyCode, 'none'>, Currency> = {
  EGP: { one: 'جنيه', two: 'جنيهان', few: 'جنيهات', acc: 'جنيهًا', sub: { one: 'قرش', two: 'قرشان', few: 'قروش', acc: 'قرشًا', per: 100 } },
  SAR: { one: 'ريال', two: 'ريالان', few: 'ريالات', acc: 'ريالًا', sub: { one: 'هللة', two: 'هللتان', few: 'هللات', acc: 'هللةً', per: 100 } },
  AED: { one: 'درهم', two: 'درهمان', few: 'دراهم', acc: 'درهمًا', sub: { one: 'فلس', two: 'فلسان', few: 'فلوس', acc: 'فلسًا', per: 100 } },
  KWD: { one: 'دينار', two: 'ديناران', few: 'دنانير', acc: 'دينارًا', sub: { one: 'فلس', two: 'فلسان', few: 'فلوس', acc: 'فلسًا', per: 1000 } },
  USD: { one: 'دولار', two: 'دولاران', few: 'دولارات', acc: 'دولارًا', sub: { one: 'سنت', two: 'سنتان', few: 'سنتات', acc: 'سنتًا', per: 100 } },
}

function moneyPhrase(n: number, c: { one: string; two: string; few: string; acc: string }): string {
  if (n === 1) return `${c.one} واحد`
  if (n === 2) return c.two
  return `${integerToArabicWords(n)} ${countedNoun(n, c)}`
}

export interface TafqitOptions {
  currency?: CurrencyCode
  /** round to the sub-unit (piasters / halalas) instead of ignoring the fraction */
  withFraction?: boolean
}

export function tafqit(input: number | string, opts: TafqitOptions = {}): string {
  const currencyCode = opts.currency ?? 'none'
  const raw = typeof input === 'number' ? input : Number(String(input).replace(/[,\u066C\s\u00A0]/g, '').replace(/[\u0660-\u0669]/g, (d) => String(d.codePointAt(0)! - 0x0660)))
  if (!Number.isFinite(raw)) throw new Error('رقم غير صالح')
  const negative = raw < 0
  const abs = Math.abs(raw)
  const whole = Math.floor(abs)
  const cur = currencyCode === 'none' ? null : CURRENCIES[currencyCode]
  const per = cur?.sub?.per ?? 100
  const frac = Math.round((abs - whole) * per)

  const parts: string[] = []
  if (cur) {
    if (whole === 0 && frac === 0) return 'صفر'
    if (whole > 0) parts.push(moneyPhrase(whole, cur))
    if (frac > 0 && cur.sub && (opts.withFraction ?? true)) parts.push(moneyPhrase(frac, cur.sub))
  } else {
    parts.push(integerToArabicWords(whole))
    if (frac > 0 && (opts.withFraction ?? true)) {
      parts.push(`${integerToArabicWords(frac)} من ${per}`)
    }
  }
  const text = parts.join(' و')
  return (negative ? 'سالب ' : '') + text
}

/** Words back to a number is intentionally unsupported: the tool is one-way. */
export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  none: 'أرقام فقط',
  EGP: 'جنيه مصري',
  SAR: 'ريال سعودي',
  AED: 'درهم إماراتي',
  KWD: 'دينار كويتي',
  USD: 'دولار أمريكي',
}
