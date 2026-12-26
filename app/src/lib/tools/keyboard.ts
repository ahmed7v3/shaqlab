import { countArabic, countLatin } from './arabic'

/**
 * Standard Windows Arabic (101) keyboard layout, letter and punctuation keys.
 * Typing "hello" with the layout on Arabic produces "اثممخ"; flipping maps it back.
 */
const AR_TO_EN: Record<string, string> = {
  ض: 'q', ص: 'w', ث: 'e', ق: 'r', ف: 't', غ: 'y', ع: 'u', ه: 'i', خ: 'o', ح: 'p',
  ج: '[', د: ']', ش: 'a', س: 's', ي: 'd', ب: 'f', ل: 'g', ا: 'h', ت: 'j', ن: 'k',
  م: 'l', ك: ';', ط: "'", ئ: ']', ء: '\\', ؤ: "'", ر: 'v', ى: 'n', ة: 'm',
  و: ',', ز: '.', ظ: '/', ذ: '`', '،': ',', '؟': '?', '؛': ';',
}

const EN_TO_AR: Record<string, string> = {
  q: 'ض', w: 'ص', e: 'ث', r: 'ق', t: 'ف', y: 'غ', u: 'ع', i: 'ه', o: 'خ', p: 'ح',
  '[': 'ج', ']': 'د', a: 'ش', s: 'س', d: 'ي', f: 'ب', g: 'ل', h: 'ا', j: 'ت',
  k: 'ن', l: 'م', ';': 'ك', "'": 'ط', '\\': 'ء', v: 'ر', n: 'ى', m: 'ة',
  ',': 'و', '.': 'ز', '/': 'ظ', '`': 'ذ',
}
// Shifted keys that produce Arabic letters on the 101 layout.
const EN_SHIFT_AR: Record<string, string> = { H: 'أ', Y: 'إ', N: 'آ', G: 'لأ', T: 'لإ', A: 'ش', S: 'س' }

for (let i = 0; i <= 9; i++) {
  EN_TO_AR[String(i)] = String.fromCharCode(0x0660 + i)
  AR_TO_EN[String.fromCharCode(0x0660 + i)] = String(i)
}
EN_TO_AR[' '] = ' '
AR_TO_EN[' '] = ' '

export type FlipDirection = 'toEnglish' | 'toArabic'

export function detectFlipDirection(text: string): FlipDirection {
  return countArabic(text) >= countLatin(text) ? 'toEnglish' : 'toArabic'
}

/** Flip text typed with the wrong keyboard layout. */
export function flipKeyboard(text: string, dir?: FlipDirection): string {
  const direction = dir ?? detectFlipDirection(text)
  let out = ''
  for (const ch of text) {
    if (direction === 'toEnglish') {
      out += AR_TO_EN[ch] ?? ch
    } else {
      out += EN_SHIFT_AR[ch] ?? EN_TO_AR[ch.toLowerCase()] ?? ch
    }
  }
  return out
}

const COMMON_EN = [
  'the', 'and', 'you', 'what', 'hello', 'this', 'that', 'with', 'from', 'have',
  'not', 'are', 'was', 'for', 'your', 'please', 'thanks', 'how', 'why', 'can',
  'will', 'would', 'should', 'about', 'there', 'they', 'when', 'make', 'good',
  'test', 'message', 'email', 'send', 'meeting', 'tomorrow', 'today', 'need',
  'ok', 'okay', 'yes', 'no', 'hi', 'hey', 'sorry', 'work', 'file', 'word',
]

export interface LayoutHint {
  wrong: boolean
  suggestion: string
  direction: FlipDirection
}

/** Smart hint: the text looks like it was typed on the wrong layout. */
export function looksWrongLayout(text: string): LayoutHint {
  const direction = detectFlipDirection(text)
  const suggestion = flipKeyboard(text, direction)
  if (direction === 'toEnglish') {
    const words = suggestion.toLowerCase().match(/[a-z]{2,}/g) ?? []
    const hits = words.filter((w) => COMMON_EN.includes(w)).length
    return { wrong: hits >= 1 && words.length > 0, suggestion, direction }
  }
  const words = suggestion.split(/\s+/).filter((w) => w.length > 1)
  const arabicWords = words.filter((w) => /^[\u0621-\u064a]+$/.test(w)).length
  return { wrong: arabicWords >= 1 && words.length > 0, suggestion, direction }
}
