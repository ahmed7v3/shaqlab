import { useEffect, useState } from 'react'
import { Icon } from '../components/Icons'
import { toolById, type ToolOptions } from '../lib/tools/registry'
import { useActions, useAppState } from '../lib/store'
import { bridge } from '../lib/bridge'

const SAMPLES: Record<string, string> = {
  'flip.keyboard': 'hgsghl hgavh;l',
  'arabic.tafqit': '1500',
  'proof.punct': 'السلام عليكم , كيف حالك ؟ انا بخير .',
  'proof.spell': 'ان شاء الله هروح المدرسه بكره',
  'arabic.encoding': 'ÇáÓáÇã Úáíßã',
  'arabic.hijri': '2026-12-26',
  'arabic.extract': 'كلمني 01014677026 أو ابعت على ahmed7v3@gmail.com',
  'arabic.count': 'أي حاجة عايز تعملها في نص عربي، تعملها من مكانك من غير ما تفتح موقع ولا تنسخ وتلزق.',
}

export default function ToolRunner({ toolId, onBack }: { toolId: string; onBack: () => void }) {
  const tool = toolById(toolId)
  const [input, setInput] = useState(SAMPLES[toolId] ?? '')
  const [output, setOutput] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [opts, setOpts] = useState<ToolOptions>({ currency: 'EGP', digitsTarget: 'western', hijriDirection: 'toHijri', sortMode: 'alpha' })
  const [changes, setChanges] = useState<{ from: string; to: string; reason: string }[]>([])
  const state = useAppState()
  const { toggleFavorite, pushRecent } = useActions()

  if (!tool) return <div className="page">الأداة مش موجودة</div>
  const fav = state.favorites.includes(tool.id)

  // ?run=1 runs the sample once, which the render pipeline uses for screenshots
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('run') === '1') {
      const t = setTimeout(() => run(), 120)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const run = () => {
    setError('')
    setChanges([])
    if (!tool.run) {
      setError('الأداة دي محتاجة نت — هتشتغل لما السيرفر يترفع. أدوات الأوفلاين شغالة دلوقتي كلها.')
      return
    }
    try {
      const res = tool.run(input, opts)
      setOutput(res.output)
      setNote(res.note ?? '')
      setChanges(res.changes ?? [])
      pushRecent(tool.id)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <button className="btn btn-ghost btn-icon" onClick={onBack}><Icon name="CaretRight" size={16} /></button>
        <div className="tool-ico" style={{ width: 38, height: 38 }}><Icon name={tool.icon} size={18} /></div>
        <div>
          <div className="page-title" style={{ fontSize: 17 }}>{tool.name}</div>
          <div className="page-sub">{tool.desc}</div>
        </div>
        <div className="page-actions">
          <button className={`btn btn-sm ${fav ? 'btn-primary' : ''}`} onClick={() => toggleFavorite(tool.id)}>
            <Icon name="Star" size={14} weight={fav ? 'fill' : 'regular'} />
            {fav ? 'في المفضلة' : 'أضف للمفضلة'}
          </button>
          <span className="chip">{tool.mode === 'offline' ? 'من غير نت' : 'سحابة'}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="row"><span className="hint">النص الأصلي</span><span className="sp" /><span className="hint">{input.length} حرف</span></div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="الصق النص هنا أو حدده من أي برنامج…"
            style={{ minHeight: 190, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: 12, resize: 'vertical', outline: 'none', lineHeight: 1.9 }}
          />
          <div className="row">
            <button className="btn btn-ghost btn-sm" onClick={() => setInput(SAMPLES[tool.id] ?? input)}>
              <Icon name="TextAa" size={14} />مثال
            </button>
            <button className="btn btn-ghost btn-sm" onClick={async () => setInput((await bridge.readClipboard()) || input)}>
              <Icon name="ClipboardText" size={14} />من الحافظة
            </button>
            <span className="sp" />
            <button className="btn btn-primary" onClick={run}>
              <Icon name="Play" size={15} weight="fill" />
              تشغيل
            </button>
          </div>
          {tool.id === 'arabic.tafqit' && (
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {(['none', 'EGP', 'SAR', 'USD'] as const).map((c) => (
                <button key={c} className={`chip ${opts.currency === c ? 'on' : ''}`} onClick={() => setOpts({ ...opts, currency: c })}>
                  {c === 'none' ? 'أرقام' : c}
                </button>
              ))}
            </div>
          )}
          {tool.id === 'arabic.hijri' && (
            <div className="row" style={{ gap: 6 }}>
              <button className={`chip ${opts.hijriDirection === 'toHijri' ? 'on' : ''}`} onClick={() => setOpts({ ...opts, hijriDirection: 'toHijri' })}>ميلادي → هجري</button>
              <button className={`chip ${opts.hijriDirection === 'toGregorian' ? 'on' : ''}`} onClick={() => setOpts({ ...opts, hijriDirection: 'toGregorian' })}>هجري → ميلادي</button>
            </div>
          )}
          {tool.id === 'arabic.digits' && (
            <div className="row" style={{ gap: 6 }}>
              {(['western', 'arabic', 'persian'] as const).map((d) => (
                <button key={d} className={`chip ${opts.digitsTarget === d ? 'on' : ''}`} onClick={() => setOpts({ ...opts, digitsTarget: d })}>
                  {d === 'western' ? '123' : d === 'arabic' ? '١٢٣' : '۱۲۳'}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="row">
            <span className="hint">النتيجة</span>
            <span className="sp" />
            {note && <span className="chip on">{note}</span>}
          </div>
          <div
            style={{
              minHeight: 190, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10,
              padding: 12, lineHeight: 1.95, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
              color: error ? '#FCA5A5' : 'var(--text)',
            }}
          >
            {error || output || <span className="hint">النتيجة هتظهر هنا</span>}
          </div>
          <div className="row">
            <button className="btn btn-sm" disabled={!output} onClick={() => bridge.writeClipboard(output)}>
              <Icon name="Copy" size={14} />نسخ
            </button>
            <button className="btn btn-sm" disabled={!output} onClick={() => bridge.replaceSelection(output)}>
              <Icon name="ArrowUUpLeft" size={14} />استبدال في البرنامج
            </button>
            <span className="sp" />
            <span className="hint">{output.length} حرف</span>
          </div>
          {changes.length > 0 && (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div className="hint" style={{ marginBottom: 6 }}>{changes.length} تغيير</div>
              {changes.slice(0, 4).map((c, i) => (
                <div key={i} className="row" style={{ gap: 6, fontSize: 11.5, marginBottom: 4 }}>
                  <span className="diff-del">{c.from}</span>
                  <Icon name="ArrowLeft" size={11} color="var(--text-3)" />
                  <span className="diff-add">{c.to}</span>
                  <span className="sp" />
                  <span className="hint">{c.reason}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
