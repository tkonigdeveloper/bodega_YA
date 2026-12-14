import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import StockBadge from './StockBadge'
import { formatPrice } from '../utils/format'

// Tarjeta reutilizable de producto: se usa en Home, Catálogo y Perfil
export default function ProductCard({ product, onAdd, showSeller = true }) {
  const soldOut = product.availableStock <= 0

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/producto/${product.id}`}>
        <img src={product.imageUrl} alt={product.name} className="h-40 w-full object-cover" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{product.category?.name}</span>
          <StockBadge available={product.availableStock} isLow={product.isLowStock} />
        </div>
        <Link to={`/producto/${product.id}`} className="font-semibold text-slate-800 hover:text-brand-700">
          {product.name}
        </Link>
        {showSeller && product.seller && <p className="text-sm text-slate-500">Vende: {product.seller.name}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-brand-800">{formatPrice(product.priceCents)}</span>
          {onAdd && (
            <button
              onClick={() => onAdd(product)}
              disabled={soldOut}
              className="flex items-center gap-1 rounded-md bg-brand-800 px-3 py-1.5 text-sm text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <ShoppingCart className="h-4 w-4" /> Agregar
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
