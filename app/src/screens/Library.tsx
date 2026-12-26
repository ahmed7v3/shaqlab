import { useMemo, useState } from 'react'
import { Icon } from '../components/Icons'
import { CATEGORIES, TOOLS, searchTools } from '../lib/tools/registry'
import { useAppState } from '../lib/store'

type Filter = 'all' | 'offline' | 'cloud'

export default function Library({ onOpenTool }: { onOpenTool: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const state = useAppState()

  const tools = useMemo(() => {
    const base = query ? searchTools(query) : TOOLS
    if (filter === 'offline') return base.filter((t) => t.mode !== 'cloud')
    if (filter === 'cloud') return base.filter((t) => t.mode !== 'offline')
    return base
  }, [query, filter])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">المكتبة</div>
          <div className="page-sub">{TOOLS.length} أداة · {TOOLS.filter((t) => t.mode === 'offline').length} شغالة من غير نت</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-sm"><Icon name="Sliders" size={15} />ترتيب</button>
          <button className="btn btn-primary btn-sm"><Icon name="Plus" size={15} weight="bold" />أداة مخصصة</button>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="search-box">
          <Icon name="MagnifyingGlass" size={15} />
          <input placeholder="دوّر على أداة…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button className={`chip ${filter === 'all' ? 'on' : ''}`} style={{ height: 28, padding: '0 12px' }} onClick={() => setFilter('all')}>الكل</button>
        <button className={`chip ${filter === 'offline' ? 'on' : ''}`} style={{ height: 28, padding: '0 12px' }} onClick={() => setFilter('offline')}>
          <Icon name="Circle" size={7} weight="fill" />أوفلاين
        </button>
        <button className={`chip ${filter === 'cloud' ? 'on' : ''}`} style={{ height: 28, padding: '0 12px' }} onClick={() => setFilter('cloud')}>
          <Icon name="Cloud" size={12} />سحابة
        </button>
        <span className="sp" />
        <span className="hint">{tools.length} نتيجة</span>
      </div>

      {CATEGORIES.map((cat) => {
        const items = tools.filter((t) => t.category === cat.id)
        if (!items.length) return null
        return (
          <div key={cat.id}>
            <div className="group-title">
              <Icon name="SquaresFour" size={13} />
              {cat.name}
              <span className="hint">{items.length}</span>
            </div>
            <div className="tool-grid stagger">
              {items.map((t) => (
                <button key={t.id} className="tool-card" onClick={() => onOpenTool(t.id)}>
                  <span className="tool-ico"><Icon name={t.icon} size={17} /></span>
                  <span style={{ flex: 1 }}>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="tool-name">{t.name}</span>
                      {state.favorites.includes(t.id) && <Icon name="Star" size={12} weight="fill" color="#F59E0B" />}
                    </div>
                    <div className="tool-desc">{t.desc}</div>
                    <div className="tool-tags">
                      {t.mode === 'offline' ? (
                        <span className="chip on"><Icon name="Circle" size={6} weight="fill" />من غير نت</span>
                      ) : t.mode === 'cloud' ? (
                        <span className="chip"><Icon name="Cloud" size={11} />سحابة</span>
                      ) : (
                        <span className="chip"><Icon name="CircleHalf" size={11} />الاتنين</span>
                      )}
                      {t.needsSelection && <span className="chip off">محتاج تحديد</span>}
                    </div>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
