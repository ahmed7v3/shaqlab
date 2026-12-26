table = []
for i in range(0x80, 0x100):
    try:
        ch = bytes([i]).decode('cp1252')
    except Exception:
        ch = '\ufffd'
    table.append(ch)
s = ''.join(table)
esc = ''.join('\\u%04x' % ord(c) for c in s)
out = '''// Auto-generated from Python's cp1252 codec. CP1252_HIGH[i] is the character for byte 0x80 + i.
export const CP1252_HIGH =
  '%s'

const HIGH_MAP: Record<string, number> = {}
for (let i = 0; i < CP1252_HIGH.length; i++) HIGH_MAP[CP1252_HIGH[i]] = 0x80 + i

/** Map a mojibake string back to the bytes it was decoded from (cp1252/latin1). */
export function toBytes(text: string): number[] {
  const out: number[] = []
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0
    if (code < 0x80) out.push(code)
    else if (HIGH_MAP[ch] !== undefined) out.push(HIGH_MAP[ch])
    else if (code <= 0xff) out.push(code)
    else out.push(0x3f)
  }
  return out
}
''' % esc
open('src/lib/tools/cp1252.ts', 'w', encoding='utf-8').write(out)
print('ok')
