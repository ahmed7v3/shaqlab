import { Icon } from './Icons'

export type DiffPart = { type: 'same' | 'del' | 'add'; text: string }

export function ResultCard({
  title,
  parts,
  style,
  undo = true,
  note,
}: {
  title: string
  parts: DiffPart[]
  style?: React.CSSProperties
  undo?: boolean
  note?: string
}) {
  return (
    <div className="result-card" style={style}>
      <div className="rc-head">
        <div className="result-icon" style={{ width: 26, height: 26, borderRadius: 8 }}>
          <Icon name="MagicWand" size={14} weight="fill" />
        </div>
        <span className="rc-title">{title}</span>
        <span className="rc-badge">
          <span className="chip on">
            <Icon name="Sparkle" size={11} weight="fill" />
            نموذج سريع
          </span>
        </span>
      </div>
      <div className="rc-body">
        {parts.map((p, i) =>
          p.type === 'same' ? (
            <span key={i}>{p.text}</span>
          ) : (
            <span key={i} className={p.type === 'del' ? 'diff-del' : 'diff-add'}>{p.text}</span>
          ),
        )}
        {note && <div className="hint" style={{ marginTop: 8 }}>{note}</div>}
      </div>
      <div className="rc-foot">
        <button className="btn btn-primary btn-sm">
          <Icon name="ArrowUUpLeft" size={14} weight="bold" />
          استبدال
        </button>
        <button className="btn btn-sm">
          <Icon name="Copy" size={14} />
          نسخ
        </button>
        <button className="btn btn-ghost btn-sm">
          <Icon name="ArrowsClockwise" size={14} />
          إعادة
        </button>
        <span className="sp" />
        {undo && (
          <span className="rc-undo">
            <Icon name="ClockCounterClockwise" size={12} />
            تراجع 5 ثواني
          </span>
        )}
      </div>
      {undo && <div className="rc-progress"><i /></div>}
    </div>
  )
}
