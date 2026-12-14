// Muestra el estado de stock con un color distinto según el caso
export default function StockBadge({ available, isLow }) {
  if (available <= 0) {
    return <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700">Agotado</span>
  }
  if (isLow) {
    return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">Quedan {available}</span>
  }
  return <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Stock {available}</span>
}
