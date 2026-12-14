-- Base de datos para BodegaYa
CREATE DATABASE bodegaya;
\c bodegaya;

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  image_url TEXT NOT NULL DEFAULT '',
  category_id INTEGER NOT NULL REFERENCES categories(id),
  seller_id INTEGER NOT NULL REFERENCES users(id),
  physical_stock INTEGER NOT NULL DEFAULT 0 CHECK (physical_stock >= 0),
  reserved_stock INTEGER NOT NULL DEFAULT 0 CHECK (reserved_stock >= 0),
  min_stock INTEGER NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  seller_id INTEGER NOT NULL REFERENCES users(id),
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED')),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  name VARCHAR(150) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents > 0)
);

CREATE TABLE inventory_movements (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  type VARCHAR(10) NOT NULL CHECK (type IN ('IN', 'OUT', 'ADJUST')),
  quantity INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Datos semilla iniciales
INSERT INTO categories (name) VALUES
  ('Abarrotes'),
  ('Bebidas'),
  ('Limpieza'),
  ('Snacks');

INSERT INTO users (name, email, password, phone) VALUES
  ('Bodega Don Pepe', 'demo@bodegaya.cl', 'demo1234', '56911111111');

INSERT INTO products (name, description, price_cents, image_url, category_id, seller_id, physical_stock, reserved_stock, min_stock) VALUES
  ('Arroz grado 1 (1 kg)', 'Arroz largo delgado, ideal para el día a día.', 149000, '', 1, 1, 40, 0, 10),
  ('Aceite vegetal (1 L)', 'Aceite 100% vegetal para cocinar y freír.', 279000, '', 1, 1, 8, 0, 10),
  ('Fideos spaghetti (400 g)', 'Pasta de sémola de trigo, cocción 8 minutos.', 99000, '', 1, 1, 60, 0, 15),
  ('Bebida cola (3 L)', 'Bebida gaseosa sabor cola, botella retornable.', 249000, '', 2, 1, 24, 0, 6),
  ('Agua mineral (1,6 L)', 'Agua mineral sin gas.', 89000, '', 2, 1, 3, 0, 12),
  ('Detergente líquido (3 L)', 'Detergente para ropa blanca y de color.', 699000, '', 3, 1, 12, 0, 4),
  ('Cloro gel (900 ml)', 'Desinfecta y limpia superficies del hogar.', 189000, '', 3, 1, 15, 0, 5),
  ('Papas fritas (230 g)', 'Papas fritas corte americano, sabor original.', 219000, '', 4, 1, 20, 0, 8);
