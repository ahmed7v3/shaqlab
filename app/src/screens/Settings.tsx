import { useState } from 'react'
import { Icon } from '../components/Icons'
import { bridge, platform } from '../lib/bridge'
import { useActions, useAppState } from '../lib/store'

function Row({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="set-row">
      <div>
        <div>{label}</div>
        {desc && <div className="hint">{desc}</div>}
      </div>
      <span className="sp" />
      {children}
    </div>
  )
}

function SelectionTest() {
  const [out, setOut] = useState('')
  const [busy, setBusy] = useState(false)
  const run = async () => {
    setBusy(true)
    const sel = await bridge.getSelection()
    const clip = sel ? '' : ` — الحافظة: ${(await bridge.readClipboard()).slice(0, 80) || 'فاضية'}`
    setOut(sel ? `اتقرأ ${sel.length} حرف: «${sel.slice(0, 120)}»` : `مفيش تحديد مقروء${clip}`)
    setBusy(false)
  }
  return (
    <div className="set-card" style={{ marginTop: 14, borderColor: 'rgba(47,107,255,.3)' }}>
      <h4>اختبار التحديد</h4>
      <p>افتح أي برنامج، حدد نص، ارجع هنا واضغط «اقرأ التحديد» — ده بيختبر الطبقة الأصلية على جهازك.</p>
      <Row label="الواجهة" desc={platform() === 'tauri' ? 'شغالة جوه Tauri (الطبقة الأصلية موجودة)' : 'واجهة بس — من غير الطبقة الأصلية'}>
        <span className={`chip ${platform() === 'tauri' ? 'on' : ''}`}>{platform()}</span>
      </Row>
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn btn-primary btn-sm" onClick={run} disabled={busy}>
          <Icon name="Selection" size={14} />
          {busy ? 'بيقرأ…' : 'اقرأ التحديد'}
        </button>
        <span className="hint" style={{ marginRight: 8 }}>{out}</span>
      </div>
    </div>
  )
}

export default function Settings() {
  const state = useAppState()
  const { updateSettings } = useActions()
  const s = state.settings

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">الإعدادات</div>
          <div className="page-sub">النسخة 0.1.0 · Windows x64 · موقّعة</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-sm"><Icon name="ArrowsClockwise" size={15} />فحص التحديثات</button>
        </div>
      </div>

      <div className="set-grid">
        <div className="set-card">
          <h4>الاختصارات</h4>
          <p>كل اختصار تقدر تغيّره</p>
          <Row label="لوحة الأوامر"><span className="shortcut">{s.hotkey}</span></Row>
          <Row label="قائمة شقلب الكاملة"><span className="shortcut">Ctrl + كليك يمين</span></Row>
          <Row label="آخر كلمة"><span className="shortcut">Ctrl + Alt + Z</span></Row>
          <Row label="الشريط العائم على التحديد">
            <button className={`toggle ${s.floatBar ? 'on' : ''}`} onClick={() => updateSettings({ floatBar: !s.floatBar })} />
          </Row>
        </div>

        <div className="set-card">
          <h4>الخصوصية</h4>
          <p>النص مبيطلعش من جهازك غير لما تختار أداة سحابة</p>
          <Row label="تنبيه اللغة الغلط" desc="يقترح القلب لما تكتب بلغة غلط">
            <button className={`toggle ${s.languageDetect ? 'on' : ''}`} onClick={() => updateSettings({ languageDetect: !s.languageDetect })} />
          </Row>
          <Row label="احفظ آخر شقلبة في الذاكرة بس">
            <button className={`toggle ${s.saveLastFlipOnly ? 'on' : ''}`} onClick={() => updateSettings({ saveLastFlipOnly: !s.saveLastFlipOnly })} />
          </Row>
          <Row label="لصق تلقائي بعد الموافقة">
            <button className={`toggle ${s.autoPaste ? 'on' : ''}`} onClick={() => updateSettings({ autoPaste: !s.autoPaste })} />
          </Row>
          <Row label="برامج مستثناة" desc={s.excludedApps.join(' · ')}>
            <button className="btn btn-ghost btn-sm">تعديل</button>
          </Row>
        </div>

        <div className="set-card">
          <h4>الشكل والصوت</h4>
          <p>الأنيميشن بيخف تلقائيًا على البطارية</p>
          <Row label="الوضع">
            <div className="row" style={{ gap: 4 }}>
              <button className={`chip ${s.theme === 'dark' ? 'on' : ''}`} onClick={() => updateSettings({ theme: 'dark' })}>داكن</button>
              <button className={`chip ${s.theme === 'light' ? 'on' : ''}`} onClick={() => updateSettings({ theme: 'light' })}>فاتح</button>
            </div>
          </Row>
          <Row label="تقليل الحركة">
            <button className={`toggle ${s.reduceMotion ? 'on' : ''}`} onClick={() => updateSettings({ reduceMotion: !s.reduceMotion })} />
          </Row>
          <Row label="أصوات خفيفة">
            <button className={`toggle ${s.sounds ? 'on' : ''}`} onClick={() => updateSettings({ sounds: !s.sounds })} />
          </Row>
        </div>

        <div className="set-card">
          <h4>الاشتراك</h4>
          <p>مجاني دلوقتي — البنية جاهزة للترخيص بعدين</p>
          <Row label="الباقة"><span className="chip on">مجانية</span></Row>
          <Row label="أدوات السحابة" desc="لسه مش مفعّلة — محتاجة السيرفر"><span className="chip">قريبًا</span></Row>
          <Row label="كود تفعيل"><button className="btn btn-sm">إدخال كود</button></Row>
          <Row label="الأجهزة المرتبطة"><span className="shortcut">1 جهاز</span></Row>
        </div>
      </div>

      <SelectionTest />

      <div className="set-card" style={{ marginTop: 14 }}>
        <h4>التحديثات</h4>
        <p>التحديثات موقّعة رقميًا وبتتحقق قبل التثبيت</p>
        <Row label="القناة">
          <div className="row" style={{ gap: 4 }}>
            <span className="chip on">مستقر</span>
            <span className="chip">تجريبي</span>
          </div>
        </Row>
        <Row label="آخر فحص" desc="آخر نسخة: 0.1.0 — إنت عليها"><span className="chip on"><Icon name="CheckCircle" size={12} weight="fill" />محدّث</span></Row>
      </div>
    </div>
  )
}
