import { useMemo, useState } from 'react'
import { Icon } from '../components/Icons'
import { TOOLS, searchTools, toolById, CATEGORIES } from '../lib/tools/registry'
import { useAppState } from '../lib/store'

const SHORTCUTS: Record<string, string> = {
  'flip.keyboard': 'Ctrl+Alt+F',
  'proof.punct': 'Ctrl+Alt+P',
  'arabic.tafqit': 'Ctrl+Alt+T',
  'write.improve': 'Ctrl+Alt+I',
  'arabic.encoding': 'Ctrl+Alt+E',
  'arabic.hijri': 'Ctrl+Alt+H',
  'proof.spell': 'Ctrl+Alt+S',
  'write.summarize': 'Ctrl+Alt+M',
}

function ModeChip({ mode }: { mode: 'offline' | 'cloud' | 'hybrid' }) {
  if (mode === 'offline')
    return <span className="chip on"><Icon name="Circle" size={7} weight="fill" />أوفلاين</span>
  if (mode === 'cloud')
    return <span className="chip"><Icon name="Cloud" size={11} />سحابة</span>
  return <span className="chip"><Icon name="CircleHalf" size={11} />الاتنين</span>
}

export default function Palette({ onOpenTool }: { onOpenTool?: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const state = useAppState()
  const results = useMemo(() => (query ? searchTools(query).slice(0, 8) : []), [query])
  const favorites = state.favorites.slice(0, 4).map((id) => toolById(id)).filter(Boolean)
  const recents = state.recents.slice(0, 4).map((id) => toolById(id)).filter(Boolean)

  return (
    <div className="palette-wrap">
      <div className="palette">
        <div className="palette-input-row">
          <Icon name="MagnifyingGlass" size={19} />
          <input
            className="palette-input"
            placeholder="اكتب اسم الأداة أو اللي عايز تعمله…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <span className="kbd">Esc</span>
        </div>
        <div className="palette-list">
          {query && results.length === 0 && (
            <div style={{ padding: '26px 10px', textAlign: 'center', color: 'var(--text-3)', fontSize: 12.5 }}>
              مفيش أداة بالاسم ده — جرّب «قلب» أو «تفقيط» أو «تشكيل»
            </div>
          )}
          {!query && (
            <>
              <div className="palette-section">المفضلة</div>
              {favorites.map((t, i) => (
                <button key={t!.id} className={`result-row ${i === 0 ? 'sel' : ''}`} onClick={() => onOpenTool?.(t!.id)}>
                  <span className="result-icon"><Icon name={t!.icon} size={16} /></span>
                  <span>
                    <div className="result-title">{t!.name}</div>
                    <div className="result-desc">{t!.desc}</div>
                  </span>
                  <span className="result-meta">
                    <ModeChip mode={t!.mode} />
                    {SHORTCUTS[t!.id] && <span className="kbd">{SHORTCUTS[t!.id]}</span>}
                  </span>
                </button>
              ))}
              <div className="palette-section">آخر استخدام</div>
              {recents.slice(0, 2).map((t) => (
                <button key={t!.id} className="result-row" onClick={() => onOpenTool?.(t!.id)}>
                  <span className="result-icon"><Icon name={t!.icon} size={16} /></span>
                  <span>
                    <div className="result-title">{t!.name}</div>
                    <div className="result-desc">{CATEGORIES.find((c) => c.id === t!.category)?.name}</div>
                  </span>
                  <span className="result-meta"><ModeChip mode={t!.mode} /></span>
                </button>
              ))}
            </>
          )}
          {query &&
            results.map((t, i) => (
              <button key={t.id} className={`result-row ${i === 0 ? 'sel' : ''}`} onClick={() => onOpenTool?.(t.id)}>
                <span className="result-icon"><Icon name={t.icon} size={16} /></span>
                <span>
                  <div className="result-title">{t.name}</div>
                  <div className="result-desc">{t.desc}</div>
                </span>
                <span className="result-meta">
                  <ModeChip mode={t.mode} />
                  {SHORTCUTS[t.id] && <span className="kbd">{SHORTCUTS[t.id]}</span>}
                </span>
              </button>
            ))}
        </div>
        <div className="palette-foot">
          <span className="kbd">↑</span><span className="kbd">↓</span><span>تنقل</span>
          <span className="kbd">Enter</span><span>تشغيل</span>
          <span className="sp" />
          <span>{TOOLS.length} أداة · {TOOLS.filter((t) => t.mode === 'offline').length} شغالة من غير نت</span>
        </div>
      </div>
    </div>
  )
}
