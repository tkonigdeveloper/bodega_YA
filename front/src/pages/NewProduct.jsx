import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import PageTitle from '../components/PageTitle'
import StatusMessage from '../components/StatusMessage'
import useFetch from '../hooks/useFetch'
import { createProduct, getCatalog } from '../services/bff'

const initialForm = { name: '', description: '', price: '', imageUrl: '', categoryId: '', physicalStock: '', minStock: '' }

export default function NewProduct() {
  const navigate = useNavigate()
  const { data: catalog } = useFetch(getCatalog)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)

  // Categorías derivadas del catálogo
  const categoryOptions = useMemo(() => {
    const map = new Map((catalog ?? []).filter((p) => p.category).map((p) => [p.category.id, p.category.name]))
    return [...map].map(([value, label]) => ({ value, label }))
  }, [catalog])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSending(true)
    try {
      await createProduct({
        name: form.name.trim(),
        description: form.description.trim(),
        priceCents: Math.round(Number(form.price) * 100),
        imageUrl: form.imageUrl.trim(),
        categoryId: Number(form.categoryId),
        physicalStock: Number(form.physicalStock) || 0,
        minStock: Number(form.minStock) || 0,
      })
      navigate('/perfil')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Nueva publicación" subtitle="Agrega un producto a tu bodega" />

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <FormField label="Nombre del producto" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="Descripción" name="description" as="textarea" value={form.description} onChange={handleChange} />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Precio (CLP)" name="price" type="number" min="1" value={form.price} onChange={handleChange} required />
          <FormField label="Categoría" name="categoryId" as="select" options={categoryOptions} value={form.categoryId} onChange={handleChange} required />
          <FormField label="Stock inicial" name="physicalStock" type="number" min="0" value={form.physicalStock} onChange={handleChange} />
          <FormField label="Stock mínimo" name="minStock" type="number" min="0" value={form.minStock} onChange={handleChange} hint="Bajo este valor se muestra la alerta." />
        </div>
        <FormField label="URL de la imagen" name="imageUrl" type="url" value={form.imageUrl} onChange={handleChange} placeholder="https://..." hint="Opcional." />
        {error && <StatusMessage type="error">{error}</StatusMessage>}
        <div className="flex gap-3">
          <button disabled={sending} className="flex-1 rounded-md bg-brand-800 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {sending ? 'Publicando...' : 'Publicar'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="rounded-md border border-slate-300 px-4 text-sm hover:bg-slate-50">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
