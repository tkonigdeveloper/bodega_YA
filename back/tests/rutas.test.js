require('dotenv').config({ quiet: true });
process.env.JWT_SECRET = process.env.JWT_SECRET || 'secreto_de_prueba';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { pool } = require('../consultas');

// Token del usuario demo (id 1) creado en script.sql
const token = jwt.sign({ id: 1, email: 'demo@bodegaya.cl' }, process.env.JWT_SECRET);

afterAll(async () => {
  await pool.end();
});

describe('GET /bff/catalog', () => {
  it('devuelve 200 y un arreglo de productos', async () => {
    const res = await request(app).get('/bff/catalog');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('devuelve 404 si el producto no existe', async () => {
    const res = await request(app).get('/bff/catalog/999999');
    expect(res.statusCode).toBe(404);
  });
});

describe('POST /bff/auth/login', () => {
  it('devuelve 400 si faltan credenciales', async () => {
    const res = await request(app).post('/bff/auth/login').send({ email: 'demo@bodegaya.cl' });
    expect(res.statusCode).toBe(400);
  });

  it('devuelve 401 con credenciales incorrectas', async () => {
    const res = await request(app)
      .post('/bff/auth/login')
      .send({ email: 'demo@bodegaya.cl', password: 'clave_incorrecta' });
    expect(res.statusCode).toBe(401);
  });
});

describe('GET /bff/profile', () => {
  it('devuelve 401 sin token', async () => {
    const res = await request(app).get('/bff/profile');
    expect(res.statusCode).toBe(401);
  });

  it('devuelve 401 con un token inválido', async () => {
    const res = await request(app)
      .get('/bff/profile')
      .set('Authorization', 'Bearer token_falso');
    expect(res.statusCode).toBe(401);
  });

  it('devuelve 200 y el usuario con un token válido', async () => {
    const res = await request(app)
      .get('/bff/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe('demo@bodegaya.cl');
  });
});

describe('GET /bff/inventory', () => {
  it('devuelve 401 sin token', async () => {
    const res = await request(app).get('/bff/inventory');
    expect(res.statusCode).toBe(401);
  });

  it('devuelve 200 con un token válido', async () => {
    const res = await request(app)
      .get('/bff/inventory')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('POST /bff/orders/quote', () => {
  it('devuelve 400 si el carrito está vacío', async () => {
    const res = await request(app).post('/bff/orders/quote').send({ items: [] });
    expect(res.statusCode).toBe(400);
  });

  it('devuelve 200 y el total del carrito', async () => {
    const res = await request(app)
      .post('/bff/orders/quote')
      .send({ items: [{ productId: 1, quantity: 2 }] });
    expect(res.statusCode).toBe(200);
    expect(res.body.totalCents).toBeGreaterThan(0);
  });
});
