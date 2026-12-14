// Mock en localStorage con la misma forma de respuesta que el contrato API.
// Se activa con VITE_USE_MOCK=true (valor por defecto).
import { getToken } from './session'

const DB_KEY = 'bodegaya_mock_db'

// Imagen de relleno generada localmente (no depende de internet)
const img = (text) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#1f3a5f"/><rect y="392" width="600" height="8" fill="#c9a227"/><text x="300" y="215" font-family="sans-serif" font-size="40" fill="#ffffff" text-anchor="middle">${text}</text></svg>`,
  )}`

const seed = () => ({
  categories: [
    { id: 1, name: 'Abarrotes' },
    { id: 2, name: 'Bebidas' },
    { id: 3, name: 'Limpieza' },
    { id: 4, name: 'Snacks' },
  ],
  users: [
    { id: 1, name: 'Bodega Don Pepe', email: 'demo@bodegaya.cl', password: 'demo1234', phone: '56911111111' },
  ],
  products: [
    { id: 1, name: 'Arroz grado 1 (1 kg)', description: 'Arroz largo delgado, ideal para el día a día.', priceCents: 149000, categoryId: 1, physicalStock: 40, minStock: 10 },
    { id: 2, name: 'Aceite vegetal (1 L)', description: 'Aceite 100% vegetal para cocinar y freír.', priceCents: 279000, categoryId: 1, physicalStock: 8, minStock: 10 },
    { id: 3, name: 'Fideos spaghetti (400 g)', description: 'Pasta de sémola de trigo, cocción 8 minutos.', priceCents: 99000, categoryId: 1, physicalStock: 60, minStock: 15 },
    { id: 4, name: 'Bebida cola (3 L)', description: 'Bebida gaseosa sabor cola, botella retornable.', priceCents: 249000, categoryId: 2, physicalStock: 24, minStock: 6 },
    { id: 5, name: 'Agua mineral (1,6 L)', description: 'Agua mineral sin gas.', priceCents: 89000, categoryId: 2, physicalStock: 3, minStock: 12 },
    { id: 6, name: 'Detergente líquido (3 L)', description: 'Detergente para ropa blanca y de color.', priceCents: 699000, categoryId: 3, physicalStock: 12, minStock: 4 },
    { id: 7, name: 'Cloro gel (900 ml)', description: 'Desinfecta y limpia superficies del hogar.', priceCents: 189000, categoryId: 3, physicalStock: 15, minStock: 5 },
    { id: 8, name: 'Papas fritas (230 g)', description: 'Papas fritas corte americano, sabor original.', priceCents: 219000, categoryId: 4, physicalStock: 20, minStock: 8 },
  ].map((p) => ({ ...p, imageUrl: img(p.name.split(' (')[0]), sellerId: 1, reservedStock: 0, active: true })),
  orders: [],
  movements: [],
})

const load = () => {
  const raw = localStorage.getItem(DB_KEY)
  if (raw) return JSON.parse(raw)
  const db = seed()
  save(db)
  return db
}

const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db))

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const fail = (status, message) => {
  throw Object.assign(new Error(message), { status })
}

const nextId = (list) => list.reduce((max, item) => Math.max(max, item.id), 0) + 1

const publicUser = ({ id, name, email, phone }) => ({ id, name, email, phone })

const available = (p) => p.physicalStock - p.reservedStock

const toCatalogItem = (db, p) => {
  const category = db.categories.find((c) => c.id === p.categoryId)
  const seller = db.users.find((u) => u.id === p.sellerId)
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    priceCents: p.priceCents,
    imageUrl: p.imageUrl,
    category: category ? { id: category.id, name: category.name } : null,
    seller: seller ? { id: seller.id, name: seller.name } : null,
    availableStock: available(p),
    isLowStock: available(p) <= p.minStock,
  }
}

const currentUser = (db) => {
  const token = getToken()
  const id = Number(token?.replace('mock-token-', ''))
  const user = db.users.find((u) => u.id === id)
  if (!user) fail(401, 'Debes iniciar sesión')
  return user
}

const findProduct = (db, id) => {
  const product = db.products.find((p) => p.id === Number(id) && p.active)
  if (!product) fail(404, 'El producto no existe')
  return product
}

const validateItems = (db, items) => {
  if (!Array.isArray(items) || items.length === 0) fail(400, 'El carrito está vacío')
  return items.map(({ productId, quantity }) => {
    const product = findProduct(db, productId)
    if (!Number.isInteger(quantity) || quantity < 1) fail(400, 'Cantidad inválida')
    if (quantity > available(product)) fail(409, `Sin stock suficiente de ${product.name}`)
    return { product, quantity }
  })
}

// POST /bff/auth/register
export const register = async ({ name, email, password, phone }) => {
  await delay()
  const db = load()
  if (!name || !email || !password || !phone) fail(400, 'Todos los campos son obligatorios')
  if (db.users.some((u) => u.email === email)) fail(400, 'El email ya está registrado')
  const user = { id: nextId(db.users), name, email, password, phone }
  db.users.push(user)
  save(db)
  return { user: publicUser(user) }
}

// POST /bff/auth/login
export const login = async ({ email, password }) => {
  await delay()
  const db = load()
  const user = db.users.find((u) => u.email === email && u.password === password)
  if (!user) fail(401, 'Email o contraseña incorrectos')
  return { token: `mock-token-${user.id}`, user: publicUser(user) }
}

// GET /bff/catalog
export const getCatalog = async () => {
  await delay()
  const db = load()
  return db.products.filter((p) => p.active).map((p) => toCatalogItem(db, p))
}

// GET /bff/catalog/:id
export const getProduct = async (id) => {
  await delay()
  const db = load()
  return toCatalogItem(db, findProduct(db, id))
}

// POST /bff/orders/quote
export const quoteOrder = async ({ items }) => {
  await delay(150)
  const db = load()
  const lines = validateItems(db, items).map(({ product, quantity }) => ({
    productId: product.id,
    name: product.name,
    quantity,
    unitPriceCents: product.priceCents,
    subtotalCents: product.priceCents * quantity,
  }))
  return { items: lines, totalCents: lines.reduce((sum, l) => sum + l.subtotalCents, 0) }
}

// POST /bff/orders/whatsapp
export const createWhatsappOrder = async ({ customerName, customerPhone, items }) => {
  await delay()
  const db = load()
  if (!customerName || !customerPhone) fail(400, 'Nombre y teléfono son obligatorios')
  const lines = validateItems(db, items)
  lines.forEach(({ product, quantity }) => {
    product.reservedStock += quantity
  })
  const seller = db.users.find((u) => u.id === lines[0].product.sellerId)
  const order = {
    id: nextId(db.orders),
    sellerId: seller.id,
    customerName,
    customerPhone,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
    items: lines.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      quantity,
      unitPriceCents: product.priceCents,
    })),
  }
  order.totalCents = order.items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0)
  db.orders.push(order)
  save(db)

  const detail = order.items.map((i) => `- ${i.quantity} x ${i.name}`).join('\n')
  const text = `Hola, soy ${customerName}. Quiero confirmar el pedido #${order.id}:\n${detail}\nTotal: $${(order.totalCents / 100).toLocaleString('es-CL')}`
  return {
    order: { id: order.id, status: order.status, totalCents: order.totalCents },
    whatsappUrl: `https://wa.me/${seller.phone}?text=${encodeURIComponent(text)}`,
  }
}

