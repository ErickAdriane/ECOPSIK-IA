const TOKEN_KEY = 'ecopsike_access_token'

export type TokenRole = 'site_admin' | 'company_owner'

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAccessToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAccessToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

function base64UrlToString(input: string): string {
  const pad = '='.repeat((4 - (input.length % 4)) % 4)
  const b64 = (input + pad).replace(/-/g, '+').replace(/_/g, '/')
  const bytes = atob(b64)
  let out = ''
  for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes.charCodeAt(i))
  return out
}

export function getTokenRole(): TokenRole | null {
  const token = getAccessToken()
  if (!token) return null
  const parts = token.split('.')
  if (parts.length < 2) return null
  try {
    const payload = JSON.parse(base64UrlToString(parts[0])) as { role?: string }
    if (payload.role === 'site_admin' || payload.role === 'company_owner') return payload.role
    return null
  } catch {
    return null
  }
}
