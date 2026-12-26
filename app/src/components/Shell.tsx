import type { ReactNode } from 'react'
import { Icon } from './Icons'

export interface NavItem {
  id: string
  label: string
  icon: string
  hint?: string
  count?: number
}

export const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: 'الشغل',
    items: [
      { id: 'home', label: 'البداية', icon: 'House' },
      { id: 'palette', label: 'لوحة الأوامر', icon: 'Command', hint: 'Alt+Space' },
      { id: 'float', label: 'الشريط العائم', icon: 'Cursor' },
      { id: 'library', label: 'المكتبة', icon: 'SquaresFour', },
    ],
  },
  {
    group: 'الخاص',
    items: [
      { id: 'vault', label: 'الخزنة', icon: 'Vault', },
      { id: 'shot', label: 'محرر السكرين شوت', icon: 'Camera' },
      { id: 'models', label: 'الأصوات والنماذج', icon: 'Waveform' },
    ],
  },
]

export function TitleBar({ usage }: { usage?: { used: number; limit: number } }) {
  return (
    <div className="titlebar" data-tauri-drag-region>
      <div className="brand" data-tauri-drag-region>
        <div className="brand-mark">ش</div>
        <span className="brand-name">شقلب</span>
        <span className="brand-tag">صندوق أدوات عربي</span>
      </div>
      <div className="titlebar-spacer" />
      {/* الأرقام بتظهر بس لما السيرفر يبقى حقيقي — دلوقتي مفيش حصة ولا استهلاك */}
      {usage && usage.limit > 0 && false && (
        <div className="row" style={{ gap: 6, color: 'var(--text-3)', fontSize: 11 }}>
          <Icon name="Lightning" size={13} weight="fill" />
          <span>{usage.limit - usage.used} أداة سحابة متبقية النهارده</span>
        </div>
      )}
      <div className="win-controls">
        <button className="win-btn" aria-label="تصغير"><Icon name="Minus" size={14} /></button>
        <button className="win-btn" aria-label="تكبير"><Icon name="Square" size={13} /></button>
        <button className="win-btn close" aria-label="إغلاق"><Icon name="X" size={14} /></button>
      </div>
    </div>
  )
}

export function Sidebar({ route, onRoute, usage, counts }: { route: string; onRoute: (id: string) => void; usage: { used: number; limit: number }; counts?: Record<string, number> }) {
  return (
    <aside className="sidebar">
      {NAV.map((group) => (
        <div key={group.group}>
          <div className="nav-label">{group.group}</div>
          {group.items.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${route === item.id ? 'active' : ''}`}
              onClick={() => onRoute(item.id)}
            >
              <Icon name={item.icon} size={18} weight={route === item.id ? 'fill' : 'regular'} />
              <span>{item.label}</span>
              {item.hint && <span className="kbd kbd-hint">{item.hint}</span>}
              {counts?.[item.id] !== undefined && <span className="count">{counts[item.id]}</span>}
            </button>
          ))}
        </div>
      ))}
      <div className="nav-label">النظام</div>
      <button className={`nav-item ${route === 'settings' ? 'active' : ''}`} onClick={() => onRoute('settings')}>
        <Icon name="Gear" size={18} weight={route === 'settings' ? 'fill' : 'regular'} />
        <span>الإعدادات</span>
      </button>
      <button className={`nav-item ${route === 'onboarding' ? 'active' : ''}`} onClick={() => onRoute('onboarding')}>
        <Icon name="GraduationCap" size={18} />
        <span>تدريب سريع</span>
      </button>

      <div className="sidebar-footer">
        <div className="plan-row">
          <span style={{ fontWeight: 600 }}>أدوات الأوفلاين</span>
          <span className="grad-text" style={{ fontWeight: 600 }}>مفتوحة</span>
        </div>
        <div className="plan-row" style={{ marginTop: 6, fontSize: 11, color: 'var(--text-3)' }}>
          <span>شغالة من غير حساب ومن غير نت</span>
          <Icon name="CheckCircle" size={13} weight="fill" color="var(--ok)" />
        </div>
      </div>
    </aside>
  )
}

export function Shell({ route, onRoute, children, usage, counts }: { route: string; onRoute: (id: string) => void; children: ReactNode; usage: { used: number; limit: number }; counts?: Record<string, number> }) {
  return (
    <div className="stage">
      <div className="shell">
        <TitleBar usage={usage} />
        <Sidebar route={route} onRoute={onRoute} usage={usage} counts={counts} />
        <main className="main">{children}</main>
      </div>
    </div>
  )
}
