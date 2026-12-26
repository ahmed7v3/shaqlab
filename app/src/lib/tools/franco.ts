/**
 * Franco-Arabic (arabizi) to Arabic letters.
 * Arabizi has no standard spelling: short vowels are usually dropped and the
 * same sound can be written several ways, so the output is a readable
 * approximation. The cloud tool does the accurate job; this one works offline.
 */
const DIGITS: Record<string, string> = {
  '2': 'ء', '3': 'ع', '5': 'خ', '6': 'ط', '7': 'ح', '8': 'ق', '9': 'ص',
}
const DIGRAPHS: [string, string][] = [
  ['kh', 'خ'], ['th', 'ث'], ['sh', 'ش'], ['gh', 'غ'], ['ch', 'تش'], ['dh', 'ذ'],
  ['aa', 'ا'], ['ee', 'ي'], ['oo', 'و'], ['ou', 'و'],
]
const SINGLES: Record<string, string> = {
  b: 'ب', t: 'ت', s: 'س', j: 'ج', d: 'د', r: 'ر', z: 'ز', f: 'ف',
  q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي',
  o: 'و', i: 'ي', u: 'و', g: 'ج', p: 'ب', v: 'ف', c: 'ك',
}

export function francoToArabic(text: string): string {
  return text
    .split(/(\s+)/)
    .map((token) => {
      if (!token || /^\s+$/.test(token)) return token
      const lower = token.toLowerCase()
      let out = ''
      let i = 0
      // a word that starts with a vowel starts with a hamza
      if (/^[aeiou]/.test(lower)) {
        out = /^[ie]/.test(lower) ? 'إ' : 'أ'
        i = 1
      }
      while (i < lower.length) {
        const two = lower.slice(i, i + 2)
        const dg = DIGRAPHS.find(([k]) => k === two)
        if (dg) {
          out += dg[1]
          i += 2
          continue
        }
        const ch = lower[i]
        if (DIGITS[ch]) out += DIGITS[ch]
        else if (SINGLES[ch]) out += SINGLES[ch]
        // a, e are short vowels: not written in Arabic
        i++
      }
      return out
    })
    .join('')
}
