# Contrato API · BodegaYa

Base: `http://localhost:3000` · JSON · Rutas privadas con `Authorization: Bearer <token>`.
Precios en centavos (CLP × 100). Disponible = `physical_stock − reserved_stock`.

| Método | Ruta | Acceso | Qué hace |
|---|---|---|---|
| POST | /bff/auth/register | Pública | Registrar vendedor |
| POST | /bff/auth/login | Pública | Login → `{ token, user }` |
| GET | /bff/catalog | Pública | Productos activos con `availableStock`, `isLowStock` |
| GET | /bff/catalog/:id | Pública | Detalle de producto |
| POST | /bff/orders/quote | Pública | Total del carrito sin reservar |
| POST | /bff/orders/whatsapp | Pública | Crea pedido PENDING, reserva stock, devuelve `whatsappUrl` |
| GET | /bff/profile | Privada | Usuario + sus publicaciones |
| POST | /bff/products | Privada | Crear publicación |
| GET | /bff/orders?status=PENDING | Privada | Pedidos por estado |
| PATCH | /bff/orders/:id/confirm | Privada | Confirma: baja físico y reservado, movimiento OUT |
| PATCH | /bff/orders/:id/cancel | Privada | Cancela: libera reservado |
| GET | /bff/inventory | Privada | Físico, reservado, disponible, alerta |
| POST | /bff/inventory/movements | Privada | Entrada (IN) o ajuste (ADJUST) |

Extra del back: `GET /bff/categories`.

Errores: 400 inválido · 401 sin sesión · 404 no existe · 409 sin stock.

## Formas de datos usadas por el front

```js
// POST /bff/auth/register  body
{ name, email, password, phone }          // phone = WhatsApp del vendedor
// POST /bff/auth/login  body → respuesta
{ email, password } → { token, user: { id, name, email, phone } }

// Producto (catálogo)
{ id, name, description, priceCents, imageUrl, category: { id, name },
  seller: { id, name }, availableStock, isLowStock }

// POST /bff/orders/quote  body → respuesta
{ items: [{ productId, quantity }] } → { items: [{ productId, name, quantity, unitPriceCents, subtotalCents }], totalCents }

// POST /bff/orders/whatsapp  body → respuesta
{ customerName, customerPhone, items: [{ productId, quantity }] } → { order: { id, status, totalCents }, whatsappUrl }

// POST /bff/products  body
{ name, description, priceCents, imageUrl, categoryId, physicalStock, minStock }

// Pedido
{ id, customerName, customerPhone, status: 'PENDING'|'CONFIRMED'|'CANCELLED', totalCents, createdAt,
  items: [{ productId, name, quantity, unitPriceCents }] }

// Inventario (fila)
{ productId, name, physicalStock, reservedStock, availableStock, minStock, isLowStock }

// POST /bff/inventory/movements  body
{ productId, type: 'IN'|'ADJUST', quantity, note }
```
