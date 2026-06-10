'use strict';

jest.mock('../../src/database', () => require('../setup').testDb);

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');
const { resetDb, seedBasic } = require('../setup');

beforeEach(() => {
  resetDb();
  seedBasic();
});

describe('CT-U01 — Cadastro retorna 400 quando campo obrigatório falta', () => {
  test('sem nome → 400', async () => {
    const res = await request(app)
      .post('/api/auth/cadastro')
      .send({ email: 'a@b.com', senha: '123456', tipo: 'consumidor' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('sem email → 400', async () => {
    const res = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Test', senha: '123456', tipo: 'consumidor' });
    expect(res.status).toBe(400);
  });

  test('sem senha → 400', async () => {
    const res = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Test', email: 'a@b.com', tipo: 'consumidor' });
    expect(res.status).toBe(400);
  });
});

describe('CT-U02 — Senha é armazenada como hash bcrypt', () => {
  test('hash não é igual à senha em texto puro', async () => {
    const senha = 'minhasenha123';
    await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Hash Test', email: 'hash@test.com', senha, tipo: 'consumidor' });

    const { testDb } = require('../setup');
    const user = testDb.prepare('SELECT senha FROM usuarios WHERE email = ?').get('hash@test.com');
    expect(user.senha).not.toBe(senha);
    expect(bcrypt.compareSync(senha, user.senha)).toBe(true);
  });
});

describe('CT-U03 — Login retorna 401 para senha incorreta', () => {
  test('senha errada → 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'estab@teste.com', senha: 'senhaerrada' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  test('email inexistente → 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'naoexiste@teste.com', senha: 'senha123' });
    expect(res.status).toBe(401);
  });
});

describe('CT-U04 — Token JWT retornado expira em 7 dias', () => {
  test('token contém expiração de ~7 dias', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'estab@teste.com', senha: 'senha123' });
    expect(res.status).toBe(200);

    const decoded = jwt.decode(res.body.token);
    const diffDays = (decoded.exp - decoded.iat) / (60 * 60 * 24);
    expect(diffDays).toBeCloseTo(7, 0);
  });
});
