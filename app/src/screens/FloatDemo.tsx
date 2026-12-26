import { FloatingBar } from '../components/FloatingBar'
import { ResultCard } from '../components/ResultCard'
import { WaterWave } from '../components/WaterWave'
import { Icon } from '../components/Icons'

function ChatMock() {
  return (
    <div style={{ width: '100%', maxWidth: 760, position: 'relative' }}>
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(0,0,0,.6)',
        }}
      >
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
            borderBottom: '1px solid var(--border)', background: 'var(--surface-2)',
          }}
        >
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(160deg,#25D366,#128C7E)', display: 'grid', placeItems: 'center' }}>
            <Icon name="WhatsappLogo" size={16} color="#fff" weight="fill" />
          </div>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>فريق المفيد</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-3)' }}>متصل</div>
          </div>
          <span className="sp" />
          <Icon name="MagnifyingGlass" size={15} color="var(--text-3)" />
          <Icon name="DotsThreeVertical" size={16} color="var(--text-3)" weight="bold" />
        </div>
        <div
          style={{
            padding: '20px 18px', display: 'flex', flexDirection: 'column', gap: 10, minHeight: 300,
            background:
              'radial-gradient(600px 300px at 80% 0%, rgba(47,107,255,.06), transparent 70%), repeating-linear-gradient(45deg, rgba(255,255,255,.012) 0 2px, transparent 2px 12px)',
          }}
        >
          <div style={{ alignSelf: 'flex-start', maxWidth: '78%', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '14px 14px 14px 4px', padding: '10px 12px', fontSize: 13, lineHeight: 1.9 }}>
            يا أحمد، النسخة الجديدة من الموقع جاهزة على السيرفر. جربت الصفحات كلها وردّت 200.
            <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 4, textAlign: 'left' }}>10:24</div>
          </div>
          <div style={{ alignSelf: 'flex-end', maxWidth: '82%', background: 'rgba(47,107,255,.16)', border: '1px solid rgba(47,107,255,.28)', borderRadius: '14px 14px 4px 14px', padding: '10px 12px', fontSize: 13, lineHeight: 1.9, position: 'relative' }}>
            <span className="sel-text">
              بص يا أحمد أنا مش فاهم حاجه من الرساله دي ممكن توضحلي الفكره بشكل اوضح شويه
            </span>
            <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 6, textAlign: 'left' }}>10:26 ✓✓</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FloatDemo() {
  return (
    <div className="float-demo" style={{ padding: 0 }}>
      <div style={{ position: 'relative', width: 1140, height: 720 }}>
        <div style={{ position: 'absolute', top: 8, right: 150, width: 760 }}>
          <ChatMock />
        </div>

        {/* water layer hugging the selection */}
        <div style={{ position: 'absolute', top: 176, right: 236, width: 432, height: 86, borderRadius: 10, overflow: 'hidden', pointerEvents: 'none' }}>
          <WaterWave intensity={0.9} />
        </div>

        <FloatingBar style={{ position: 'absolute', top: 122, right: 300 }} />

        <ResultCard
          title="تحسين النص"
          style={{ position: 'absolute', top: 286, left: 8 }}
          parts={[
            { type: 'same', text: 'بص يا أحمد، ' },
            { type: 'del', text: 'أنا مش فاهم حاجه من الرساله دي ممكن توضحلي الفكره بشكل اوضح شويه' },
            { type: 'add', text: 'الرسالة دي مش واضحة بالنسبالي، ممكن توضّحلي الفكرة بشكل أبسط؟' },
          ]}
        />

        <div
          style={{
            position: 'absolute', bottom: 6, right: 24, display: 'flex', alignItems: 'center', gap: 8,
            padding: '7px 12px', borderRadius: 999, background: 'color-mix(in srgb, var(--surface) 85%, transparent)',
            border: '1px solid var(--border)', fontSize: 11, color: 'var(--text-2)', backdropFilter: 'var(--glass)',
          }}
        >
          <Icon name="Cursor" size={13} />
          الشريط بيظهر جنب التحديد في أي برنامج — Ctrl + كليك يمين يفتح القائمة الكاملة
        </div>
      </div>
    </div>
  )
}
