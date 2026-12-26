/** Hijri <-> Gregorian. Uses the Umm al-Qura calendar through Intl when available. */

export const HIJRI_MONTHS = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
]

export const GREG_MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
]

export interface HijriDate {
  year: number
  month: number
  day: number
  monthName: string
  formatted: string
}

function umalquraFormatter(): Intl.DateTimeFormat | null {
  try {
    return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC',
    })
  } catch {
    return null
  }
}

/** Tabular (Kuwaiti) algorithm: fallback when Intl has no Umm al-Qura data. */
function gregorianToJDN(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12)
  const y2 = y + 4800 - a
  const m2 = m + 12 * a - 3
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045
}

function jdnToHijri(jd: number): { year: number; month: number; day: number } {
  const l0 = jd - 1948440 + 10632
  const n = Math.floor((l0 - 1) / 10631)
  let l = l0 - 10631 * n + 354
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238)
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29
  const month = Math.floor((24 * l) / 709)
  const day = l - Math.floor((709 * month) / 24)
  const year = 30 * n + j - 30
  return { year, month, day }
}

export function gregorianToHijri(date: Date): HijriDate {
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + 1
  const d = date.getUTCDate()
  const fmt = umalquraFormatter()
  let hy = 0, hm = 0, hd = 0
  if (fmt) {
    const parts = fmt.formatToParts(new Date(Date.UTC(y, m - 1, d)))
    for (const p of parts) {
      if (p.type === 'year') hy = parseInt(p.value.replace(/[^\d]/g, ''), 10)
      if (p.type === 'month') hm = parseInt(p.value.replace(/[^\d]/g, ''), 10)
      if (p.type === 'day') hd = parseInt(p.value.replace(/[^\d]/g, ''), 10)
    }
  }
  if (!hy || !hm || !hd) {
    const t = jdnToHijri(gregorianToJDN(y, m, d))
    hy = t.year; hm = t.month; hd = t.day
  }
  const monthName = HIJRI_MONTHS[Math.min(11, Math.max(0, hm - 1))]
  return { year: hy, month: hm, day: hd, monthName, formatted: `${hd} ${monthName} ${hy} هـ` }
}

/** Approximate Gregorian date for a Hijri date, corrected against the Umm al-Qura calendar. */
export function hijriToGregorian(hy: number, hm: number, hd: number): Date {
  // start from the tabular approximation, then walk to the exact Umm al-Qura day
  const approxJdn = Math.floor((11 * hy + 3) / 30) + 354 * hy + 30 * hm - Math.floor((hm - 1) / 2) + hd + 1948440 - 385
  const jdnToDate = (jd: number) => {
    // convert JDN back to Gregorian
    let a = jd + 32044
    const b = Math.floor((4 * a + 3) / 146097)
    const c = a - Math.floor((146097 * b) / 4)
    const d2 = Math.floor((4 * c + 3) / 1461)
    const e = c - Math.floor((1461 * d2) / 4)
    const m2 = Math.floor((5 * e + 2) / 153)
    const day = e - Math.floor((153 * m2 + 2) / 5) + 1
    const month = m2 + 3 - 12 * Math.floor(m2 / 10)
    const year = 100 * b + d2 - 4800 + Math.floor(m2 / 10)
    return new Date(Date.UTC(year, month - 1, day))
  }
  const base = jdnToDate(approxJdn)
  for (let delta = -3; delta <= 3; delta++) {
    const candidate = new Date(base.getTime() + delta * 86400000)
    const h = gregorianToHijri(candidate)
    if (h.year === hy && h.month === hm && h.day === hd) return candidate
  }
  return base
}

export function formatGregorianAr(date: Date): string {
  return `${date.getUTCDate()} ${GREG_MONTHS_AR[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

export function parseDateInput(text: string): Date | null {
  const t = text.trim().replace(/[\u0660-\u0669]/g, (d) => String(d.codePointAt(0)! - 0x0660))
  if (!t) return null
  // dd/mm/yyyy or dd-mm-yyyy or yyyy-mm-dd
  let m = t.match(/^(\d{1,4})[/\-.](\d{1,2})[/\-.](\d{1,4})$/)
  if (m) {
    let [, a, b, c] = m
    if (a.length === 4) return new Date(Date.UTC(+a, +b - 1, +c))
    return new Date(Date.UTC(+c, +b - 1, +a))
  }
  m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  const parsed = new Date(t)
  if (!isNaN(parsed.getTime())) return new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()))
  return null
}
