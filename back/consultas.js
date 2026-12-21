require('dotenv').config({ quiet: true });
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || 'bodegaya',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  allowExitOnIdle: true,
});

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const formatProductRow = (row) => {
  const availableStock = row.physical_stock - row.reserved_stock;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    imageUrl: row.image_url,
    category: row.category_id
      ? { id: row.category_id, name: row.category_name }
      : null,
    seller: row.seller_id
      ? { id: row.seller_id, name: row.seller_name }
      : null,
    availableStock,
    isLowStock: availableStock <= row.min_stock,
  };
};

const BASE_PRODUCT_SELECT = `
  SELECT
    p.id,
    p.name,
    p.description,
    p.price_cents,
    p.image_url,
    p.physical_stock,
    p.reserved_stock,
    p.min_stock,
    p.category_id,
    c.name AS category_name,
    p.seller_id,
    u.name AS seller_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
  JOIN users u ON u.id = p.seller_id
`;

const getCategories = async () => {
  const { rows } = await pool.query('SELECT id, name FROM categories ORDER BY id ASC');
  return rows;
};

const getCatalog = async () => {
  const { rows } = await pool.query(
    `${BASE_PRODUCT_SELECT} WHERE p.active = TRUE ORDER BY p.id ASC`,
  );
  return rows.map(formatProductRow);
};

const getProductById = async (id) => {
  const { rows } = await pool.query(
    `${BASE_PRODUCT_SELECT} WHERE p.id = $1 AND p.active = TRUE`,
    [id],
  );
  if (rows.length === 0) throw createHttpError(404, 'El producto no existe');
  return formatProductRow(rows[0]);
};

