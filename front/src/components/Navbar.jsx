import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Menu, ShoppingCart, Store, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const publicLinks = [{ to: '/catalogo', label: 'Catálogo' }]

const privateLinks = [
  { to: '/perfil', label: 'Mi perfil' },
  { to: '/pedidos', label: 'Pedidos' },
  { to: '/inventario', label: 'Inventario' },
]

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-brand-900 text-white' : 'text-brand-100 hover:bg-brand-700 hover:text-white'
  }`

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const links = isAuthenticated ? [...publicLinks, ...privateLinks] : publicLinks

  const handleLogout = () => {
    setOpen(false)
    navigate('/')
    logout()
  }

  return (
    <header className="border-b-2 border-gold bg-brand-800 text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
          <Store className="h-6 w-6 text-gold" />
          BodegaYa
        </Link>

        <div className={`${open ? 'flex' : 'hidden'} absolute left-0 top-14 z-10 w-full flex-col gap-1 bg-brand-800 p-4 md:static md:flex md:w-auto md:flex-row md:items-center md:p-0`}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <button onClick={handleLogout} className="flex items-center gap-1 rounded-md px-3 py-2 text-sm text-brand-100 hover:bg-brand-700 hover:text-white">
              <LogOut className="h-4 w-4" /> Salir ({user.name})
            </button>
          ) : (
            <>
              <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>
                Iniciar sesión
              </NavLink>
              <Link to="/registro" onClick={() => setOpen(false)} className="rounded-md bg-gold px-3 py-2 text-sm font-semibold text-brand-900 hover:brightness-110">
                Regístrate
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link to="/carrito" className="relative rounded-md p-2 hover:bg-brand-700" aria-label="Carrito">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-gold px-1.5 text-xs font-bold text-brand-900">{count}</span>
            )}
          </Link>
          <button className="rounded-md p-2 hover:bg-brand-700 md:hidden" onClick={() => setOpen(!open)} aria-label="Menú">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
    </header>
  )
}
