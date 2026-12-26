# generates src/lib/tools/cp1256.ts with an exact cp1256 <-> unicode table
high = ''.join(chr(i) for i in range(0x80, 0x100))  # placeholder
table = []
for i in range(0x80, 0x100):
    try:
        ch = bytes([i]).decode('cp1256')
    except Exception:
        ch = '\ufffd'
    table.append(ch)
s = ''.join(table)
esc = ''.join('\\u%04x' % ord(c) if ord(c) < 0x10000 else c for c in s)
out = '''// Auto-generated from Python's cp1256 codec (Windows-1256). Do not edit by hand.
// CP1256_HIGH[i] is the character for byte 0x80 + i.
export const CP1256_HIGH =
  '%s'

const HIGH_MAP: Record<string, number> = {}
for (let i = 0; i < CP1256_HIGH.length; i++) HIGH_MAP[CP1256_HIGH[i]] = 0x80 + i

/** Decode bytes (0..255) as Windows-1256. */
export function decodeCp1256(bytes: number[]): string {
  let out = ''
  for (const b of bytes) {
    if (b < 0x80) out += String.fromCharCode(b)
    else if (b < 0x100) out += CP1256_HIGH[b - 0x80] ?? '\\ufffd'
    else out += '\\ufffd'
  }
  return out
}

/** Encode a string to Windows-1256 bytes. Unknown characters become 0x3f ('?'). */
export function encodeCp1256(text: string): number[] {
  const bytes: number[] = []
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0
    if (code < 0x80) bytes.push(code)
    else if (HIGH_MAP[ch] !== undefined) bytes.push(HIGH_MAP[ch])
    else bytes.push(0x3f)
  }
  return bytes
}
''' % esc
open('src/lib/tools/cp1256.ts', 'w', encoding='utf-8').write(out)
print('wrote cp1256.ts', len(s))