const registerUser = async ({ name, email, password, phone }) => {
  if (!name || !email || !password || !phone) {
    throw createHttpError(400, 'Todos los campos son obligatorios');
  }
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw createHttpError(400, 'El email ya está registrado');
  }
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password, phone)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, phone`,
    [name, email, password, phone],
  );
  return { user: rows[0] };
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw createHttpError(400, 'Email y contraseña obligatorios');
  }
  const { rows } = await pool.query(
    'SELECT id, name, email, phone, password FROM users WHERE email = $1',
    [email],
  );
  const user = rows[0];
  if (!user || user.password !== password) {
    throw createHttpError(401, 'Email o contraseña incorrectos');
  }
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
  };
};

const validateOrderItems = async (client, items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw createHttpError(400, 'El carrito está vacío');
  }
  const validated = [];
  for (const item of items) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw createHttpError(400, 'Cantidad inválida');
    }
    const { rows } = await client.query(
      `SELECT p.id, p.name, p.price_cents, p.physical_stock, p.reserved_stock, p.seller_id, u.phone AS seller_phone
       FROM products p
       JOIN users u ON u.id = p.seller_id
       WHERE p.id = $1 AND p.active = TRUE`,
      [productId],
    );
    const product = rows[0];
    if (!product) {
      throw createHttpError(404, 'El producto no existe');
    }
    const availableStock = product.physical_stock - product.reserved_stock;
    if (quantity > availableStock) {
      throw createHttpError(409, `Sin stock suficiente de ${product.name}`);
    }
    validated.push({ product, quantity });
  }
  return validated;
};

const quoteOrder = async (items) => {
  const validated = await validateOrderItems(pool, items);
  const lines = validated.map(({ product, quantity }) => ({
    productId: product.id,
    name: product.name,
    quantity,
    unitPriceCents: product.price_cents,
    subtotalCents: product.price_cents * quantity,
  }));
  const totalCents = lines.reduce((sum, l) => sum + l.subtotalCents, 0);
  return { items: lines, totalCents };
};

const createWhatsappOrder = async ({ customerName, customerPhone, items }) => {
  if (!customerName || !customerPhone) {
    throw createHttpError(400, 'Nombre y teléfono son obligatorios');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const validated = await validateOrderItems(client, items);

    for (const { product, quantity } of validated) {
      await client.query(
        'UPDATE products SET reserved_stock = reserved_stock + $1 WHERE id = $2',
        [quantity, product.id],
      );
    }

    const sellerId = validated[0].product.seller_id;
    const sellerPhone = validated[0].product.seller_phone;
    const totalCents = validated.reduce(
      (sum, { product, quantity }) => sum + product.price_cents * quantity,
      0,
    );

    const orderResult = await client.query(
      `INSERT INTO orders (seller_id, customer_name, customer_phone, status, total_cents)
       VALUES ($1, $2, $3, 'PENDING', $4)
       RETURNING id, status, total_cents`,
      [sellerId, customerName, customerPhone, totalCents],
    );
    const order = orderResult.rows[0];

    for (const { product, quantity } of validated) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, name, quantity, unit_price_cents)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, product.id, product.name, quantity, product.price_cents],
      );
    }

    await client.query('COMMIT');

    const detail = validated
      .map(({ product, quantity }) => `- ${quantity} x ${product.name}`)
      .join('\n');
    const text = `Hola, soy ${customerName}. Quiero confirmar el pedido #${order.id}:\n${detail}\nTotal: $${(order.total_cents / 100).toLocaleString('es-CL')}`;

    return {
      order: {
        id: order.id,
        status: order.status,
        totalCents: order.total_cents,
      },
      whatsappUrl: `https://wa.me/${sellerPhone}?text=${encodeURIComponent(text)}`,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getProfile = async (sellerId) => {
  const userResult = await pool.query(
    'SELECT id, name, email, phone FROM users WHERE id = $1',
    [sellerId],
  );
  if (userResult.rows.length === 0) {
    throw createHttpError(404, 'Usuario no encontrado');
  }
  const productsResult = await pool.query(
    `${BASE_PRODUCT_SELECT} WHERE p.seller_id = $1 AND p.active = TRUE ORDER BY p.id ASC`,
    [sellerId],
  );
  return {
    user: userResult.rows[0],
    products: productsResult.rows.map(formatProductRow),
  };
};

const createProduct = async ({
  name,
  description = '',
  priceCents,
  imageUrl = '',
  categoryId,
  sellerId,
  physicalStock = 0,
  minStock = 0,
}) => {
  if (!name || !priceCents || priceCents <= 0 || !categoryId) {
    throw createHttpError(400, 'Nombre, precio y categoría son obligatorios');
  }
  if (physicalStock < 0 || minStock < 0) {
    throw createHttpError(400, 'El stock no puede ser negativo');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO products (name, description, price_cents, image_url, category_id, seller_id, physical_stock, reserved_stock, min_stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 0, $8)
       RETURNING id`,
      [name, description, priceCents, imageUrl, categoryId, sellerId, physicalStock, minStock],
    );
    const productId = rows[0].id;

    if (physicalStock > 0) {
      await client.query(
        `INSERT INTO inventory_movements (product_id, type, quantity, note)
         VALUES ($1, 'IN', $2, 'Stock inicial')`,
        [productId, physicalStock],
      );
    }

    await client.query('COMMIT');
    return await getProductById(productId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getOrders = async (sellerId, status) => {
  const params = [sellerId];
  let where = 'WHERE o.seller_id = $1';
  if (status) {
    params.push(status);
    where += ` AND o.status = $${params.length}`;
  }

  const ordersResult = await pool.query(
    `SELECT id, customer_name, customer_phone, status, total_cents, created_at
     FROM orders o
     ${where}
     ORDER BY o.id DESC`,
    params,
  );

  const orders = [];
  for (const row of ordersResult.rows) {
    const itemsResult = await pool.query(
      `SELECT product_id AS "productId", name, quantity, unit_price_cents AS "unitPriceCents"
       FROM order_items
       WHERE order_id = $1
       ORDER BY id ASC`,
      [row.id],
    );
    orders.push({
      id: row.id,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      status: row.status,
      totalCents: row.total_cents,
      createdAt: row.created_at,
      items: itemsResult.rows,
    });
  }
  return orders;
};

const confirmOrder = async (orderId, sellerId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const orderResult = await client.query(
      'SELECT id, status FROM orders WHERE id = $1 AND seller_id = $2',
      [orderId, sellerId],
    );
    const order = orderResult.rows[0];
    if (!order) throw createHttpError(404, 'El pedido no existe');
    if (order.status !== 'PENDING') {
      throw createHttpError(400, 'Solo se pueden modificar pedidos pendientes');
    }

    const itemsResult = await client.query(
      'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
      [orderId],
    );

    for (const item of itemsResult.rows) {
      await client.query(
        `UPDATE products
         SET physical_stock = physical_stock - $1,
             reserved_stock = reserved_stock - $1
         WHERE id = $2`,
        [item.quantity, item.product_id],
      );
      await client.query(
        `INSERT INTO inventory_movements (product_id, type, quantity, note)
         VALUES ($1, 'OUT', $2, $3)`,
        [item.product_id, item.quantity, `Pedido #${orderId}`],
      );
    }

    await client.query("UPDATE orders SET status = 'CONFIRMED' WHERE id = $1", [orderId]);
    await client.query('COMMIT');
    return { id: Number(orderId), status: 'CONFIRMED' };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const cancelOrder = async (orderId, sellerId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const orderResult = await client.query(
      'SELECT id, status FROM orders WHERE id = $1 AND seller_id = $2',
      [orderId, sellerId],
    );
    const order = orderResult.rows[0];
    if (!order) throw createHttpError(404, 'El pedido no existe');
    if (order.status !== 'PENDING') {
      throw createHttpError(400, 'Solo se pueden modificar pedidos pendientes');
    }

    const itemsResult = await client.query(
      'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
      [orderId],
    );

    for (const item of itemsResult.rows) {
      await client.query(
        'UPDATE products SET reserved_stock = reserved_stock - $1 WHERE id = $2',
        [item.quantity, item.product_id],
      );
    }

    await client.query("UPDATE orders SET status = 'CANCELLED' WHERE id = $1", [orderId]);
    await client.query('COMMIT');
    return { id: Number(orderId), status: 'CANCELLED' };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getInventory = async (sellerId) => {
  const { rows } = await pool.query(
    `SELECT id, name, physical_stock, reserved_stock, min_stock
     FROM products
     WHERE seller_id = $1 AND active = TRUE
     ORDER BY id ASC`,
    [sellerId],
  );
  return rows.map((p) => {
    const availableStock = p.physical_stock - p.reserved_stock;
    return {
      productId: p.id,
      name: p.name,
      physicalStock: p.physical_stock,
      reservedStock: p.reserved_stock,
      availableStock,
      minStock: p.min_stock,
      isLowStock: availableStock <= p.min_stock,
    };
  });
};

const createMovement = async ({ sellerId, productId, type, quantity, note = '' }) => {
  if (!['IN', 'ADJUST'].includes(type)) {
    throw createHttpError(400, 'Tipo de movimiento inválido');
  }
  if (!Number.isInteger(quantity) || quantity === 0 || (type === 'IN' && quantity < 0)) {
    throw createHttpError(400, 'Cantidad inválida');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const productResult = await client.query(
      'SELECT id, physical_stock, reserved_stock FROM products WHERE id = $1 AND seller_id = $2 AND active = TRUE',
      [productId, sellerId],
    );
    const product = productResult.rows[0];
    if (!product) throw createHttpError(404, 'El producto no existe');

    const newStock = product.physical_stock + quantity;
    if (newStock < product.reserved_stock) {
      throw createHttpError(409, 'El stock físico no puede quedar bajo lo reservado');
    }

    await client.query('UPDATE products SET physical_stock = $1 WHERE id = $2', [
      newStock,
      productId,
    ]);

    const movementResult = await client.query(
      `INSERT INTO inventory_movements (product_id, type, quantity, note)
       VALUES ($1, $2, $3, $4)
       RETURNING id, product_id AS "productId", type, quantity, note`,
      [productId, type, quantity, note],
    );

    await client.query('COMMIT');
    return movementResult.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  getCategories,
  getCatalog,
  getProductById,
  registerUser,
  loginUser,
  quoteOrder,
  createWhatsappOrder,
  getProfile,
  createProduct,
  getOrders,
  confirmOrder,
  cancelOrder,
  getInventory,
  createMovement,
};
