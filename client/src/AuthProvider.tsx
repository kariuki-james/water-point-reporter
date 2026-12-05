import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from './auth-context'
import { AUTH_LOGOUT_EVENT } from './auth-events'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('token'),
  )

  useEffect(() => {
    const handleLogout = () => {
      localStorage.removeItem('token')
      setToken(null)
    }
    window.addEventListener(AUTH_LOGOUT_EVENT, handleLogout)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, handleLogout)
  }, [])

  const login = (nextToken: string) => {
    localStorage.setItem('token', nextToken)
    setToken(nextToken)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
