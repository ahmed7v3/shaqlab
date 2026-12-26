/**
 * Client for the شقلب API (section 11 of the blueprint).
 * Cloud tools are the only ones that ever send text, and only after the user
 * picks the tool. The offline tools never touch this module.
 */
export const API_BASE = 'https://api.shaqlab.app'

export class OfflineError extends Error {
  constructor() {
    super('محتاج نت')
    this.name = 'OfflineError'
  }
}

export interface ApiSession {
  access: string
  refresh: string
  expiresAt: number
}

let session: ApiSession | null = null

export function setSession(s: ApiSession | null) {
  session = s
}

export function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!isOnline()) throw new OfflineError()
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(session ? { authorization: `Bearer ${session.access}` } : {}),
      ...(init.headers ?? {}),
    },
  })
  if (res.status === 401) throw new Error('الجلسة انتهت — سجّل الدخول تاني')
  if (res.status === 402) throw new Error('الباقة خلصت — اشترك أو استخدم أدوات الأوفلاين')
  if (res.status === 429) throw new Error('طلبات كتير — استنى شوية')
  if (res.status === 503) throw new Error('المزود واقع — جرب تاني بعد لحظة')
  if (!res.ok) throw new Error(`خطأ ${res.status}`)
  return (await res.json()) as T
}

export const api = {
  me: () => request<{ plan: string; limits: Record<string, number>; used: Record<string, number> }>('/v1/me'),
  tools: () => request<{ tools: { id: string; version: number }[] }>('/v1/tools'),
  run: (toolId: string, text: string, options: Record<string, unknown> = {}) =>
    request<{ text: string; usage: { units: number } }>('/v1/ai/run', {
      method: 'POST',
      body: JSON.stringify({ tool_id: toolId, text, options }),
    }),
  tts: (text: string, voice: string, speed = 1) =>
    request<{ url: string }>('/v1/tts', { method: 'POST', body: JSON.stringify({ text, voice, speed }) }),
  stt: (audioBase64: string) =>
    request<{ text: string; segments: { start: number; end: number; text: string }[] }>('/v1/stt', {
      method: 'POST',
      body: JSON.stringify({ audio: audioBase64 }),
    }),
  checkUpdate: (target: string, arch: string, version: string) =>
    request<{ version: string; url: string; signature: string; notes: string } | null>(
      `/v1/updates/${target}/${arch}/${version}`,
    ),
}
