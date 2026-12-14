import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import StatusMessage from '../components/StatusMessage'
import StockBadge from '../components/StockBadge'
import useFetch from '../hooks/useFetch'
import { useCart } from '../context/CartContext'
import { getProduct } from '../services/bff'
import { formatPrice } from '../utils/format'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { data: product, loading, error } = useFetch(() => getProduct(id), [id])
  const [quantity, setQuantity] = useState(1)

  if (loading) return <StatusMessage />
  if (error) return <StatusMessage type="error">{error}</StatusMessage>

  const soldOut = product.availableStock <= 0

  const handleAdd = () => {
    addItem(product, quantity)
    navigate('/carrito')
  }

  return (
    <div>
      <Link to="/catalogo" className="mb-6 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Volver al catálogo
      </Link>

      <div className="grid gap-8 rounded-lg border border-slate-200 bg-white p-6 md:grid-cols-2">
        <img src={product.imageUrl} alt={product.name} className="w-full rounded-md object-cover" />

        <div className="flex flex-col gap-4">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{product.category?.name}</span>
          <h1 className="text-3xl font-bold text-brand-800">{product.name}</h1>
          <p className="text-slate-600">{product.description}</p>
          <p className="text-sm text-slate-500">Vende: {product.seller?.name}</p>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-brand-800">{formatPrice(product.priceCents)}</span>
            <StockBadge available={product.availableStock} isLow={product.isLowStock} />
          </div>

          {!soldOut && (
            <div className="mt-2 flex items-center gap-3">
              <label className="text-sm text-slate-600" htmlFor="qty">
                Cantidad
              </label>
              <input
                id="qty"
                type="number"
                min="1"
                max={product.availableStock}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value), product.availableStock)))}
                className="w-20 rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <button
            onClick={handleAdd}
            disabled={soldOut}
            className="mt-2 flex items-center justify-center gap-2 rounded-md bg-brand-800 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-5 w-5" /> {soldOut ? 'Agotado' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </div>
  )
}
