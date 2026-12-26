import { Icon } from './Icons'

export interface FloatAction {
  id: string
  label: string
  icon: string
  primary?: boolean
}

export const DEFAULT_ACTIONS: FloatAction[] = [
  { id: 'write.improve', label: 'تحسين', icon: 'MagicWand', primary: true },
  { id: 'proof.spell', label: 'تدقيق', icon: 'SpellCheck' },
  { id: 'arabic.tafqit', label: 'تفقيط', icon: 'CurrencyCircleDollar' },
  { id: 'write.translate', label: 'ترجمة', icon: 'Translate' },
]

export function FloatingBar({
  actions = DEFAULT_ACTIONS,
  style,
  onPick,
  compact,
}: {
  actions?: FloatAction[]
  style?: React.CSSProperties
  onPick?: (id: string) => void
  compact?: boolean
}) {
  return (
    <div className="floatbar" style={style}>
      <span className="fb-dot" />
      {actions.map((a) => (
        <button key={a.id} className={`fb-btn ${a.primary ? 'primary' : ''}`} onClick={() => onPick?.(a.id)}>
          <Icon name={a.icon} size={15} weight={a.primary ? 'fill' : 'regular'} />
          {!compact && <span>{a.label}</span>}
        </button>
      ))}
      <span className="fb-sep" />
      <button className="fb-btn" onClick={() => onPick?.('more')}>
        <Icon name="DotsThree" size={16} weight="bold" />
        {!compact && <span>المزيد</span>}
      </button>
    </div>
  )
}
