/**
 * One thin bridge between the UI and the desktop shell.
 * Tauri is the shipping shell; the browser fallback keeps every screen usable
 * for development and for the render pipeline.
 */
type TauriWindow = Window & {
  __TAURI__?: { core?: { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> }; event?: unknown }
  __TAURI_INTERNALS__?: unknown
}

export type Platform = 'tauri' | 'browser'

export function platform(): Platform {
  const w = window as TauriWindow
  return w.__TAURI_INTERNALS__ || w.__TAURI__ ? 'tauri' : 'browser'
}

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T | null> {
  const w = window as TauriWindow
  if (platform() === 'tauri' && w.__TAURI__?.core?.invoke) {
    try {
      return (await w.__TAURI__.core.invoke(cmd, args)) as T
    } catch (err) {
      console.warn(`[bridge] ${cmd} failed`, err)
      return null
    }
  }
  return null
}

export const bridge = {
  isDesktop: () => platform() === 'tauri',
  readClipboard: async () => (await invoke<string>('read_clipboard')) ?? '',
  writeClipboard: async (text: string) => {
    const native = await invoke<boolean>('write_clipboard', { text })
    if (native) return true
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return false
    }
  },
  /** Text of the current selection in the foreground app, if the shell can read it. */
  getSelection: async () => (await invoke<string>('get_selection')) ?? '',
  /** Paste text over the current selection (clipboard + Ctrl+V, then restore). */
  replaceSelection: async (text: string) => (await invoke<boolean>('replace_selection', { text })) ?? false,
  showWindow: async (label: string) => (await invoke<boolean>('show_window', { label })) ?? false,
  hideWindow: async (label: string) => (await invoke<boolean>('hide_window', { label })) ?? false,
  setTheme: async (theme: 'dark' | 'light') => (await invoke<boolean>('set_theme', { theme })) ?? false,
  appVersion: async () => (await invoke<string>('app_version')) ?? '0.1.0',
  minimize: async () => (await invoke<boolean>('minimize_window')) ?? false,
  maximize: async () => (await invoke<boolean>('toggle_maximize')) ?? false,
  close: async () => (await invoke<boolean>('close_window')) ?? false,
  platformInfo: async () => (await invoke<{ os: string; arch: string; webview: string }>('platform_info')) ?? { os: 'web', arch: 'x64', webview: 'browser' },
}
