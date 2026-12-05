export function getRoleFromToken(
  token: string | null,
): 'COMMUNITY' | 'ADMIN' | null {
  if (!token) return null

  try {
    const payload = token.split('.')[1]
    if (!payload) return null

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const decoded: unknown = JSON.parse(atob(padded))

    if (typeof decoded !== 'object' || decoded === null) return null

    const role = (decoded as Record<string, unknown>).role
    return role === 'COMMUNITY' || role === 'ADMIN' ? role : null
  } catch {
    return null
  }
}
