'use strict';

jest.mock('../../src/database', () => require('../setup').testDb);

const request = require('supertest');
const app = require('../../src/app');
const { resetDb } = require('../setup');

beforeEach(() => {
  resetDb();
});

describe('CT-R01 — Fluxo completo do consumidor', () => {
  test('cadastro → listar lotes → reservar → ver reserva → cancelar', async () => {
    // Criar estabelecimento com lote
    const estabCad = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Mercado R01', email: 'mercado.r01@test.com', senha: 'senha123', tipo: 'estabelecimento' });
    expect(estabCad.status).toBe(201);
    const tokenEstab = estabCad.body.token;

    const loteRes = await request(app)
      .post('/api/lotes')
      .set('Authorization', `Bearer ${tokenEstab}`)
      .field('titulo', 'Cesta R01')
      .field('itens', '["arroz","feijão"]')
      .field('preco', '25.00')
      .field('horario_limite', '20:00')
      .field('categoria', 'Mercado');
    expect(loteRes.status).toBe(201);
    const loteId = loteRes.body.id;

    // Cadastrar consumidor
    const consCad = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Consumidor R01', email: 'cons.r01@test.com', senha: 'senha123', tipo: 'consumidor' });
    expect(consCad.status).toBe(201);
    const tokenCons = consCad.body.token;

    // Listar lotes e encontrar o criado
    const lista = await request(app).get('/api/lotes');
    const loteNaLista = lista.body.find(l => l.id === loteId);
    expect(loteNaLista).toBeDefined();
    expect(loteNaLista.status).toBe('disponivel');

    // Reservar
    const reservar = await request(app)
      .post(`/api/lotes/${loteId}/reservar`)
      .set('Authorization', `Bearer ${tokenCons}`);
    expect(reservar.status).toBe(200);

    // Ver reservas
    const minhas = await request(app)
      .get('/api/reservas/minhas')
      .set('Authorization', `Bearer ${tokenCons}`);
    expect(minhas.body.length).toBe(1);
    const reservaId = minhas.body[0].id;

    // Cancelar reserva
    const cancelar = await request(app)
      .delete(`/api/reservas/${reservaId}`)
      .set('Authorization', `Bearer ${tokenCons}`);
    expect(cancelar.status).toBe(200);

    // Lote volta a disponível
    const loteApos = await request(app).get(`/api/lotes/${loteId}`);
    expect(loteApos.body.status).toBe('disponivel');
  });
});

describe('CT-R02 — Fluxo completo do estabelecimento', () => {
  test('cadastro → criar lote → consumidor reserva → ver reserva → encerrar lote', async () => {
    const estabCad = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Padaria R02', email: 'padaria.r02@test.com', senha: 'senha123', tipo: 'estabelecimento' });
    const tokenEstab = estabCad.body.token;

    const loteRes = await request(app)
      .post('/api/lotes')
      .set('Authorization', `Bearer ${tokenEstab}`)
      .field('titulo', 'Kit R02')
      .field('itens', '["pão"]')
      .field('preco', '10.00')
      .field('horario_limite', '18:00')
      .field('categoria', 'Padaria');
    const loteId = loteRes.body.id;

    const consCad = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Cons R02', email: 'cons.r02@test.com', senha: 'senha123', tipo: 'consumidor' });
    const tokenCons = consCad.body.token;

    // Consumidor reserva
    await request(app)
      .post(`/api/lotes/${loteId}/reservar`)
      .set('Authorization', `Bearer ${tokenCons}`);

    // Estabelecimento vê quem reservou
    const reservaInfo = await request(app)
      .get(`/api/lotes/${loteId}/reserva`)
      .set('Authorization', `Bearer ${tokenEstab}`);
    expect(reservaInfo.status).toBe(200);
    expect(reservaInfo.body.consumidor.email).toBe('cons.r02@test.com');

    // Encerrar lote
    const encerrar = await request(app)
      .delete(`/api/lotes/${loteId}`)
      .set('Authorization', `Bearer ${tokenEstab}`);
    expect(encerrar.status).toBe(200);

    // Lote não aparece mais na listagem pública
    const lista = await request(app).get('/api/lotes');
    expect(lista.body.find(l => l.id === loteId)).toBeUndefined();

    // Mas ainda existe em /meus
    const meus = await request(app)
      .get('/api/lotes/meus')
      .set('Authorization', `Bearer ${tokenEstab}`);
    const loteMeu = meus.body.find(l => l.id === loteId);
    expect(loteMeu).toBeDefined();
    expect(loteMeu.status).toBe('encerrado');
  });
});