// GET /bff/profile
export const getProfile = async () => {
  await delay()
  const db = load()
  const user = currentUser(db)
  const products = db.products.filter((p) => p.sellerId === user.id && p.active).map((p) => toCatalogItem(db, p))
  return { user: publicUser(user), products }
}

// POST /bff/products
export const createProduct = async (body) => {
  await delay()
  const db = load()
  const user = currentUser(db)
  const { name, description, priceCents, imageUrl, categoryId, physicalStock, minStock } = body
  if (!name || !priceCents || priceCents <= 0 || !categoryId) fail(400, 'Nombre, precio y categoría son obligatorios')
  if (physicalStock < 0 || minStock < 0) fail(400, 'El stock no puede ser negativo')
  const product = {
    id: nextId(db.products),
    name,
    description: description || '',
    priceCents,
    imageUrl: imageUrl || img(name),
    categoryId: Number(categoryId),
    sellerId: user.id,
    physicalStock: physicalStock || 0,
    reservedStock: 0,
    minStock: minStock || 0,
    active: true,
  }
  db.products.push(product)
  if (product.physicalStock > 0) {
    db.movements.push({ id: nextId(db.movements), productId: product.id, type: 'IN', quantity: product.physicalStock, note: 'Stock inicial' })
  }
  save(db)
  return toCatalogItem(db, product)
}

