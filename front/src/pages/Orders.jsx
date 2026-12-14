import { useState } from 'react'
import { Check, X } from 'lucide-react'
import PageTitle from '../components/PageTitle'
import StatusMessage from '../components/StatusMessage'
import useFetch from '../hooks/useFetch'
import { cancelOrder, confirmOrder, getOrders } from '../services/bff'
import { formatDate, formatPrice } from '../utils/format'

const tabs = [
  { status: 'PENDING', label: 'Pendientes' },
  { status: 'CONFIRMED', label: 'Confirmados' },
  { status: 'CANCELLED', label: 'Cancelados' },
]

export default function Orders() {
  const [status, setStatus] = useState('PENDING')
  const { data: orders, loading, error, reload } = useFetch(() => getOrders(status), [status])
  const [actionError, setActionError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const runAction = async (action, id) => {
    setActionError(null)
    setBusyId(id)
    try {
      await action(id)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageTitle title="Pedidos" subtitle="Pedidos recibidos por WhatsApp" />

      <div className="mb-6 flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.status}
            onClick={() => setStatus(tab.status)}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              status === tab.status ? 'bg-brand-800 text-white' : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {actionError && <div className="mb-4"><StatusMessage type="error">{actionError}</StatusMessage></div>}
      {loading && <StatusMessage />}
      {error && <StatusMessage type="error">{error}</StatusMessage>}
      {orders && orders.length === 0 && <StatusMessage type="empty">No hay pedidos en este estado.</StatusMessage>}

      <div className="space-y-4">
        {orders?.map((order) => (
          <article key={order.id} className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-slate-800">Pedido #{order.id}</h2>
                <p className="text-sm text-slate-500">
                  {order.customerName} · +{order.customerPhone} · {formatDate(order.createdAt)}
                </p>
              </div>
              <span className="text-lg font-bold text-brand-800">{formatPrice(order.totalCents)}</span>
            </div>
            <ul className="mt-3 text-sm text-slate-600">
              {order.items.map((item) => (
                <li key={item.productId}>
                  {item.quantity} × {item.name}
                </li>
              ))}
            </ul>
            {order.status === 'PENDING' && (
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => runAction(confirmOrder, order.id)}
                  disabled={busyId === order.id}
                  className="flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Check className="h-4 w-4" /> Confirmar
                </button>
                <button
                  onClick={() => runAction(cancelOrder, order.id)}
                  disabled={busyId === order.id}
                  className="flex items-center gap-1 rounded-md border border-rose-300 px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                >
                  <X className="h-4 w-4" /> Cancelar
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
