import { flipKeyboard, looksWrongLayout, detectFlipDirection } from './keyboard'
import { tafqit, CURRENCY_LABELS, type CurrencyCode } from './tafqit'
import { gregorianToHijri, hijriToGregorian, parseDateInput, formatGregorianAr } from './dates'
import { repairMojibake, repairBrokenLetters } from './encoding'
import { francoToArabic } from './franco'
import {
  fixPunctuation, fixSpelling, formatNumbers, extractEntities, sortLines, dedupeLines,
  cleanLines, addKashida, removeKashida, fixCapsLock, stats, lastWord, lastSentence,
  stripFormatting, type Change,
} from './texttools'
import { stripDiacritics, reverseChars, reverseWords, toWesternDigits, toArabicIndicDigits, toPersianDigits } from './arabic'

export type Mode = 'offline' | 'cloud' | 'hybrid'

export type CategoryId = 'flip' | 'proof' | 'write' | 'voice' | 'screen' | 'vault' | 'arabic' | 'files'

export interface Category {
  id: CategoryId
  name: string
  desc: string
}

export const CATEGORIES: Category[] = [
  { id: 'flip', name: 'شقلبة ولغة الكيبورد', desc: 'قلب النص وتصليح لغة الكتابة' },
  { id: 'proof', name: 'تدقيق وتشكيل', desc: 'إملاء وهمزات وتشكيل وترقيم' },
  { id: 'write', name: 'الكاتب الذكي', desc: 'تحسين وإعادة صياغة وترجمة وردود' },
  { id: 'voice', name: 'الصوت', desc: 'قراءة وإملاء وتفريغ' },
  { id: 'screen', name: 'الشاشة والصور', desc: 'سكرين شوت وOCR وأدوات الصورة' },
  { id: 'vault', name: 'الخزنة والحافظة', desc: 'تاريخ الحافظة وفولدرات وردود سريعة' },
  { id: 'arabic', name: 'أدوات عربية خاصة', desc: 'تفقيط وأرقام وهجري وترميز' },
  { id: 'files', name: 'الملفات', desc: 'أدوات PDF والصور وإعادة التسمية' },
]

export interface ToolOptions {
  currency?: CurrencyCode
  hijriDirection?: 'toHijri' | 'toGregorian'
  digitsTarget?: 'western' | 'arabic' | 'persian'
  sortMode?: 'alpha' | 'alpha-desc' | 'length'
}

export interface ToolResult {
  output: string
  note?: string
  changes?: Change[]
  stats?: ReturnType<typeof stats>
  panel?: 'text' | 'stats' | 'extract' | 'date'
  extra?: Record<string, unknown>
}

export interface ToolDef {
  id: string
  name: string
  desc: string
  category: CategoryId
  mode: Mode
  icon: string
  keys: string[]
  needsSelection?: boolean
  run?: (input: string, opts?: ToolOptions) => ToolResult
}

const offline = (
  id: string, name: string, desc: string, category: CategoryId, icon: string, keys: string[],
  run: (input: string, opts?: ToolOptions) => ToolResult, needsSelection = true,
): ToolDef => ({ id, name, desc, category, mode: 'offline', icon, keys, run, needsSelection })

const cloud = (id: string, name: string, desc: string, category: CategoryId, icon: string, keys: string[]): ToolDef =>
  ({ id, name, desc, category, mode: 'cloud', icon, keys, needsSelection: true })

const hybrid = (id: string, name: string, desc: string, category: CategoryId, icon: string, keys: string[]): ToolDef =>
  ({ id, name, desc, category, mode: 'hybrid', icon, keys, needsSelection: true })