describe('CT-R03 — Dois consumidores não podem reservar o mesmo lote', () => {
  test('segundo consumidor recebe 409 em lote já reservado', async () => {
    const estabCad = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Estab R03', email: 'estab.r03@test.com', senha: 'senha123', tipo: 'estabelecimento' });
    const tokenEstab = estabCad.body.token;

    const loteRes = await request(app)
      .post('/api/lotes')
      .set('Authorization', `Bearer ${tokenEstab}`)
      .field('titulo', 'Lote R03')
      .field('itens', '["item"]')
      .field('preco', '5.00')
      .field('horario_limite', '18:00');
    const loteId = loteRes.body.id;

    const cons1 = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Cons1 R03', email: 'cons1.r03@test.com', senha: 'senha123', tipo: 'consumidor' });
    const cons2 = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Cons2 R03', email: 'cons2.r03@test.com', senha: 'senha123', tipo: 'consumidor' });

    const res1 = await request(app)
      .post(`/api/lotes/${loteId}/reservar`)
      .set('Authorization', `Bearer ${cons1.body.token}`);
    expect(res1.status).toBe(200);

    const res2 = await request(app)
      .post(`/api/lotes/${loteId}/reservar`)
      .set('Authorization', `Bearer ${cons2.body.token}`);
    expect(res2.status).toBe(409);
  });
});

describe('CT-R04 — Soft delete preserva lote em /meus mas remove de /lotes', () => {
  test('encerrar lote mantém registro mas esconde da listagem pública', async () => {
    const estabCad = await request(app)
      .post('/api/auth/cadastro')
      .send({ nome: 'Estab R04', email: 'estab.r04@test.com', senha: 'senha123', tipo: 'estabelecimento' });
    const tokenEstab = estabCad.body.token;

    const loteRes = await request(app)
      .post('/api/lotes')
      .set('Authorization', `Bearer ${tokenEstab}`)
      .field('titulo', 'Lote R04')
      .field('itens', '["item"]')
      .field('preco', '8.00')
      .field('horario_limite', '19:00');
    const loteId = loteRes.body.id;

    // Confirmar que aparece na listagem pública
    const antes = await request(app).get('/api/lotes');
    expect(antes.body.find(l => l.id === loteId)).toBeDefined();

    // Encerrar
    await request(app)
      .delete(`/api/lotes/${loteId}`)
      .set('Authorization', `Bearer ${tokenEstab}`);

    // Não aparece mais publicamente
    const depois = await request(app).get('/api/lotes');
    expect(depois.body.find(l => l.id === loteId)).toBeUndefined();

    // Ainda aparece em /meus com status encerrado
    const meus = await request(app)
      .get('/api/lotes/meus')
      .set('Authorization', `Bearer ${tokenEstab}`);
    const loteMeu = meus.body.find(l => l.id === loteId);
    expect(loteMeu).toBeDefined();
    expect(loteMeu.status).toBe('encerrado');

    // GET /:id ainda funciona (não foi apagado fisicamente)
    const detalhe = await request(app).get(`/api/lotes/${loteId}`);
    expect(detalhe.status).toBe(200);
    expect(detalhe.body.status).toBe('encerrado');
  });
});
