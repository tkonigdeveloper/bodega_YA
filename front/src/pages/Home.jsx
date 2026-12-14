import { Link } from 'react-router-dom'
import { MessageCircle, PackageCheck, Warehouse } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import StatusMessage from '../components/StatusMessage'
import useFetch from '../hooks/useFetch'
import { useCart } from '../context/CartContext'
import { getCatalog } from '../services/bff'

const features = [
  { icon: Warehouse, title: 'Controla tu inventario', text: 'Stock físico, reservado y disponible, con alerta de stock bajo.' },
  { icon: MessageCircle, title: 'Pedidos por WhatsApp', text: 'Tus clientes arman el carrito y te escriben con el pedido listo.' },
  { icon: PackageCheck, title: 'Confirma o cancela', text: 'Al confirmar se descuenta el stock; al cancelar se libera lo reservado.' },
]

export default function Home() {
  const { data: products, loading, error } = useFetch(getCatalog)
  const { addItem } = useCart()

  return (
    <div className="space-y-12">
      <section className="rounded-xl bg-brand-800 px-6 py-14 text-white md:px-12">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-gold">Marketplace de barrio</p>
        <h1 className="max-w-xl text-4xl font-bold leading-tight md:text-5xl">Bienvenido a BodegaYa</h1>
        <p className="mt-4 max-w-xl text-brand-100">
          Compra en las bodegas de tu barrio y envía tu pedido por WhatsApp. Si tienes una bodega, publica tus productos y controla tu stock.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/catalogo" className="rounded-md bg-gold px-5 py-2.5 font-semibold text-brand-900 hover:brightness-110">
            Ver catálogo
          </Link>
          <Link to="/registro" className="rounded-md border border-brand-300 px-5 py-2.5 font-semibold hover:bg-brand-700">
            Quiero vender
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-lg border border-slate-200 bg-white p-5">
            <Icon className="mb-3 h-6 w-6 text-brand-700" />
            <h2 className="font-semibold text-slate-800">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-brand-800">Productos destacados</h2>
          <Link to="/catalogo" className="text-sm font-medium text-brand-600 hover:underline">
            Ver todos
          </Link>
        </div>
        {loading && <StatusMessage />}
        {error && <StatusMessage type="error">{error}</StatusMessage>}
        {products && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addItem} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
