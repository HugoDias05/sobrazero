'use strict';

jest.mock('../../src/database', () => require('../setup').testDb);

const request = require('supertest');
const app = require('../../src/app');
const { resetDb, seedBasic } = require('../setup');

let tokens = {};
let ids = {};

beforeEach(async () => {
  resetDb();
  ids = seedBasic();

  const resEstab = await request(app)
    .post('/api/auth/login')
    .send({ email: 'estab@teste.com', senha: 'senha123' });
  tokens.estab = resEstab.body.token;

  const resCons = await request(app)
    .post('/api/auth/login')
    .send({ email: 'cons@teste.com', senha: 'senha123' });
  tokens.cons = resCons.body.token;
});

describe('CT-U10 — GET /api/reservas/minhas retorna apenas reservas do consumidor logado', () => {
  test('retorna lista vazia quando não há reservas', async () => {
    const res = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  test('retorna reservas após criar uma', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const res = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].lote.titulo).toBe('Kit Padaria');
  });

  test('estabelecimento não acessa esta rota → 403', async () => {
    const res = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.estab}`);
    expect(res.status).toBe(403);
  });
});

describe('CT-U11 — DELETE /api/reservas/:id reverte status do lote para disponivel', () => {
  test('cancelar reserva restaura lote para disponivel', async () => {
    await request(app)
      .post(`/api/lotes/${ids.loteId}/reservar`)
      .set('Authorization', `Bearer ${tokens.cons}`);

    const minhas = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokens.cons}`);
    const reservaId = minhas.body[0].id;

    const del = await request(app)
      .delete(`/api/reservas/${reservaId}`)
      .set('Authorization', `Bearer ${tokens.cons}`);
    expect(del.status).toBe(200);

    const { testDb } = require('../setup');
    const lote = testDb.prepare('SELECT status FROM lotes WHERE id = ?').get(ids.loteId);
    expect(lote.status).toBe('disponivel');
  });
});

describe('CT-U12 — GET /api/lotes filtra por categoria', () => {
  test('?categoria=Padaria retorna apenas lotes de padaria', async () => {
    const res = await request(app).get('/api/lotes?categoria=Padaria');
    expect(res.status).toBe(200);
    res.body.forEach(l => expect(l.categoria).toBe('Padaria'));
  });

  test('?categoria=Restaurante retorna lista vazia quando não há restaurantes', async () => {
    const res = await request(app).get('/api/lotes?categoria=Restaurante');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(0);
  });
});