// GET /bff/orders?status=
export const getOrders = async (status) => {
  await delay()
  const db = load()
  const user = currentUser(db)
  return db.orders
    .filter((o) => o.sellerId === user.id && (!status || o.status === status))
    .sort((a, b) => b.id - a.id)
    .map(({ sellerId: _sellerId, ...order }) => order)
}

const changeOrder = (id, status, apply) => {
  const db = load()
  const user = currentUser(db)
  const order = db.orders.find((o) => o.id === Number(id) && o.sellerId === user.id)
  if (!order) fail(404, 'El pedido no existe')
  if (order.status !== 'PENDING') fail(400, 'Solo se pueden modificar pedidos pendientes')
  order.items.forEach((item) => apply(db, db.products.find((p) => p.id === item.productId), item))
  order.status = status
  save(db)
  return { id: order.id, status }
}

// PATCH /bff/orders/:id/confirm
export const confirmOrder = async (id) => {
  await delay()
  return changeOrder(id, 'CONFIRMED', (db, product, item) => {
    product.physicalStock -= item.quantity
    product.reservedStock -= item.quantity
    db.movements.push({ id: nextId(db.movements), productId: product.id, type: 'OUT', quantity: item.quantity, note: `Pedido #${id}` })
  })
}

// PATCH /bff/orders/:id/cancel
export const cancelOrder = async (id) => {
  await delay()
  return changeOrder(id, 'CANCELLED', (_db, product, item) => {
    product.reservedStock -= item.quantity
  })
}

// GET /bff/inventory
export const getInventory = async () => {
  await delay()
  const db = load()
  const user = currentUser(db)
  return db.products
    .filter((p) => p.sellerId === user.id && p.active)
    .map((p) => ({
      productId: p.id,
      name: p.name,
      physicalStock: p.physicalStock,
      reservedStock: p.reservedStock,
      availableStock: available(p),
      minStock: p.minStock,
      isLowStock: available(p) <= p.minStock,
    }))
}

// POST /bff/inventory/movements
export const createMovement = async ({ productId, type, quantity, note }) => {
  await delay()
  const db = load()
  const user = currentUser(db)
  const product = findProduct(db, productId)
  if (product.sellerId !== user.id) fail(404, 'El producto no existe')
  if (!['IN', 'ADJUST'].includes(type)) fail(400, 'Tipo de movimiento inválido')
  if (!Number.isInteger(quantity) || quantity === 0 || (type === 'IN' && quantity < 0)) fail(400, 'Cantidad inválida')
  const newStock = product.physicalStock + quantity
  if (newStock < product.reservedStock) fail(409, 'El stock físico no puede quedar bajo lo reservado')
  product.physicalStock = newStock
  const movement = { id: nextId(db.movements), productId: product.id, type, quantity, note: note || '' }
  db.movements.push(movement)
  save(db)
  return movement
}
