import { createContext, useContext, useEffect, useState } from 'react'
import type { User } from '../types'
import * as api from '../lib/api'

interface AuthContextValue {
  user: User | null
  loading: boolean // true until the initial session check resolves
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void> // re-check the session (e.g. after password reset)
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Restore session on load — the httpOnly auth cookie is sent automatically.
  useEffect(() => {
    api
      .getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password })
    setUser(res.data.user)
  }

  const register = async (name: string, email: string, password: string) => {
    const res = await api.register({ name, email, password })
    setUser(res.data.user)
  }

  const logout = async () => {
    try {
      await api.logout()
    } finally {
      setUser(null)
    }
  }

  const refresh = async () => {
    try {
      const res = await api.getMe()
      setUser(res.data.user)
    } catch {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
