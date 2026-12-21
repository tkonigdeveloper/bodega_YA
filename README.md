# Integrantes del grupo
    *Tomás Konig
    *José Estay
    *Alexis Oyarzun
    
# BodegaYa

Gestor de inventario y marketplace para bodegas de barrio con pedidos por WhatsApp.
Proyecto final del bootcamp (Marketplace).

## Hito 2 · Desarrollo Frontend

Aplicación cliente en `front/` hecha con Vite + React.

### Stack

- React 19 + Vite
- React Router DOM 7 (navegación y rutas privadas)
- Context API (`AuthContext` y `CartContext`)
- Tailwind CSS 4
- Axios (consumo de la API)
- lucide-react (íconos)

### Cómo correrlo

```bash
cd front
npm install
npm run dev
```

Por defecto usa datos de prueba guardados en `localStorage` (`VITE_USE_MOCK=true`), así que no necesita backend.
Para consumir la API real, crea `front/.env` a partir de `front/.env.example` con `VITE_USE_MOCK=false`.

Cuenta de prueba: `demo@bodegaya.cl` / `demo1234`

### Vistas

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Página principal | Pública |
| `/registro` | Registro de vendedor | Pública |
| `/login` | Inicio de sesión | Pública |
| `/catalogo` | Galería de publicaciones (buscar, filtrar, ordenar) | Pública |
| `/producto/:id` | Detalle de la publicación | Pública |
| `/carrito` | Carrito y pedido por WhatsApp | Pública |
| `/perfil` | Mi perfil y mis publicaciones | Privada |
| `/publicar` | Formulario para crear una publicación | Privada |
| `/pedidos` | Pedidos por estado (confirmar / cancelar) | Privada |
| `/inventario` | Stock físico, reservado, disponible y movimientos | Privada |

Las rutas privadas están protegidas con `PrivateRoute`: sin sesión redirigen a `/login` y, al ingresar, vuelven a la vista que se intentó abrir.

### Estructura

```
front/src
├── components/   Navbar, Footer, Layout, PrivateRoute, ProductCard, StockBadge, FormField, StatusMessage, PageTitle
├── context/      AuthContext (sesión) y CartContext (carrito + total)
├── hooks/        useFetch (carga de datos con loading / error)
├── pages/        Una página por vista
├── services/     bff.js (una función por endpoint), api.js (axios), mock.js, session.js
└── utils/        format.js (precios CLP y fechas)
```

### Consumo de datos

Las páginas solo llaman a `services/bff.js`, que tiene una función por endpoint del contrato (`docs/contrato-api.md`).
Con `VITE_USE_MOCK=true` responde el mock con la misma forma que la API; con `false` usa axios contra `VITE_API_URL` y envía el token en `Authorization: Bearer <token>`.

## Hito 3 · Desarrollo Backend

API REST en `back/` hecha con Express y PostgreSQL (`pg`).

### Cómo correrlo

```bash
psql -U postgres -f back/script.sql
cd back
npm install
cp .env.example .env
npm run dev
```

### Rutas privadas

Las rutas privadas usan el middleware `verificarToken` (`middlewares/auth.js`), que valida el header `Authorization: Bearer <token>` y deja el vendedor en `req.user`. Login y registro validan sus campos con los middlewares de `middlewares/validaciones.js`.

### Tests

Con la base de datos creada desde `script.sql`:

```bash
npm test
```
