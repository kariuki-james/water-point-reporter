import { getRoleFromToken } from '../lib/jwt'
import { useAuth } from '../useAuth'

export function useRole() {
  const { token } = useAuth()
  return getRoleFromToken(token)
}
