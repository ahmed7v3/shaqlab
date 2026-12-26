/** Core Arabic text helpers shared by the offline tools. */

export const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08E1\u08E3-\u08FF]/g;
export const TATWEEL = /\u0640/g;

export function isArabicChar(ch: string): boolean {
  const c = ch.codePointAt(0) ?? 0;
  return (
    (c >= 0x0600 && c <= 0x06ff) ||
    (c >= 0x0750 && c <= 0x077f) ||
    (c >= 0xfb50 && c <= 0xfdff) ||
    (c >= 0xfe70 && c <= 0xfeff)
  );
}
export function isLatinChar(ch: string): boolean {
  return /[A-Za-z]/.test(ch);
}
export function countArabic(text: string): number {
  let n = 0;
  for (const ch of text) if (isArabicChar(ch)) n++;
  return n;
}
export function countLatin(text: string): number {
  let n = 0;
  for (const ch of text) if (isLatinChar(ch)) n++;
  return n;
}
export function hasDiacritics(text: string): boolean {
  return /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/.test(text);
}

/** Remove all harakat / tanween / shadda / sukun. */
export function stripDiacritics(text: string): string {
  return text.replace(DIACRITICS, '');
}

export function stripTatweel(text: string): string {
  return text.replace(TATWEEL, '');
}

/**
 * Repair text pasted from programs that do not support Arabic:
 * Unicode presentation forms (FE70..FEFF) and ligatures are folded back to
 * their base letters by NFKC.
 */
export function foldPresentationForms(text: string): string {
  return text.normalize('NFKC');
}

export function toWesternDigits(text: string): string {
  return text
    .replace(/[\u0660-\u0669]/g, (d) => String(d.codePointAt(0)! - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.codePointAt(0)! - 0x06f0));
}

export function toArabicIndicDigits(text: string): string {
  return text.replace(/[0-9]/g, (d) => String.fromCharCode(0x0660 + Number(d)));
}

export function toPersianDigits(text: string): string {
  return text.replace(/[0-9]/g, (d) => String.fromCharCode(0x06f0 + Number(d)));
}

/** Ratio of Arabic letters among all letters; used to score candidate repairs. */
export function arabicRatio(text: string): number {
  let ar = 0;
  let lat = 0;
  for (const ch of text) {
    if (isArabicChar(ch)) ar++;
    else if (isLatinChar(ch)) lat++;
  }
  const total = ar + lat;
  return total === 0 ? 0 : ar / total;
}

export function countWords(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

export function reverseChars(text: string): string {
  return Array.from(text).reverse().join('');
}

/** Reverse the order of words, keeping each word readable. */
export function reverseWords(text: string): string {
  return text.split(/(\s+)/).reverse().join('');
}
