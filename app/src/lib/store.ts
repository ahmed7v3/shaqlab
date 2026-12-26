import { useCallback, useEffect, useState } from 'react'

export interface Settings {
  theme: 'dark' | 'light'
  hotkey: string
  floatBar: boolean
  languageDetect: boolean
  reduceMotion: boolean
  sounds: boolean
  saveLastFlipOnly: boolean
  autoPaste: boolean
  excludedApps: string[]
  language: 'ar'
}

export interface VaultItem {
  id: string
  text: string
  folder: string
  tags: string[]
  at: number
  fav?: boolean
  kind: 'text' | 'image' | 'link'
}

export interface Snippet {
  id: string
  trigger: string
  body: string
}

export interface AppState {
  settings: Settings
  favorites: string[]
  recents: string[]
  vault: VaultItem[]
  folders: string[]
  snippets: Snippet[]
  onboarded: boolean
  usage: { used: number; limit: number }
}

const KEY = 'shaqlab.state.v1'

export const DEFAULT_STATE: AppState = {
  settings: {
    theme: 'dark',
    hotkey: 'Alt+Space',
    floatBar: true,
    languageDetect: true,
    reduceMotion: false,
    sounds: false,
    saveLastFlipOnly: true,
    autoPaste: true,
    excludedApps: ['KeePass', '1Password', 'Bank apps'],
    language: 'ar',
  },
  favorites: ['flip.keyboard', 'proof.punct', 'arabic.tafqit', 'write.improve', 'arabic.encoding'],
  recents: ['flip.keyboard', 'proof.punct', 'arabic.tafqit', 'write.summarize', 'arabic.hijri', 'proof.spell'],
  vault: [
    { id: 'v1', text: 'الحساب: ahmed7v3@gmail.com — كلمة السر في الخزنة', folder: 'حسابات', tags: ['ايميل'], at: Date.now() - 1000 * 60 * 12, fav: true, kind: 'text' },
    { id: 'v2', text: 'https://daraga.aboeldahab.com/admin', folder: 'روابط', tags: ['لوحة'], at: Date.now() - 1000 * 60 * 60 * 3, kind: 'link' },
    { id: 'v3', text: 'خطاب التقديم — نسخة 3', folder: 'شغل', tags: ['خطاب'], at: Date.now() - 1000 * 60 * 60 * 26, kind: 'text' },
    { id: 'v4', text: '01014677026', folder: 'حسابات', tags: ['موبايل'], at: Date.now() - 1000 * 60 * 60 * 30, kind: 'text' },
    { id: 'v5', text: 'فاتورة أكتوبر — 1,500 جنيه', folder: 'فلوس', tags: ['فاتورة'], at: Date.now() - 1000 * 60 * 60 * 40, kind: 'text' },
  ],
  folders: ['حسابات', 'شغل', 'روابط', 'فلوس', 'أفكار'],
  snippets: [
    { id: 's1', trigger: '/حساب', body: 'بيانات الحساب البنكي: البنك الأهلي — فرع سوهاج — رقم الحساب ****' },
    { id: 's2', trigger: '/تحياتي', body: 'تحياتي،\nأحمد أبو الدهب\nAboEldahab AI Lab' },
  ],
  onboarded: true,
  usage: { used: 62, limit: 300 },
}

let state: AppState = load()
const listeners = new Set<() => void>()

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings ?? {}) },
    }
  } catch {
    return DEFAULT_STATE
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or unavailable: the session keeps working in memory */
  }
}

export function getState(): AppState {
  return state
}

export function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  const next = typeof patch === 'function' ? patch(state) : patch
  state = { ...state, ...next }
  persist()
  listeners.forEach((l) => l())
}

export function useStore<T>(select: (s: AppState) => T): T {
  const [value, setValue] = useState(() => select(state))
  useEffect(() => {
    const l = () => setValue(select(state))
    listeners.add(l)
    return () => { listeners.delete(l) }
  }, [select])
  return value
}

export function useAppState(): AppState {
  const [s, set] = useState(state)
  useEffect(() => {
    const l = () => set({ ...state })
    listeners.add(l)
    return () => { listeners.delete(l) }
  }, [])
  return s
}

export function useActions() {
  const pushRecent = useCallback((toolId: string) => {
    setState((s) => ({ recents: [toolId, ...s.recents.filter((id) => id !== toolId)].slice(0, 12) }))
  }, [])
  const toggleFavorite = useCallback((toolId: string) => {
    setState((s) => ({
      favorites: s.favorites.includes(toolId) ? s.favorites.filter((id) => id !== toolId) : [...s.favorites, toolId],
    }))
  }, [])
  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => ({ settings: { ...s.settings, ...patch } }))
  }, [])
  const addVaultItem = useCallback((item: Omit<VaultItem, 'id' | 'at'>) => {
    setState((s) => ({ vault: [{ ...item, id: `v${Date.now()}`, at: Date.now() }, ...s.vault] }))
  }, [])
  const removeVaultItem = useCallback((id: string) => {
    setState((s) => ({ vault: s.vault.filter((v) => v.id !== id) }))
  }, [])
  return { pushRecent, toggleFavorite, updateSettings, addVaultItem, removeVaultItem }
}

export function applyTheme(theme: 'dark' | 'light') {
  document.documentElement.dataset.theme = theme
}
