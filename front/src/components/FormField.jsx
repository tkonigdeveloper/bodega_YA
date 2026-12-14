// Campo de formulario reutilizable: renderiza input, textarea o select según "as"
export default function FormField({ label, name, as = 'input', options = [], hint, ...props }) {
  const base = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100'

  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {as === 'textarea' && <textarea name={name} rows={3} className={base} {...props} />}
      {as === 'select' && (
        <select name={name} className={base} {...props}>
          <option value="">Selecciona...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
      {as === 'input' && <input name={name} className={base} {...props} />}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}
