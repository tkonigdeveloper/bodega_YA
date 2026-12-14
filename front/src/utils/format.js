const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

// El contrato maneja precios en centavos
export const formatPrice = (cents) => clp.format(Math.round(cents / 100))

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })
