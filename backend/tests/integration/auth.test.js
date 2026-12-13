const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../app');
const { query, closePool } = require('../../db/pool');
const { runMigrations } = require('../../db/migrate');

describe('Integration Test: POST /api/auth/register', () => {
  beforeAll(async () => {
    await runMigrations();
  });

  beforeEach(async () => {
    await query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');
  });

  afterAll(async () => {
    await closePool();
  });

  test('Test 1: returns 201 status and a valid JWT when registration data is valid', async () => {
    const payload = {
      name: 'Juan Dela Cruz',
      email: 'juan@example.com',
      password: 'Password123',
    };

    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user).toMatchObject({
      name: 'Juan Dela Cruz',
      email: 'juan@example.com',
    });

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(decoded.email).toBe('juan@example.com');
  });

  test('Test 2: returns 400 status if the email is already taken', async () => {
    const payload = {
      name: 'Maria Clara',
      email: 'maria@example.com',
      password: 'Password123',
    };

    const firstRes = await request(app)
      .post('/api/auth/register')
      .send(payload);
    expect(firstRes.statusCode).toBe(201);

    const duplicateRes = await request(app)
      .post('/api/auth/register')
      .send(payload);

    expect(duplicateRes.statusCode).toBe(400);
    expect(duplicateRes.body).toHaveProperty('error', 'Email is already taken');
  });
});
