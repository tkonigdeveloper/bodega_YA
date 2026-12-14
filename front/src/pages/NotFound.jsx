import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl font-bold text-brand-200">404</p>
      <h1 className="mt-4 text-xl font-semibold text-brand-800">Página no encontrada</h1>
      <Link to="/" className="mt-6 inline-block rounded-md bg-brand-800 px-5 py-2 text-white hover:bg-brand-700">
        Volver al inicio
      </Link>
    </div>
  )
}
