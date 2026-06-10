'use strict';

process.env.JWT_SECRET = 'test-secret-sobrazero-jest';
process.env.NODE_ENV = 'test';

const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');

const testDb = new DatabaseSync(':memory:');

testDb.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('consumidor', 'estabelecimento')),
    descricao TEXT,
    foto_url TEXT,
    endereco TEXT,
    bairro TEXT,
    cidade TEXT,
    categoria TEXT,
    latitude REAL,
    longitude REAL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS lotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT,
    itens TEXT NOT NULL,
    preco REAL NOT NULL,
    horario_limite TEXT NOT NULL,
    imagem_url TEXT,
    estabelecimento_id INTEGER NOT NULL,
    status TEXT DEFAULT 'disponivel' CHECK(status IN ('disponivel', 'reservado', 'encerrado')),
    categoria TEXT DEFAULT 'Outro',
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (estabelecimento_id) REFERENCES usuarios(id)
  );

  CREATE TABLE IF NOT EXISTS reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lote_id INTEGER NOT NULL,
    consumidor_id INTEGER NOT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lote_id) REFERENCES lotes(id),
    FOREIGN KEY (consumidor_id) REFERENCES usuarios(id)
  );

  CREATE TABLE IF NOT EXISTS favoritos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lote_id INTEGER NOT NULL,
    consumidor_id INTEGER NOT NULL,
    UNIQUE(lote_id, consumidor_id),
    FOREIGN KEY (lote_id) REFERENCES lotes(id),
    FOREIGN KEY (consumidor_id) REFERENCES usuarios(id)
  );
`);

// custo 4 para testes serem rápidos
const HASH_SENHA = bcrypt.hashSync('senha123', 4);

function resetDb() {
  testDb.exec('DELETE FROM favoritos');
  testDb.exec('DELETE FROM reservas');
  testDb.exec('DELETE FROM lotes');
  testDb.exec('DELETE FROM usuarios');
  try { testDb.exec('DELETE FROM sqlite_sequence'); } catch (_) {}
}

function seedBasic() {
  const estab = testDb.prepare(
    `INSERT INTO usuarios (nome, email, senha, tipo, endereco, bairro, cidade, categoria, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'Padaria Teste', 'estab@teste.com', HASH_SENHA, 'estabelecimento',
    'Rua Teste, 123', 'Centro', 'Recife', 'Padaria', -8.0631, -34.8711
  );

  const cons = testDb.prepare(
    'INSERT INTO usuarios (nome, email, senha, tipo) VALUES (?, ?, ?, ?)'
  ).run('Consumidor Teste', 'cons@teste.com', HASH_SENHA, 'consumidor');

  const lote = testDb.prepare(
    `INSERT INTO lotes (titulo, descricao, itens, preco, horario_limite, estabelecimento_id, categoria)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'Kit Padaria', 'Sortido do dia', '["Pão","Salgado"]', 15.00, '20:00',
    estab.lastInsertRowid, 'Padaria'
  );

  return {
    estabelecimentoId: Number(estab.lastInsertRowid),
    consumidorId: Number(cons.lastInsertRowid),
    loteId: Number(lote.lastInsertRowid),
  };
}

module.exports = { testDb, resetDb, seedBasic, HASH_SENHA };
