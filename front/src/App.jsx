import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Catalog from './pages/Catalog'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Profile from './pages/Profile'
import NewProduct from './pages/NewProduct'
import Orders from './pages/Orders'
import Inventory from './pages/Inventory'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Vistas públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/catalogo" element={<Catalog />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/carrito" element={<Cart />} />

        {/* Vistas privadas: requieren sesión */}
        <Route element={<PrivateRoute />}>
          <Route path="/perfil" element={<Profile />} />
          <Route path="/publicar" element={<NewProduct />} />
          <Route path="/pedidos" element={<Orders />} />
          <Route path="/inventario" element={<Inventory />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
