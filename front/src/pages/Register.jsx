import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import StatusMessage from '../components/StatusMessage'
import { useAuth } from '../context/AuthContext'

const initialForm = { name: '', email: '', phone: '', password: '', confirm: '' }

export default function Register() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)

  if (isAuthenticated) return <Navigate to="/perfil" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres')
    if (form.password !== form.confirm) return setError('Las contraseñas no coinciden')
    setError(null)
    setSending(true)
    try {
      const { confirm: _confirm, ...body } = form
      await register(body)
      navigate('/perfil', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-brand-800">Crear cuenta de vendedor</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">Publica tus productos y recibe pedidos por WhatsApp.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Nombre de la bodega" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="nombre@correo.cl" required />
        <FormField label="WhatsApp" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="56912345678" hint="Con código de país, sin + ni espacios." required />
        <FormField label="Contraseña" name="password" type="password" value={form.password} onChange={handleChange} required />
        <FormField label="Repite la contraseña" name="confirm" type="password" value={form.confirm} onChange={handleChange} required />
        {error && <StatusMessage type="error">{error}</StatusMessage>}
        <div className="flex gap-3">
          <button disabled={sending} className="flex-1 rounded-md bg-brand-800 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {sending ? 'Creando cuenta...' : 'Registrarme'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="rounded-md border border-slate-300 px-4 text-sm hover:bg-slate-50">
            Volver
          </button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  )
}
