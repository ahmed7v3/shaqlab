import { Icon } from '../components/Icons'
import { toolById, TOOLS } from '../lib/tools/registry'
import { useAppState } from '../lib/store'

export default function Home({ onOpenTool, onRoute }: { onOpenTool: (id: string) => void; onRoute: (r: string) => void }) {
  const state = useAppState()
  const favorites = state.favorites.map((id) => toolById(id)).filter(Boolean)
  const recents = state.recents.slice(0, 5).map((id) => toolById(id)).filter(Boolean)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">أهلاً يا أحمد</div>
          <div className="page-sub">الشريط شغال في الخلفية — حدد أي نص واضغط Ctrl + كليك يمين</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-sm" onClick={() => onRoute('palette')}>
            <Icon name="Command" size={15} />
            لوحة الأوامر
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onRoute('float')}>
            <Icon name="Cursor" size={15} />
            جرّب الشريط
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 18 }}>
        {[
          { label: 'أدوات جاهزة', value: `${TOOLS.length}`, sub: `${TOOLS.filter((t) => t.mode === 'offline').length} منهم من غير نت`, icon: 'SquaresFour', tint: '#2F6BFF' },
          { label: 'أدوات السحابة', value: 'لسه', sub: 'هتفتح لما السيرفر يترفع', icon: 'Cloud', tint: '#22D3EE' },
          { label: 'الخزنة', value: `${state.vault.length}`, sub: 'كل حاجة على جهازك', icon: 'Vault', tint: '#8B5CF6' },
        ].map((c) => (
          <div key={c.label} className="card" style={{ padding: 16, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: '-40% -10% auto', height: 100, background: c.tint, opacity: 0.10, filter: 'blur(26px)' }} />
            <div className="row" style={{ gap: 8, color: 'var(--text-3)', fontSize: 11.5, position: 'relative' }}>
              <Icon name={c.icon} size={14} color={c.tint} />
              {c.label}
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 6, position: 'relative' }}>{c.value}</div>
            <div className="hint" style={{ position: 'relative' }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="group-title"><Icon name="Star" size={13} weight="fill" />المفضلة</div>
      <div className="tool-grid stagger">
        {favorites.map((t) => (
          <button key={t!.id} className="tool-card" onClick={() => onOpenTool(t!.id)}>
            <span className="tool-ico"><Icon name={t!.icon} size={17} /></span>
            <span style={{ flex: 1 }}>
              <div className="tool-name">{t!.name}</div>
              <div className="tool-desc">{t!.desc}</div>
            </span>
          </button>
        ))}
      </div>

      <div className="group-title"><Icon name="ClockCounterClockwise" size={13} />آخر استخدام</div>
      <div className="card" style={{ overflow: 'hidden' }}>
        {recents.map((t, i) => (
          <button
            key={t!.id}
            onClick={() => onOpenTool(t!.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 14px', textAlign: 'right',
              borderTop: i ? '1px solid var(--border)' : 'none',
            }}
          >
            <span className="result-icon" style={{ width: 26, height: 26, borderRadius: 8 }}><Icon name={t!.icon} size={14} /></span>
            <span style={{ fontSize: 13 }}>{t!.name}</span>
            <span className="sp" />
            <span className="hint">{t!.mode === 'offline' ? 'من غير نت' : 'سحابة'}</span>
            <Icon name="CaretLeft" size={13} color="var(--text-3)" />
          </button>
        ))}
      </div>

      <div className="card" style={{ marginTop: 16, padding: 16, display: 'flex', gap: 14, alignItems: 'center', borderColor: 'rgba(47,107,255,.28)', background: 'linear-gradient(100deg, rgba(47,107,255,.10), rgba(139,92,246,.06))' }}>
        <div className="brand-mark" style={{ width: 34, height: 34, borderRadius: 10, fontSize: 16 }}>ش</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>جرّب التدريب السريع</div>
          <div className="hint">٦٠ ثانية تظبط بيها الاختصارات وتجرب أول شقلبة</div>
        </div>
        <button className="btn btn-sm" onClick={() => onRoute('onboarding')}>ابدأ</button>
      </div>
    </div>
  )
}
