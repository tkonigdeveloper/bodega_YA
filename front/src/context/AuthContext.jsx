import { createContext, useContext, useState } from 'react'
import * as bff from '../services/bff'
import { clearSession, readSession, saveSession } from '../services/session'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const login = async (credentials) => {
    const data = await bff.login(credentials)
    saveSession(data)
    setSession(data)
    return data.user
  }

  const register = async (form) => {
    await bff.register(form)
    return login({ email: form.email, password: form.password })
  }

  const logout = () => {
    clearSession()
    setSession(null)
  }

  const value = {
    user: session?.user ?? null,
    token: session?.token ?? null,
    isAuthenticated: Boolean(session?.token),
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
