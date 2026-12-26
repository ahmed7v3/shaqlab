import { Icon } from '../components/Icons'

const MODELS = [
  { name: 'CATT — التشكيل', desc: 'تشكيل كامل على الجهاز، نسخة ONNX صغيرة', size: '42 ميجا', progress: 100, icon: 'TextAa', state: 'محمّل' },
  { name: 'OCR عربي', desc: 'نسخ النص من الصور والمستندات', size: '68 ميجا', progress: 100, icon: 'Scan', state: 'محمّل' },
  { name: 'Whisper small — الإملاء', desc: 'تفريغ صوتي على الجهاز', size: '480 ميجا', progress: 62, icon: 'Microphone', state: 'بيتحمّل' },
  { name: 'SILMA TTS — الفصحى', desc: 'صوت عربي على الجهاز، للقراءة من غير نت', size: '210 ميجا', progress: 0, icon: 'SpeakerHigh', state: 'متاح' },
  { name: 'نموذج محلي للكتابة', desc: 'للأجهزة القوية بس — تحسين وصياغة من غير نت', size: '2.1 جيجا', progress: 0, icon: 'Sparkle', state: 'متاح' },
]

const VOICES = [
  { name: 'سلمى — مصري', tag: 'سحابة', grad: '#2F6BFF' },
  { name: 'شاكر — فصحى', tag: 'على الجهاز', grad: '#22D3EE' },
  { name: 'حنان — خليجي', tag: 'سحابة', grad: '#8B5CF6' },
  { name: 'يوسف — فصحى', tag: 'سحابة', grad: '#22C55E' },
]

export default function Models() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">الأصوات والنماذج</div>
          <div className="page-sub">نزّل اللي محتاجه مرة واحدة، وبعدها بيشتغل من غير نت</div>
        </div>
        <div className="page-actions">
          <span className="chip"><Icon name="HardDrives" size={12} />١.٨ جيجا مستخدمة</span>
        </div>
      </div>

      {MODELS.map((m) => (
        <div className="model-card" key={m.name}>
          <div className="tool-ico" style={{ width: 38, height: 38 }}>
            <Icon name={m.icon} size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="row" style={{ gap: 8 }}>
              <span className="tool-name">{m.name}</span>
              <span className="chip off">{m.size}</span>
            </div>
            <div className="tool-desc">{m.desc}</div>
            {m.progress > 0 && m.progress < 100 && (
              <div className="progress"><i style={{ width: `${m.progress}%` }} /></div>
            )}
          </div>
          {m.state === 'محمّل' && (
            <span className="chip on"><Icon name="CheckCircle" size={12} weight="fill" />محمّل</span>
          )}
          {m.state === 'بيتحمّل' && (
            <span className="chip"><Icon name="DownloadSimple" size={12} />{m.progress}%</span>
          )}
          {m.state === 'متاح' && <button className="btn btn-sm"><Icon name="DownloadSimple" size={14} />تنزيل</button>}
        </div>
      ))}

      <div className="group-title" style={{ marginTop: 24 }}><Icon name="SpeakerHigh" size={13} />الأصوات</div>
      <div className="tool-grid">
        {VOICES.map((v) => (
          <div className="tool-card" key={v.name} style={{ alignItems: 'center' }}>
            <div className="tool-ico" style={{ background: `${v.grad}22`, borderColor: `${v.grad}55`, color: v.grad }}>
              <Icon name="Play" size={16} weight="fill" />
            </div>
            <div style={{ flex: 1 }}>
              <div className="tool-name">{v.name}</div>
              <div className="tool-desc">{v.tag}</div>
            </div>
            <Icon name="Waveform" size={18} color="var(--text-3)" />
          </div>
        ))}
      </div>
    </div>
  )
}
