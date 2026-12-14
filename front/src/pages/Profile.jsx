import { Link } from 'react-router-dom'
import { Mail, Phone, Plus } from 'lucide-react'
import PageTitle from '../components/PageTitle'
import ProductCard from '../components/ProductCard'
import StatusMessage from '../components/StatusMessage'
import useFetch from '../hooks/useFetch'
import { getProfile } from '../services/bff'

export default function Profile() {
  const { data, loading, error } = useFetch(getProfile)

  if (loading) return <StatusMessage />
  if (error) return <StatusMessage type="error">{error}</StatusMessage>

  const { user, products } = data

  return (
    <div>
      <PageTitle title={`Hola, ${user.name}`} subtitle="Este es tu perfil de vendedor">
        <Link to="/publicar" className="flex items-center gap-1 rounded-md bg-brand-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" /> Nueva publicación
        </Link>
      </PageTitle>

      <div className="mb-8 flex flex-wrap gap-6 rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">
        <span className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-brand-600" /> {user.email}
        </span>
        <span className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-brand-600" /> +{user.phone}
        </span>
      </div>

      <h2 className="mb-4 text-lg font-bold text-brand-800">Mis publicaciones ({products.length})</h2>
      {products.length === 0 ? (
        <StatusMessage type="empty">Aún no tienes publicaciones.</StatusMessage>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} showSeller={false} />
          ))}
        </div>
      )}
    </div>
  )
}
