import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)
const USERS_KEY = 'shopease-users'
const SESSION_KEY = 'shopease-session'

const readUsers = () => {
  try {
    const value = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

const hashPassword = async (password) => {
  if (!globalThis.crypto?.subtle) throw new Error('Secure password hashing is unavailable in this browser.')
  const bytes = new TextEncoder().encode(password)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

const readSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    return session && typeof session.name === 'string' && typeof session.email === 'string' ? session : null
  } catch {
    return null
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSession)

  const register = async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const users = readUsers()
    if (users.some((account) => account.email === normalizedEmail)) {
      return { success: false, message: 'An account with this email already exists.' }
    }

    const account = { name: name.trim(), email: normalizedEmail, passwordHash: await hashPassword(password) }
    const nextUsers = [...users, account]
    const session = { name: account.name, email: account.email }
    localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers))
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    setUser(session)
    return { success: true }
  }

  const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const account = readUsers().find((item) => item.email === normalizedEmail)
    if (!account || account.passwordHash !== await hashPassword(password)) {
      return { success: false, message: 'Email or password is incorrect.' }
    }

    const session = { name: account.name, email: account.email }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    setUser(session)
    return { success: true }
  }

  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  const updateProfile = (updates) => {
    if (!user) return
    const nextUser = { ...user, ...updates }
    const nextUsers = readUsers().map((account) => account.email === user.email
      ? { ...account, ...updates }
      : account)
    localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers))
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }

  const changePassword = async (currentPassword, newPassword) => {
    const users = readUsers()
    const account = users.find((item) => item.email === user?.email)
    if (!account || account.passwordHash !== await hashPassword(currentPassword)) {
      return { success: false, message: 'Your current password is incorrect.' }
    }
    account.passwordHash = await hashPassword(newPassword)
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    return { success: true }
  }

  const resetPassword = async (email, newPassword) => {
    const normalizedEmail = email.trim().toLowerCase()
    const users = readUsers()
    const account = users.find((item) => item.email === normalizedEmail)
    if (!account) return { success: false, message: 'We could not reset that account. Check the email and try again.' }
    account.passwordHash = await hashPassword(newPassword)
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    return { success: true }
  }

  const value = useMemo(() => ({ user, register, login, logout, updateProfile, changePassword, resetPassword }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
