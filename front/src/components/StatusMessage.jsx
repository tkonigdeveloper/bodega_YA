import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

const styles = {
  loading: { icon: Loader2, className: 'text-slate-500', spin: true },
  error: { icon: AlertCircle, className: 'bg-rose-50 text-rose-700 border border-rose-200' },
  success: { icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  empty: { icon: AlertCircle, className: 'bg-slate-100 text-slate-600' },
}

// Mensaje reutilizable para carga, error, éxito o listas vacías
export default function StatusMessage({ type = 'loading', children }) {
  const { icon: Icon, className, spin } = styles[type]
  return (
    <div className={`flex items-center gap-2 rounded-md px-4 py-3 text-sm ${className}`}>
      <Icon className={`h-4 w-4 shrink-0 ${spin ? 'animate-spin' : ''}`} />
      <span>{children ?? 'Cargando...'}</span>
    </div>
  )
}
