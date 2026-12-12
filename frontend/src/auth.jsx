import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, setUnauthorizedHandler, tokenStore } from './api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(tokenStore.get()))

  const logout = useCallback(() => { tokenStore.clear(); setUser(null) }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!tokenStore.get()) return
    api.me().then(setUser).catch(logout).finally(() => setLoading(false))
  }, [logout])

  const authenticate = useCallback(async (call, body) => {
    const { access_token, user: u } = await call(body)
    tokenStore.set(access_token)
    setUser(u)
    return u
  }, [])

  const value = useMemo(() => ({
    user, loading, logout,
    isAdmin: user?.role === 'admin',
    login: (body) => authenticate(api.login, body),
    register: (body) => authenticate(api.register, body),
  }), [user, loading, logout, authenticate])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
