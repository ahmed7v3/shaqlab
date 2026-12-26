import { useState } from 'react'
import { Icon } from '../components/Icons'

export default function Onboarding() {
  const [step, setStep] = useState(1)
  return (
    <div className="onb">
      <div className="onb-left">
        <div className="onb-steps">
          {['الاختصارات', 'أول شقلبة', 'الخزنة'].map((label, i) => (
            <div key={label} className={`onb-step ${step === i + 1 ? 'on' : ''}`}>
              <i>{i + 1}</i>
              {label}
            </div>
          ))}
        </div>
        <div className="onb-title">
          أي حاجة في نص عربي،<br />
          <span className="grad">من مكانك من غير ما تفتح موقع.</span>
        </div>
        <div className="onb-sub">
          حدد نص في أي برنامج، اضغط على النقطة، واختار الأداة. النتيجة ترجع مكانها بزرار تراجع ٥ ثواني.
        </div>
        <div className="row" style={{ gap: 8, marginTop: 6 }}>
          <button className="btn btn-primary" onClick={() => setStep(Math.min(3, step + 1))}>
            {step === 3 ? 'يلا بينا' : 'التالي'}
            <Icon name="CaretLeft" size={15} weight="bold" />
          </button>
          <button className="btn btn-ghost">تخطي</button>
        </div>
        <div className="hint">مفيش تسجيل مطلوب — تقدر تجرب من غير حساب.</div>
      </div>
      <div className="onb-right">
        <div className="mini-card">
          <div className="mini-title">الخطوة {step} من ٣</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 10 }}>
            {step === 1 ? 'اختصاراتك' : step === 2 ? 'اقلب الجملة دي' : 'خزنتك'}
          </div>
          {step === 1 && (
            <div style={{ display: 'grid', gap: 8 }}>
              {[['لوحة الأوامر', 'Alt+Space'], ['قائمة شقلب', 'Ctrl + كليك يمين'], ['آخر كلمة', 'Ctrl+Alt+Z']].map(([l, k]) => (
                <div key={l} className="demo-line">
                  <span>{l}</span>
                  <span className="sp" />
                  <span className="shortcut">{k}</span>
                </div>
              ))}
            </div>
          )}
          {step === 2 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <div className="demo-line"><span className="bad">اثممخ</span><span className="sp" /><Icon name="ArrowLeft" size={14} color="var(--text-3)" /><span className="sp" /><span className="good">hello</span></div>
              <div className="demo-line"><span className="bad">1500</span><span className="sp" /><Icon name="ArrowLeft" size={14} color="var(--text-3)" /><span className="sp" /><span className="good">ألف وخمسمائة</span></div>
              <div className="demo-line"><span className="bad">السلام عليكم , كيف حالك ؟</span></div>
              <div className="demo-line"><span className="good">السلام عليكم، كيف حالك؟</span></div>
            </div>
          )}
          {step === 3 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <div className="demo-line"><Icon name="Vault" size={16} />كل اللي بتنسخه محفوظ عندك</div>
              <div className="demo-line"><Icon name="LockKey" size={16} />الخزنة متشفّرة على الجهاز</div>
              <div className="demo-line"><Icon name="ClipboardText" size={16} />لصق من غير تنسيق بضغطة</div>
            </div>
          )}
        </div>
        <div className="mini-card">
          <div className="mini-title">النص مبيطلعش من جهازك</div>
          <div className="hint">أدوات الأوفلاين كلها على الجهاز. أدوات السحابة بتبعت النص المحدد بس، وبعد ما تختار الأداة.</div>
        </div>
      </div>
    </div>
  )
}
