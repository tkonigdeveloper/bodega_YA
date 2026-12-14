const SESSION_KEY = 'bodegaya_session'

export const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export const saveSession = (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session))

export const clearSession = () => localStorage.removeItem(SESSION_KEY)

export const getToken = () => readSession()?.token ?? null
