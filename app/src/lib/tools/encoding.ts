import { decodeCp1256 } from './cp1256'
import { toBytes } from './cp1252'
import { arabicRatio, foldPresentationForms, stripTatweel } from './arabic'

export interface RepairResult {
  text: string
  changed: boolean
  method: string
  note?: string
}

function utf8DecodeStrict(bytes: number[]): string | null {
  try {
    const arr = new Uint8Array(bytes)
    const dec = new TextDecoder('utf-8', { fatal: true })
    return dec.decode(arr)
  } catch {
    return null
  }
}

function score(text: string): number {
  if (!text) return -1
  let bad = 0
  for (const ch of text) {
    const c = ch.codePointAt(0) ?? 0
    if (c === 0xfffd || (c < 0x20 && c !== 0x0a && c !== 0x09)) bad += 3
    if (c === 0xc3 || c === 0xc2 || c === 0xd8 || c === 0xd9) bad += 1
  }
  return arabicRatio(text) * 3 - bad / Math.max(1, text.length)
}

/**
 * Repair Arabic text whose bytes were decoded with the wrong code page.
 * Handles the cases that actually happen:
 *  - UTF-8 bytes shown as Windows-1252/Latin-1  -> "Ø£ØÙ…Ø¯"
 *  - Windows-1256 bytes shown as Latin-1        -> "ÇáÓáÇã"
 */
export function repairMojibake(text: string): RepairResult {
  const candidates: { text: string; method: string }[] = []

  const latin = toBytes(text)
  const asUtf8 = utf8DecodeStrict(latin)
  if (asUtf8) candidates.push({ text: asUtf8, method: 'utf8-from-latin1' })

  candidates.push({ text: decodeCp1256(latin), method: 'cp1256-from-latin1' })

  let best = { text, method: 'none', score: score(text) }
  for (const cand of candidates) {
    const s = score(cand.text)
    if (s > best.score + 0.05) best = { text: cand.text, method: cand.method, score: s }
  }

  if (best.method === 'none') {
    return { text, changed: false, method: 'none', note: 'الترميز سليم — مفيش حاجة اتصححت' }
  }
  return { text: best.text, changed: true, method: best.method }
}

/** Fix text from programs that render Arabic as disconnected or mirrored glyphs. */
export function repairBrokenLetters(text: string): RepairResult {
  const folded = stripTatweel(foldPresentationForms(text))
  return {
    text: folded,
    changed: folded !== text,
    method: 'nfkc',
    note: folded === text ? 'الحروف سليمة' : 'اتصلحت الحروف المقطعة',
  }
}

/** Heuristic: does this text look reversed (a program pasted it the wrong way round)? */
export function looksReversed(text: string): boolean {
  const words = text.trim().split(/\s+/)
  if (words.length < 2) return false
  const commonStarts = ['ال', 'وال', 'بال', 'في', 'من', 'أن', 'إن', 'ما', 'لا', 'هذا', 'على']
  const startsOk = words.filter((w) => commonStarts.some((s) => w.startsWith(s))).length
  const reversedStartsOk = words.filter((w) => commonStarts.some((s) => Array.from(w).reverse().join('').startsWith(s))).length
  return reversedStartsOk > startsOk
}
