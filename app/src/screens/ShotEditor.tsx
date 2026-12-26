import { Icon } from '../components/Icons'

function PageMock() {
  return (
    <div style={{ background: '#0B0C10', padding: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', background: '#14161B', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
        <span style={{ width: 9, height: 9, borderRadius: 99, background: '#EF4444' }} />
        <span style={{ width: 9, height: 9, borderRadius: 99, background: '#F59E0B' }} />
        <span style={{ width: 9, height: 9, borderRadius: 99, background: '#22C55E' }} />
        <div style={{ marginRight: 14, fontSize: 10.5, color: '#9AA0AA', background: '#1D1F24', borderRadius: 6, padding: '3px 10px' }}>
          daraga.aboeldahab.com/admin/subscriptions
        </div>
      </div>
      <div style={{ padding: 18, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#F4F5F7' }}>الاشتراكات</div>
          <div style={{ fontSize: 10.5, color: '#6C7280' }}>٢٤٧ طالب · ١٨ طلب تفعيل النهارده</div>
          <span style={{ marginRight: 'auto', background: '#2F6BFF', color: '#fff', fontSize: 10.5, borderRadius: 7, padding: '5px 10px' }}>تصدير CSV</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          {[
            ['مفعّل', '١٩٨', '#22C55E'],
            ['منتهي', '٣١', '#F59E0B'],
            ['موقوف', '١٨', '#EF4444'],
          ].map(([label, value, color]) => (
            <div key={label} style={{ background: '#17181C', border: '1px solid rgba(255,255,255,.08)', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 10.5, color: '#9AA0AA' }}>{label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: color as string }}>{value}</div>
            </div>
          ))}
        </div>
        <div style={{ background: '#17181C', border: '1px solid rgba(255,255,255,.08)', borderRadius: 10, overflow: 'hidden' }}>
          {[
            ['أحمد أبو الدهب', 'ahmed7v3@gmail.com', 'علمي علوم', 'مفعّل'],
            ['مريم حسن', 'mariam.h@example.com', 'أدبي', 'مفعّل'],
            ['يوسف سيد', 'youssef.s@example.com', 'علمي رياضة', 'منتهي'],
            ['نور الهدى', 'nour@example.com', 'أزهر', 'مفعّل'],
          ].map((row, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.6fr .8fr .6fr', gap: 8, padding: '9px 12px', borderTop: i ? '1px solid rgba(255,255,255,.06)' : 'none', fontSize: 10.5, color: '#C9CDD6' }}>
              {row.map((c, j) => (
                <span key={j} style={{ color: j === 3 ? (c === 'مفعّل' ? '#22C55E' : '#F59E0B') : undefined }}>{c}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ShotEditor() {
  return (
    <div className="page" style={{ padding: 0 }}>
      <div className="shot">
        <div style={{ width: '100%', maxWidth: 720, position: 'relative' }}>
          <div className="shot-canvas">
            <PageMock />
            <div className="shot-sel">
              <span className="handle" style={{ top: -5, right: -5 }} />
              <span className="handle" style={{ top: -5, left: -5 }} />
              <span className="handle" style={{ bottom: -5, right: -5 }} />
              <span className="handle" style={{ bottom: -5, left: -5 }} />
            </div>
          </div>
          <div className="shot-toolbar">
            <button className="fb-btn"><Icon name="Selection" size={15} /></button>
            <button className="fb-btn"><Icon name="ArrowUpRight" size={15} /></button>
            <button className="fb-btn"><Icon name="Rectangle" size={15} /></button>
            <button className="fb-btn"><Icon name="PencilSimpleLine" size={15} /></button>
            <button className="fb-btn"><Icon name="TextT" size={15} /></button>
            <button className="fb-btn"><Icon name="NumberCircleOne" size={15} /></button>
            <button className="fb-btn"><Icon name="EyeSlash" size={15} /></button>
            <span className="fb-sep" />
            <span className="swatch" style={{ background: '#EF4444' }} />
            <span className="swatch" style={{ background: '#F59E0B' }} />
            <span className="swatch" style={{ background: '#2F6BFF' }} />
            <span className="fb-sep" />
            <button className="fb-btn"><Icon name="PushPin" size={15} /></button>
            <button className="fb-btn"><Icon name="Scan" size={15} /></button>
            <button className="fb-btn primary"><Icon name="Copy" size={15} weight="bold" />نسخ</button>
          </div>
          <div
            style={{
              position: 'absolute', top: -14, right: 16, display: 'flex', gap: 6, alignItems: 'center',
              padding: '5px 10px', borderRadius: 999, background: 'var(--surface)', border: '1px solid var(--border)',
              fontSize: 10.5, color: 'var(--text-2)',
            }}
          >
            <Icon name="Crop" size={12} />
            ٧٢٠ × ٣٨٠ · اتحددت منطقة
          </div>
        </div>
      </div>
    </div>
  )
}
