import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import StatusMessage from '../components/StatusMessage'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)

  const from = location.state?.from || '/perfil'

  if (isAuthenticated) return <Navigate to={from} replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSending(true)
    try {
      await login(form)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-brand-800">Iniciar sesión</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">Accede para administrar tu bodega.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="nombre@correo.cl" required />
        <FormField label="Contraseña" name="password" type="password" value={form.password} onChange={handleChange} required />
        {error && <StatusMessage type="error">{error}</StatusMessage>}
        <div className="flex gap-3">
          <button disabled={sending} className="flex-1 rounded-md bg-brand-800 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {sending ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="rounded-md border border-slate-300 px-4 text-sm hover:bg-slate-50">
            Volver
          </button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="font-medium text-brand-600 hover:underline">
          Regístrate
        </Link>
      </p>
      <p className="mt-2 text-center text-xs text-slate-400">Cuenta de prueba: demo@bodegaya.cl / demo1234</p>
    </div>
  )
}
