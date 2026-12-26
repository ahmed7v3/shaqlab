import { flipKeyboard, looksWrongLayout } from '../src/lib/tools/keyboard'
import { tafqit } from '../src/lib/tools/tafqit'
import { gregorianToHijri, hijriToGregorian, formatGregorianAr } from '../src/lib/tools/dates'
import { repairMojibake, repairBrokenLetters } from '../src/lib/tools/encoding'
import { encodeCp1256 } from '../src/lib/tools/cp1256'
import { fixPunctuation, fixSpelling, extractEntities, sortLines, dedupeLines, fixCapsLock, stats, addKashida, cleanLines } from '../src/lib/tools/texttools'
import { toWesternDigits, toArabicIndicDigits, stripDiacritics, reverseChars } from '../src/lib/tools/arabic'
import { francoToArabic } from '../src/lib/tools/franco'
import { TOOLS, searchTools } from '../src/lib/tools/registry'

let pass = 0
let fail = 0
function eq(name: string, actual: unknown, expected: unknown) {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a === e) { pass++; console.log(`  ok   ${name} = ${a}`) }
  else { fail++; console.log(`  FAIL ${name}\n       got: ${a}\n       exp: ${e}`) }
}

console.log('\n— keyboard flip —')
eq('ar->en hello', flipKeyboard('اثممخ'), 'hello')
eq('en->ar salam', flipKeyboard('hgsghl'), 'السلام')
eq('en->ar sentence', flipKeyboard('lkd,f'), 'منيوب')
eq('hint detects', looksWrongLayout('اثممخ').wrong, true)

console.log('\n— tafqit —')
eq('1500', tafqit(1500), 'ألف وخمسمائة')
eq('0', tafqit(0), 'صفر')
eq('11', tafqit(11), 'أحد عشر')
eq('123', tafqit(123), 'مائة وثلاثة وعشرون')
eq('2000', tafqit(2000), 'ألفان')
eq('3000', tafqit(3000), 'ثلاثة آلاف')
eq('11000', tafqit(11000), 'أحد عشر ألفًا')
eq('1000000', tafqit(1000000), 'مليون')
eq('1234567', tafqit(1234567), 'مليون ومئتان وأربعة وثلاثون ألفًا وخمسمائة وسبعة وستون')
eq('EGP 1500', tafqit(1500, { currency: 'EGP' }), 'ألف وخمسمائة جنيه')
eq('EGP 1234.5', tafqit(1234.5, { currency: 'EGP' }), 'ألف ومئتان وأربعة وثلاثون جنيهًا وخمسون قرشًا')
eq('EGP 1', tafqit(1, { currency: 'EGP' }), 'جنيه واحد')
eq('EGP 2', tafqit(2, { currency: 'EGP' }), 'جنيهان')

console.log('\n— hijri —')
const h1 = gregorianToHijri(new Date(Date.UTC(2026, 11, 26)))
console.log('  2026-12-26 ->', h1.formatted, JSON.stringify(h1))
const back = hijriToGregorian(h1.year, h1.month, h1.day)
eq('hijri roundtrip', formatGregorianAr(back), '26 ديسمبر 2026')
const h2 = gregorianToHijri(new Date(Date.UTC(2026, 1, 18)))
console.log('  2026-02-18 ->', h2.formatted)

console.log('\n— encoding —')
eq('mojibake utf8-as-latin1', repairMojibake(Buffer.from('أحمد','utf8').toString('latin1')).text, 'أحمد')
eq('mojibake cp1256-as-latin1', repairMojibake(String.fromCharCode(...encodeCp1256('السلام عليكم'))).text, 'السلام عليكم')
eq('clean text untouched', repairMojibake('أحمد').changed, false)
const broken = 'ﻣﺤﻤﺪ' // presentation forms
eq('broken letters', repairBrokenLetters(broken).text, 'محمد')

console.log('\n— digits —')
eq('to western', toWesternDigits('١٢٣٤٥'), '12345')
eq('to arabic', toArabicIndicDigits('123'), '١٢٣')

console.log('\n— spelling & punctuation —')
eq('inshaa allah', fixSpelling('ان شاء الله').text, 'إن شاء الله')
eq('bism allah hamza', fixSpelling('باذن الله').text, 'بإذن الله')
eq('madrasa', fixSpelling('انا في المدرسه').text, 'انا في المدرسة')
const p = fixPunctuation('السلام عليكم , كيف حالك ؟')
console.log('  punctuation:', JSON.stringify(p.text), p.changes.length, 'changes')
eq('strip diacritics', stripDiacritics('مُحَمَّدٌ'), 'محمد')
eq('reverse', reverseChars('abc'), 'cba')

console.log('\n— extraction —')
const e = extractEntities('كلمني على 01014677026 أو 01234567890، ايميلي ahmed7v3@gmail.com وموقعي https://aboeldahab.com/x')
eq('phones', e.phones.length, 2)
eq('email', e.emails[0], 'ahmed7v3@gmail.com')
eq('link', e.links[0], 'https://aboeldahab.com/x')

console.log('\n— lines —')
eq('sort', sortLines('ب\nأ\nج'), 'أ\nب\nج')
eq('dedupe', dedupeLines('أ\nب\nأ').removed, 1)
eq('clean', cleanLines('  أ  \n\n\n\nب '), 'أ\n\nب')
eq('caps', fixCapsLock('hELLO wORLD').text, 'Hello World')
eq('stats', stats('كلمة كلمة كلمة').words, 3)
eq('kashida', addKashida('سلام', 2).includes('\u0640\u0640'), true)

console.log('\n— franco —')
console.log('  7abiby ->', francoToArabic('7abiby'))
console.log('  3araby ->', francoToArabic('3araby'))

console.log('\n— registry —')
eq('tool count', TOOLS.length >= 50, true)
eq('offline tools have run', TOOLS.filter((t) => t.mode === 'offline' && !t.run).length, 0)
eq('search قلب', searchTools('قلب').length > 0, true)
eq('search tafqit', searchTools('tafqit')[0].id, 'arabic.tafqit')
for (const t of TOOLS) {
  if (!t.run) continue
  try {
    const r = t.run('ان شاء الله 1500 ريال ١٢٣', { currency: 'EGP' })
    if (typeof r.output !== 'string') { fail++; console.log(`  FAIL ${t.id} returned non-string output`) }
    else pass++
  } catch (err) {
    fail++
    console.log(`  FAIL ${t.id} threw: ${(err as Error).message}`)
  }
}

console.log(`\n==== ${pass} passed, ${fail} failed ====`)
if (fail > 0) process.exit(1)
