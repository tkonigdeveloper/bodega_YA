import { createContext, useContext, useEffect, useState } from 'react'
import { quoteOrder } from '../services/bff'

const CART_KEY = 'bodegaya_cart'
const CartContext = createContext(null)

const readCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) ?? []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)
  const [quote, setQuote] = useState({ totalCents: 0, loading: false, error: null })

  // Guarda el carrito y recalcula el total con POST /bff/orders/quote
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
    if (items.length === 0) {
      setQuote({ totalCents: 0, loading: false, error: null })
      return
    }
    let active = true
    setQuote((q) => ({ ...q, loading: true, error: null }))
    quoteOrder({ items: items.map(({ productId, quantity }) => ({ productId, quantity })) })
      .then((data) => active && setQuote({ totalCents: data.totalCents, loading: false, error: null }))
      .catch((err) => active && setQuote({ totalCents: 0, loading: false, error: err.message }))
    return () => {
      active = false
    }
  }, [items])

  const addItem = (product, quantity = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.productId === product.id)
      if (found) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: Math.min(i.quantity + quantity, product.availableStock) } : i,
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          priceCents: product.priceCents,
          availableStock: product.availableStock,
          quantity,
        },
      ]
    })
  }

  const updateQuantity = (productId, quantity) =>
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(quantity, i.availableStock)) } : i)),
    )

  const removeItem = (productId) => setItems((prev) => prev.filter((i) => i.productId !== productId))

  const clearCart = () => setItems([])

  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, count, quote, addItem, updateQuantity, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
