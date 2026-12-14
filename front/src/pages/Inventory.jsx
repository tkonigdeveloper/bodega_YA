import { useState } from 'react'
import FormField from '../components/FormField'
import PageTitle from '../components/PageTitle'
import StatusMessage from '../components/StatusMessage'
import StockBadge from '../components/StockBadge'
import useFetch from '../hooks/useFetch'
import { createMovement, getInventory } from '../services/bff'

const initialForm = { productId: '', type: 'IN', quantity: '', note: '' }

const typeOptions = [
  { value: 'IN', label: 'Entrada (IN)' },
  { value: 'ADJUST', label: 'Ajuste (ADJUST)' },
]

export default function Inventory() {
  const { data: rows, loading, error, reload } = useFetch(getInventory)
  const [form, setForm] = useState(initialForm)
  const [message, setMessage] = useState(null)
  const [sending, setSending] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    setSending(true)
    try {
      await createMovement({
        productId: Number(form.productId),
        type: form.type,
        quantity: Number(form.quantity),
        note: form.note.trim(),
      })
      setForm(initialForm)
      setMessage({ type: 'success', text: 'Movimiento registrado' })
      await reload()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSending(false)
    }
  }

  const lowCount = rows?.filter((r) => r.isLowStock).length ?? 0

  return (
    <div>
      <PageTitle title="Inventario" subtitle="Disponible = físico − reservado">
        {lowCount > 0 && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700">{lowCount} con stock bajo</span>
        )}
      </PageTitle>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          {loading && <div className="p-4"><StatusMessage /></div>}
          {error && <div className="p-4"><StatusMessage type="error">{error}</StatusMessage></div>}
          {rows && (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 text-right font-medium">Físico</th>
                  <th className="px-4 py-3 text-right font-medium">Reservado</th>
                  <th className="px-4 py-3 text-right font-medium">Mínimo</th>
                  <th className="px-4 py-3 font-medium">Disponible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.productId} className={row.isLowStock ? 'bg-amber-50/50' : ''}>
                    <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
                    <td className="px-4 py-3 text-right">{row.physicalStock}</td>
                    <td className="px-4 py-3 text-right">{row.reservedStock}</td>
                    <td className="px-4 py-3 text-right">{row.minStock}</td>
                    <td className="px-4 py-3">
                      <StockBadge available={row.availableStock} isLow={row.isLowStock} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-brand-800">Registrar movimiento</h2>
          <FormField
            label="Producto"
            name="productId"
            as="select"
            options={(rows ?? []).map((r) => ({ value: r.productId, label: r.name }))}
            value={form.productId}
            onChange={handleChange}
            required
          />
          <FormField label="Tipo" name="type" as="select" options={typeOptions} value={form.type} onChange={handleChange} required />
          <FormField
            label="Cantidad"
            name="quantity"
            type="number"
            value={form.quantity}
            onChange={handleChange}
            hint={form.type === 'ADJUST' ? 'Usa negativo para descontar (merma, pérdida).' : 'Unidades que ingresan.'}
            required
          />
          <FormField label="Nota" name="note" value={form.note} onChange={handleChange} placeholder="Opcional" />
          {message && <StatusMessage type={message.type}>{message.text}</StatusMessage>}
          <button disabled={sending} className="w-full rounded-md bg-brand-800 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {sending ? 'Guardando...' : 'Guardar movimiento'}
          </button>
        </form>
      </div>
    </div>
  )
}
