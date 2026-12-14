import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Trash2 } from 'lucide-react'
import FormField from '../components/FormField'
import PageTitle from '../components/PageTitle'
import StatusMessage from '../components/StatusMessage'
import { useCart } from '../context/CartContext'
import { createWhatsappOrder } from '../services/bff'
import { formatPrice } from '../utils/format'

export default function Cart() {
  const { items, quote, updateQuantity, removeItem, clearCart } = useCart()
  const [customer, setCustomer] = useState({ customerName: '', customerPhone: '' })
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [order, setOrder] = useState(null)

  const handleChange = (e) => setCustomer({ ...customer, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSending(true)
    try {
      const data = await createWhatsappOrder({
        ...customer,
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      })
      setOrder(data)
      clearCart()
      window.open(data.whatsappUrl, '_blank')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  if (order) {
    return (
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <StatusMessage type="success">Pedido #{order.order.id} creado. El vendedor lo confirmará por WhatsApp.</StatusMessage>
        <a href={order.whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700">
          <MessageCircle className="h-5 w-5" /> Abrir WhatsApp
        </a>
        <p>
          <Link to="/catalogo" className="text-sm text-brand-600 hover:underline">
            Seguir comprando
          </Link>
        </p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div>
        <PageTitle title="Carrito" />
        <StatusMessage type="empty">
          Tu carrito está vacío.{' '}
          <Link to="/catalogo" className="font-medium text-brand-600 hover:underline">
            Ir al catálogo
          </Link>
        </StatusMessage>
      </div>
    )
  }

  return (
    <div>
      <PageTitle title="Carrito" subtitle="Revisa tu pedido y envíalo por WhatsApp" />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 p-4">
              <img src={item.imageUrl} alt={item.name} className="h-16 w-16 rounded object-cover" />
              <div className="flex-1">
                <p className="font-medium text-slate-800">{item.name}</p>
                <p className="text-sm text-slate-500">{formatPrice(item.priceCents)} c/u</p>
              </div>
              <input
                type="number"
                min="1"
                max={item.availableStock}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm"
              />
              <span className="w-24 text-right font-semibold">{formatPrice(item.priceCents * item.quantity)}</span>
              <button onClick={() => removeItem(item.productId)} className="text-slate-400 hover:text-rose-600" aria-label="Quitar">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-slate-600">Total</span>
            <span className="text-2xl font-bold text-brand-800">{quote.loading ? '...' : formatPrice(quote.totalCents)}</span>
          </div>
          {quote.error && <StatusMessage type="error">{quote.error}</StatusMessage>}
          <FormField label="Tu nombre" name="customerName" value={customer.customerName} onChange={handleChange} required />
          <FormField label="Tu teléfono" name="customerPhone" type="tel" value={customer.customerPhone} onChange={handleChange} placeholder="56912345678" required />
          {error && <StatusMessage type="error">{error}</StatusMessage>}
          <button
            disabled={sending || Boolean(quote.error)}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <MessageCircle className="h-5 w-5" /> {sending ? 'Enviando...' : 'Pedir por WhatsApp'}
          </button>
          <p className="text-xs text-slate-500">El stock queda reservado hasta que el vendedor confirme o cancele el pedido.</p>
        </form>
      </div>
    </div>
  )
}
