import { useState } from 'react'
import { Icon } from '../components/Icons'
import { useAppState } from '../lib/store'

const FOLDER_META: Record<string, { count: number; icon: string; tint: string }> = {
  'حسابات': { count: 42, icon: 'UserCircle', tint: '#2F6BFF' },
  'شغل': { count: 31, icon: 'Briefcase', tint: '#8B5CF6' },
  'روابط': { count: 26, icon: 'Link', tint: '#22D3EE' },
  'فلوس': { count: 18, icon: 'Wallet', tint: '#22C55E' },
  'أفكار': { count: 11, icon: 'Lightbulb', tint: '#F59E0B' },
}

export default function Vault() {
  const state = useAppState()
  const [folder, setFolder] = useState<string | null>(null)
  const items = folder ? state.vault.filter((v) => v.folder === folder) : state.vault

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">الخزنة</div>
          <div className="page-sub">كل اللي نسخته محفوظ على جهازك — مفيش حاجة بتطلع للسيرفر</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-sm"><Icon name="MagnifyingGlass" size={15} />بحث في الصور</button>
          <button className="btn btn-primary btn-sm"><Icon name="LockKey" size={15} />قفل الخزنة</button>
        </div>
      </div>

      <div className="vault">
        <div className="vault-tree">
          <button className={`tree-item ${folder === null ? 'on' : ''}`} onClick={() => setFolder(null)}>
            <Icon name="Vault" size={15} weight="fill" />
            كل العناصر
            <span className="sp" /><span style={{ fontSize: 10.5, color: 'var(--text-3)' }}>{state.vault.length}</span>
          </button>
          <div className="nav-label" style={{ padding: '10px 8px 4px' }}>الفولدرات</div>
          {state.folders.map((f) => (
            <button key={f} className={`tree-item ${folder === f ? 'on' : ''}`} onClick={() => setFolder(f)}>
              <Icon name="Folder" size={15} weight={folder === f ? 'fill' : 'regular'} />
              {f}
              <span className="sp" /><span style={{ fontSize: 10.5, color: 'var(--text-3)' }}>{FOLDER_META[f]?.count ?? 0}</span>
            </button>
          ))}
          <div className="nav-label" style={{ padding: '10px 8px 4px' }}>تاجات</div>
          {['ايميل', 'موبايل', 'فاتورة', 'خطاب'].map((t) => (
            <button key={t} className="tree-item">
              <Icon name="Tag" size={14} />#{t}
            </button>
          ))}
        </div>

        <div style={{ overflow: 'auto' }}>
          <div className="folder-grid">
            {state.folders.map((f) => (
              <button key={f} className="folder-card" onClick={() => setFolder(f)}>
                <span className="glow" style={{ background: `linear-gradient(120deg, ${FOLDER_META[f]?.tint ?? '#2F6BFF'}, transparent)` }} />
                <span className="tab" />
                <Icon name={FOLDER_META[f]?.icon ?? 'Folder'} size={20} color={FOLDER_META[f]?.tint ?? 'var(--text-2)'} weight="duotone" />
                <span className="fname">{f}</span>
                <span className="fmeta">{FOLDER_META[f]?.count ?? 0} عنصر</span>
              </button>
            ))}
          </div>

          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '46%' }}>العنصر</th>
                <th>الفولدر</th>
                <th>الوسوم</th>
                <th>آخر استخدام</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((v) => (
                <tr key={v.id}>
                  <td style={{ color: 'var(--text)' }}>
                    <div className="row" style={{ gap: 8 }}>
                      <Icon name={v.kind === 'link' ? 'Link' : v.kind === 'image' ? 'Image' : 'TextT'} size={14} color="var(--text-3)" />
                      <span style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}>{v.text}</span>
                    </div>
                  </td>
                  <td>{v.folder}</td>
                  <td>
                    <div className="row" style={{ gap: 4 }}>
                      {v.tags.map((t) => <span key={t} className="chip">{t}</span>)}
                    </div>
                  </td>
                  <td>{new Date(v.at).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</td>
                  <td style={{ textAlign: 'left' }}>
                    <button className="btn btn-ghost btn-icon btn-sm"><Icon name="Copy" size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
