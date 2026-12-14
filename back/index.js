require('dotenv').config();
const express = require('express');
const {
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
} = require('./consultas');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const handleError = (res, err) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Error interno del servidor' });
};

// Categorías
app.get('/bff/categories', async (_req, res) => {
  try {
    const categories = await getCategories();
    res.json(categories);
  } catch (err) {
    handleError(res, err);
  }
});

// Auth (sin JWT aún; JWT corresponde al requerimiento 3)
app.post('/bff/auth/register', async (req, res) => {
  try {
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/auth/login', async (req, res) => {
  try {
    const result = await loginUser(req.body);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

// Catálogo público
app.get('/bff/catalog', async (_req, res) => {
  try {
    const products = await getCatalog();
    res.json(products);
  } catch (err) {
    handleError(res, err);
  }
});

app.get('/bff/catalog/:id', async (req, res) => {
  try {
    const product = await getProductById(Number(req.params.id));
    res.json(product);
  } catch (err) {
    handleError(res, err);
  }
});

// Pedidos públicos
app.post('/bff/orders/quote', async (req, res) => {
  try {
    const quote = await quoteOrder(req.body.items);
    res.json(quote);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/orders/whatsapp', async (req, res) => {
  try {
    const result = await createWhatsappOrder(req.body);
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

// Rutas de vendedor (temporales con sellerId por query/body o 1 por defecto hasta implementar JWT)
app.get('/bff/profile', async (req, res) => {
  try {
    const sellerId = Number(req.query.sellerId) || 1;
    const profile = await getProfile(sellerId);
    res.json(profile);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/products', async (req, res) => {
  try {
    const sellerId = Number(req.body.sellerId) || 1;
    const product = await createProduct({ ...req.body, sellerId });
    res.status(201).json(product);
  } catch (err) {
    handleError(res, err);
  }
});

app.get('/bff/orders', async (req, res) => {
  try {
    const sellerId = Number(req.query.sellerId) || 1;
    const orders = await getOrders(sellerId, req.query.status);
    res.json(orders);
  } catch (err) {
    handleError(res, err);
  }
});

app.patch('/bff/orders/:id/confirm', async (req, res) => {
  try {
    const sellerId = Number(req.body?.sellerId) || 1;
    const result = await confirmOrder(Number(req.params.id), sellerId);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

app.patch('/bff/orders/:id/cancel', async (req, res) => {
  try {
    const sellerId = Number(req.body?.sellerId) || 1;
    const result = await cancelOrder(Number(req.params.id), sellerId);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

app.get('/bff/inventory', async (req, res) => {
  try {
    const sellerId = Number(req.query.sellerId) || 1;
    const inventory = await getInventory(sellerId);
    res.json(inventory);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/inventory/movements', async (req, res) => {
  try {
    const sellerId = Number(req.body.sellerId) || 1;
    const movement = await createMovement({ ...req.body, sellerId });
    res.status(201).json(movement);
  } catch (err) {
    handleError(res, err);
  }
});

app.listen(PORT, () => {
  console.log(`Servidor BodegaYa escuchando en http://localhost:${PORT}`);
});
