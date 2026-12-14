import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import PageTitle from '../components/PageTitle'
import ProductCard from '../components/ProductCard'
import StatusMessage from '../components/StatusMessage'
import useFetch from '../hooks/useFetch'
import { useCart } from '../context/CartContext'
import { getCatalog } from '../services/bff'

const sorters = {
  name: (a, b) => a.name.localeCompare(b.name),
  priceAsc: (a, b) => a.priceCents - b.priceCents,
  priceDesc: (a, b) => b.priceCents - a.priceCents,
}

export default function Catalog() {
  const { data: products, loading, error } = useFetch(getCatalog)
  const { addItem } = useCart()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name')

  // Las categorías se derivan del propio catálogo
  const categories = useMemo(
    () => [...new Set((products ?? []).map((p) => p.category?.name).filter(Boolean))].sort(),
    [products],
  )

  const visible = useMemo(
    () =>
      (products ?? [])
        .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
        .filter((p) => !category || p.category?.name === category)
        .sort(sorters[sort]),
    [products, search, category, sort],
  )

  return (
    <div>
      <PageTitle title="Catálogo" subtitle="Productos disponibles en las bodegas de BodegaYa" />

      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre..."
            className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none"
          />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="">Todas las categorías</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="name">Nombre (A-Z)</option>
          <option value="priceAsc">Precio: menor a mayor</option>
          <option value="priceDesc">Precio: mayor a menor</option>
        </select>
      </div>

      {loading && <StatusMessage />}
      {error && <StatusMessage type="error">{error}</StatusMessage>}
      {products && visible.length === 0 && <StatusMessage type="empty">No hay productos que coincidan con la búsqueda.</StatusMessage>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={addItem} />
        ))}
      </div>
    </div>
  )
}