export const TOOLS: ToolDef[] = [
  /* ---------- شقلبة ---------- */
  offline('flip.keyboard', 'قلب النص عربي ↔ إنجليزي', 'بيقلب الحروف على خريطة الكيبورد العربية والإنجليزية', 'flip', 'Swap', ['قلب', 'لغة', 'keyboard', 'flip', 'arabic english'], (t) => {
    const dir = detectFlipDirection(t)
    return { output: flipKeyboard(t, dir), note: dir === 'toEnglish' ? 'اتقلب للإنجليزي' : 'اتقلب للعربي' }
  }),
  offline('flip.lastWord', 'قلب آخر كلمة', 'يقلب آخر كلمة كتبتها من غير ما تحدد حاجة', 'flip', 'TextAa', ['اخر كلمة', 'last word'], (t) => {
    const { head, last } = lastWord(t)
    if (!last) return { output: t, note: 'مفيش كلمة في الآخر' }
    return { output: head + flipKeyboard(last) }
  }),
  offline('flip.lastSentence', 'قلب آخر جملة', 'يقلب الجملة الأخيرة بس', 'flip', 'TextT', ['اخر جملة', 'last sentence'], (t) => {
    const { head, last } = lastSentence(t)
    return { output: head + flipKeyboard(last) }
  }),
  offline('flip.hint', 'تنبيه اللغة الغلط', 'يكتشف إنك بتكتب بلغة غلط ويقترح القلب', 'flip', 'Lightbulb', ['تنبيه', 'لغة غلط', 'hint'], (t) => {
    const hint = looksWrongLayout(t)
    return { output: hint.suggestion, note: hint.wrong ? 'شكلك كاتب بلغة غلط — ده المقترح' : 'الشكل سليم' }
  }, false),
  offline('flip.reverse', 'عكس اتجاه النص', 'يعكس ترتيب الحروف أو الكلمات', 'flip', 'ArrowsClockwise', ['عكس', 'مقلوب', 'reverse'], (t) => ({ output: reverseChars(t), note: 'اتعكس اتجاه الحروف' })),
  offline('flip.reverseWords', 'عكس ترتيب الكلمات', 'يعكس ترتيب الكلمات والكلمة نفسها سليمة', 'flip', 'ArrowsLeftRight', ['عكس كلمات'], (t) => ({ output: reverseWords(t) })),
  offline('flip.caps', 'تصليح Caps Lock المعكوس', 'يصلّح الكلام اللي اتكتب بحروف كبيرة غلط', 'flip', 'TextAa', ['caps', 'حروف كبيرة'], (t) => {
    const r = fixCapsLock(t)
    return { output: r.text, note: r.changed ? 'اتصلح' : 'مفيش حاجة محتاجة تصليح' }
  }),
  hybrid('flip.franco', 'تحويل الفرانكو لعربي', 'يحوّل الكتابة الفرانكو (7abiby) لحروف عربية', 'flip', 'Translate', ['فرانكو', 'franco', 'arabizi'], ),
  offline('flip.franco-offline', 'فرانكو → عربي (على الجهاز)', 'تحويل فرانكو تقريبي من غير نت', 'flip', 'Translate', ['فرانكو', 'franco'], (t) => ({ output: francoToArabic(t), note: 'تحويل تقريبي' })),

  /* ---------- تدقيق ---------- */
  offline('proof.spell', 'تدقيق إملائي أساسي', 'يصلّح الهمزات والتاء المربوطة والألف المقصورة في الحالات الواضحة', 'proof', 'SpellCheck', ['املاء', 'spell', 'همزة'], (t) => {
    const r = fixSpelling(t)
    return { output: r.text, changes: r.changes, note: r.changes.length ? `${r.changes.length} تصحيح` : 'مفيش أخطاء واضحة' }
  }),
  offline('proof.hamza', 'تصليح الهمزات', 'إن شاء الله، بإذن الله، إلا إذا…', 'proof', 'TextAa', ['همزة'], (t) => {
    const r = fixSpelling(t)
    return { output: r.text, changes: r.changes }
  }),
  offline('proof.tashkeel.strip', 'إزالة التشكيل', 'يشيل كل الحركات والشدة والسكون', 'proof', 'TextT', ['تشكيل', 'حركات'], (t) => ({ output: stripDiacritics(t) })),
  cloud('proof.tashkeel.full', 'تشكيل كامل', 'يشكّل النص كله بمساعدة النموذج اللغوي', 'proof', 'TextAa', ['تشكيل'], ),
  cloud('proof.tashkeel.last', 'تشكيل أواخر الكلمات', 'يشكّل أواخر الكلمات بس', 'proof', 'TextT', ['اواخر']),
  cloud('proof.grammar', 'تدقيق نحوي مع شرح', 'يشرح كل غلطة وليه غلط', 'proof', 'BookOpen', ['نحو', 'grammar']),
  cloud('proof.iraab', 'إعراب الجملة', 'إعراب تفصيلي للكلمات', 'proof', 'TreeStructure', ['اعراب']),
  cloud('proof.style', 'مراجعة الأسلوب والتكرار', 'يكشف التكرار والركاكة ويقترح بدائل', 'proof', 'Quotes', ['اسلوب', 'style']),
  offline('proof.punct', 'ضبط الترقيم والمسافات', 'علامات عربية ومسافات صح', 'proof', 'Broom', ['ترقيم', 'مسافات'], (t) => {
    const r = fixPunctuation(t)
    return { output: r.text, changes: r.changes, note: r.changes.length ? `${r.changes.length} تعديل` : 'سليم' }
  }),
  offline('proof.clean', 'تنظيف النص', 'يشيل المسافات الزيادة والأسطر الفاضية', 'proof', 'Broom', ['تنظيف'], (t) => ({ output: cleanLines(t) })),

  /* ---------- الكاتب الذكي ---------- */
  cloud('write.improve', 'تحسين النص', 'نفس المعنى بأسلوب أوضح وأقوى', 'write', 'MagicWand', ['تحسين', 'improve']),
  cloud('write.expand', 'توسيع النص', 'يزوّد تفاصيل وأمثلة', 'write', 'ArrowsOutSimple', ['توسيع']),
  cloud('write.shorten', 'اختصار النص', 'نفس المعنى بكلمات أقل', 'write', 'ArrowsInSimple', ['اختصار']),
  cloud('write.rewrite', 'إعادة صياغة', 'صياغة جديدة من غير تغيير المعنى', 'write', 'ArrowsClockwise', ['صياغة', 'rewrite']),
  cloud('write.tone', 'تغيير النبرة', 'رسمي، ودود، تسويقي، حازم', 'write', 'Sliders', ['نبرة', 'tone']),
  cloud('write.dialect', 'فصحى ↔ مصري ↔ خليجي', 'يحوّل بين اللهجات', 'write', 'Translate', ['لهجة', 'مصري']),
  cloud('write.translate', 'ترجمة', 'عربي ↔ إنجليزي وأكتر من 30 لغة', 'write', 'Translate', ['ترجمة', 'translate']),
  cloud('write.reply', 'رد على الرسالة دي', 'يكتب رد مناسب على رسالة محددة', 'write', 'ChatCircleText', ['رد', 'reply']),
  cloud('write.compose', 'اكتبلي…', 'من طلب قصير لرسالة كاملة', 'write', 'PencilSimple', ['اكتب', 'compose'], ),
  cloud('write.email', 'إيميل رسمي', 'إيميل عمل مرتّب', 'write', 'EnvelopeSimple', ['ايميل', 'email']),
  cloud('write.letter', 'خطاب', 'خطاب رسمي', 'write', 'FileText', ['خطاب']),
  cloud('write.complaint', 'شكوى', 'شكوى مؤدبة وحاسمة', 'write', 'WarningCircle', ['شكوى']),
  cloud('write.cv', 'سيرة ذاتية', 'سيرة منظمة بنقاط', 'write', 'IdentificationCard', ['سيرة', 'cv']),
  cloud('write.social', 'بوست وعناوين وهاشتاجات', 'محتوى سوشيال جاهز', 'write', 'Megaphone', ['بوست', 'social']),
  cloud('write.summary', 'تلخيص', 'الخلاصة في أسطر', 'write', 'NotePencil', ['تلخيص', 'summary']),
  cloud('write.bullets', 'تحويل لنقاط', 'يفكك النص لنقاط مرتبة', 'write', 'ListBullets', ['نقاط']),
  cloud('write.table', 'جدول من نص', 'يحوّل النص لجدول', 'write', 'Table', ['جدول', 'table']),
  cloud('write.explain', 'شرح بسيط', 'يشرح الكلام ده ببساطة', 'write', 'GraduationCap', ['شرح', 'explain']),
  cloud('write.custom', 'أوامر مخصصة', 'أمر تكتبه إنت ويتحفظ كأداة', 'write', 'Star', ['مخصص', 'custom']),

  /* ---------- الصوت ---------- */
  hybrid('voice.read', 'اقرأ النص', 'يقرأ النص المحدد بصوت ويعلّم الكلمة الحالية', 'voice', 'SpeakerHigh', ['قراءة', 'tts']),
  hybrid('voice.save', 'حفظ القراءة MP3', 'يحفظ الصوت كملف MP3', 'voice', 'FileAudio', ['mp3']),
  hybrid('voice.dictate', 'إملاء صوتي', 'تتكلم في أي خانة كتابة', 'voice', 'Microphone', ['املاء', 'dictate']),
  hybrid('voice.transcribe', 'تفريغ ملف صوت أو فيديو', 'ملف صوت → نص', 'voice', 'Waveform', ['تفريغ', 'transcribe']),
  cloud('voice.srt', 'ترجمة وعمل SRT', 'ترجمة الملف وعمل ملف ترجمة', 'voice', 'Subtitles', ['srt', 'ترجمة']),
  cloud('voice.voices', 'أصوات ولهجات مختلفة', 'قراءة بأصوات مصرية وخليجية', 'voice', 'UserSound', ['صوت', 'لهجة']),

  /* ---------- الشاشة ---------- */
  offline('screen.region', 'سكرين شوت منطقة', 'تحدد منطقة وتاخد لقطة', 'screen', 'Selection', ['سكرين', 'screenshot'], () => ({ output: '', note: 'افتح محرر السكرين شوت' }), false),
  offline('screen.window', 'سكرين شوت نافذة', 'لقطة لنافذة كاملة', 'screen', 'AppWindow', ['نافذة'], () => ({ output: '', note: 'افتح محرر السكرين شوت' }), false),
  offline('screen.long', 'سكرين شوت صفحة طويلة', 'يلف ويصوّر الصفحة كلها', 'screen', 'Scroll', ['طويلة'], () => ({ output: '', note: 'افتح محرر السكرين شوت' }), false),
  offline('screen.annotate', 'أسهم وكتابة وترقيم خطوات', 'ترسم وتكتب على اللقطة', 'screen', 'PencilSimpleLine', ['رسم', 'تعليقات'], () => ({ output: '', note: 'افتح محرر السكرين شوت' }), false),
  offline('screen.blur', 'تغبيش بيانات حساسة', 'يخفي الأرقام والبيانات', 'screen', 'EyeSlash', ['تغبيش', 'blur'], () => ({ output: '', note: 'افتح محرر السكرين شوت' }), false),
  hybrid('screen.ocr', 'نسخ النص من صورة', 'OCR عربي على الجهاز أو السحابة', 'screen', 'Scan', ['ocr', 'صورة']),
  offline('screen.pin', 'تثبيت صورة فوق الشاشة', 'تثبت اللقطة فوق كل البرامج', 'screen', 'PushPin', ['تثبيت'], () => ({ output: '', note: 'اتثبتت في محرر السكرين شوت' }), false),
  offline('screen.record', 'تسجيل الشاشة فيديو وGIF', 'تسجيل فيديو أو GIF', 'screen', 'Record', ['تسجيل', 'gif'], () => ({ output: '', note: 'التسجيل شغال' }), false),
  offline('screen.picker', 'قطّارة ألوان ومسطرة', 'يسحب لون من أي حاجة على الشاشة', 'screen', 'Pipette', ['لون', 'color'], () => ({ output: '', note: 'اختار لون من الشاشة' }), false),
  offline('screen.qr', 'قراءة وعمل QR', 'يقرأ QR ويصنع واحد', 'screen', 'QrCode', ['qr'], () => ({ output: '', note: 'جرب من الشريط العائم' }), false),

  /* ---------- الخزنة ---------- */
  offline('vault.history', 'تاريخ الحافظة', 'كل اللي نسخته، تختار وترجع', 'vault', 'ClipboardText', ['حافظة', 'clipboard'], () => ({ output: '', note: 'افتح الخزنة' }), false),
  offline('vault.plain', 'لصق من غير تنسيق', 'يلزق نص نضيف من غير خطوط وألوان', 'vault', 'ClipboardText', ['لصق', 'paste'], (t) => ({ output: stripFormatting(t) })),
  offline('vault.folders', 'فولدرات وتاجات ومفضلة', 'تنظيم اللي بتنسخه', 'vault', 'Folders', ['فولدر', 'tags'], () => ({ output: '', note: 'افتح الخزنة' }), false),
  hybrid('vault.search', 'بحث داخل الصور والنصوص', 'يبحث في تاريخ الحافظة والصور', 'vault', 'MagnifyingGlass', ['بحث'], ),
  offline('vault.snippets', 'اختصارات ردود', 'اكتب /حساب ويتحول لرد كامل', 'vault', 'Command', ['ردود سريعة'], () => ({ output: '', note: 'اتظبطت في الإعدادات' }), false),
  offline('vault.merge', 'تجميع أكتر من نسخة', 'تلزقهم مرة واحدة بالترتيب', 'vault', 'Stack', ['تجميع'], () => ({ output: '', note: 'من الخزنة' }), false),

  /* ---------- عربي ---------- */
  offline('arabic.tafqit', 'تفقيط المبالغ', '1500 ← ألف وخمسمائة، ومعاها العملة', 'arabic', 'CurrencyCircleDollar', ['تفقيط', 'مبلغ', 'tafqit'], (t, opts) => {
    const first = t.trim().split(/\s+/)[0] ?? ''
    const value = Number(toWesternDigits(first).replace(/[,\s]/g, ''))
    if (!Number.isFinite(value)) return { output: t, note: 'اكتب رقم صحيح' }
    return { output: tafqit(value, { currency: opts?.currency ?? 'none' }), note: CURRENCY_LABELS[opts?.currency ?? 'none'] }
  }),
  offline('arabic.digits', 'أرقام ١٢٣ ↔ 123', 'يحوّل بين الأرقام العربية والغربية والفارسية', 'arabic', 'NumberCircleOne', ['ارقام', 'digits'], (t, opts) => {
    const target = opts?.digitsTarget ?? 'western'
    if (target === 'arabic') return { output: toArabicIndicDigits(toWesternDigits(t)) }
    if (target === 'persian') return { output: toPersianDigits(toWesternDigits(t)) }
    return { output: toWesternDigits(t) }
  }),
  offline('arabic.hijri', 'هجري ↔ ميلادي', 'تاريخ دقيق بأم القرى', 'arabic', 'CalendarBlank', ['هجري', 'hijri'], (t, opts) => {
    const dir = opts?.hijriDirection ?? 'toHijri'
    if (dir === 'toHijri') {
      const d = parseDateInput(t) ?? new Date()
      const h = gregorianToHijri(d)
      return { output: h.formatted, note: `${formatGregorianAr(d)} = ${h.formatted}`, panel: 'date' }
    }
    const m = toWesternDigits(t).match(/(\d{1,4})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{1,4})/)
    if (!m) return { output: t, note: 'اكتب التاريخ كـ 1447/07/06' }
    const [, a, b, c] = m
    const y = a.length <= 2 ? +c : +a
    const g = hijriToGregorian(y, +b, +c === y ? +a : +c)
    return { output: formatGregorianAr(g), note: `${a}/${b}/${c} هـ = ${formatGregorianAr(g)} م`, panel: 'date' }
  }),
  offline('arabic.encoding', 'تصليح ترميز الملفات المكسور', 'يصلّح العربي اللي بيظهر رموز غريبة', 'arabic', 'FileCode', ['ترميز', 'encoding', 'mojibake'], (t) => {
    const r = repairMojibake(t)
    return { output: r.text, note: r.note ?? (r.changed ? 'اتصلح الترميز' : 'سليم') }
  }),
  offline('arabic.broken', 'تصليح الحروف المقطعة والمعكوسة', 'للبرامج اللي مش بتدعم العربي', 'arabic', 'TextAa', ['حروف مقطعة'], (t) => {
    const r = repairBrokenLetters(t)
    return { output: r.text, note: r.note }
  }),
  offline('arabic.kashida', 'مد بالكشيدة', 'يمد الحروف لتنسيق العناوين', 'arabic', 'TextAlignRight', ['كشيدة'], (t) => ({ output: addKashida(t, 3) })),
  offline('arabic.kashida-remove', 'إزالة الكشيدة', 'يشيل المد', 'arabic', 'TextAlignRight', ['كشيدة'], (t) => ({ output: removeKashida(t) })),
  offline('arabic.count', 'عدّاد كلمات ووقت قراءة', 'كلمات وحروف ودقايق قراءة', 'arabic', 'TextAlignLeft', ['عد', 'count'], (t) => {
    const s = stats(t)
    return { output: `${s.words} كلمة · ${s.chars} حرف · ${s.readTime} قراءة`, stats: s, panel: 'stats' }
  }, false),
  offline('arabic.extract', 'استخراج الموبايلات والإيميلات والروابط', 'يجيب كل حاجة من نص كبير', 'arabic', 'Detective', ['استخراج', 'extract'], (t) => {
    const e = extractEntities(t)
    const lines = [
      e.phones.length ? `موبايلات (${e.phones.length}):\n${e.phones.join('\n')}` : '',
      e.emails.length ? `إيميلات (${e.emails.length}):\n${e.emails.join('\n')}` : '',
      e.links.length ? `روابط (${e.links.length}):\n${e.links.join('\n')}` : '',
    ].filter(Boolean)
    return { output: lines.join('\n\n') || 'مفيش حاجة اتلقت', panel: 'extract', extra: { ...e } }
  }, false),
  offline('arabic.sort', 'ترتيب أبجدي', 'ترتيب أسطر عربي صح', 'arabic', 'SortAscending', ['ترتيب', 'sort'], (t, opts) => ({ output: sortLines(t, opts?.sortMode ?? 'alpha') })),
  offline('arabic.dedupe', 'حذف المكرر', 'يشيل الأسطر المكررة', 'arabic', 'CopySimple', ['مكرر', 'dedupe'], (t) => {
    const r = dedupeLines(t)
    return { output: r.text, note: `اتشال ${r.removed} سطر مكرر` }
  }),
  offline('arabic.numbers', 'تنسيق الأرقام', 'فواصل الآلاف وأرقام غربية', 'arabic', 'Hash', ['ارقام'], (t) => {
    const r = formatNumbers(t)
    return { output: r.text, changes: r.changes }
  }),

  /* ---------- الملفات ---------- */
  hybrid('files.pdfText', 'استخراج نص من PDF مصور', 'OCR على صفحات PDF', 'files', 'FilePdf', ['pdf', 'ocr'], ),
  offline('files.pdfTools', 'دمج وتقسيم وضغط PDF', 'أدوات PDF على الجهاز', 'files', 'FilePdf', ['pdf'], () => ({ output: '', note: 'من كليك يمين على الملف' }), false),
  offline('files.images', 'تحويل وضغط الصور', 'تحويل الصيغة وتصغير الحجم', 'files', 'Image', ['صور'], () => ({ output: '', note: 'من كليك يمين على الملف' }), false),
  offline('files.rename', 'إعادة تسمية بالجملة', 'تسمية ملفات كتير مرة واحدة', 'files', 'Textbox', ['تسمية'], () => ({ output: '', note: 'من كليك يمين على الفولدر' }), false),
]

export function toolById(id: string): ToolDef | undefined {
  return TOOLS.find((t) => t.id === id)
}

export function searchTools(query: string): ToolDef[] {
  const q = query.trim().toLowerCase()
  if (!q) return TOOLS
  const scored = TOOLS.map((t) => {
    let score = 0
    if (t.name.toLowerCase().includes(q)) score += 6
    if (t.desc.toLowerCase().includes(q)) score += 2
    if (t.keys.some((k) => k.toLowerCase().includes(q))) score += 4
    if (t.id.toLowerCase().includes(q)) score += 3
    return { t, score }
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
  return scored.map((x) => x.t)
}
