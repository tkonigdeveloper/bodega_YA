require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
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
const { generarToken, verificarToken } = require('./middlewares/auth');
const { validarLogin, validarRegistro } = require('./middlewares/validaciones');

const app = express();

app.use(cors());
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

// Auth
app.post('/bff/auth/register', validarRegistro, async (req, res) => {
  try {
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/auth/login', validarLogin, async (req, res) => {
  try {
    const { user } = await loginUser(req.body);
    res.json({ token: generarToken(user), user });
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
    const quote = await quoteOrder(req.body?.items);
    res.json(quote);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/orders/whatsapp', async (req, res) => {
  try {
    const result = await createWhatsappOrder(req.body || {});
    res.status(201).json(result);
  } catch (err) {
    handleError(res, err);
  }
});

// Rutas de vendedor (privadas): el vendedor sale del token
app.get('/bff/profile', verificarToken, async (req, res) => {
  try {
    const profile = await getProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/products', verificarToken, async (req, res) => {
  try {
    const product = await createProduct({ ...req.body, sellerId: req.user.id });
    res.status(201).json(product);
  } catch (err) {
    handleError(res, err);
  }
});

app.get('/bff/orders', verificarToken, async (req, res) => {
  try {
    const orders = await getOrders(req.user.id, req.query.status);
    res.json(orders);
  } catch (err) {
    handleError(res, err);
  }
});

app.patch('/bff/orders/:id/confirm', verificarToken, async (req, res) => {
  try {
    const result = await confirmOrder(Number(req.params.id), req.user.id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

app.patch('/bff/orders/:id/cancel', verificarToken, async (req, res) => {
  try {
    const result = await cancelOrder(Number(req.params.id), req.user.id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

app.get('/bff/inventory', verificarToken, async (req, res) => {
  try {
    const inventory = await getInventory(req.user.id);
    res.json(inventory);
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/bff/inventory/movements', verificarToken, async (req, res) => {
  try {
    const movement = await createMovement({ ...req.body, sellerId: req.user.id });
    res.status(201).json(movement);
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = app;
