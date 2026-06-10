const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, '..', 'sobrazero.db'));

db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('consumidor', 'estabelecimento')),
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

// Adicionar colunas novas sem quebrar banco existente
try { db.exec('ALTER TABLE usuarios ADD COLUMN descricao TEXT'); } catch {}
try { db.exec('ALTER TABLE usuarios ADD COLUMN foto_url TEXT'); } catch {}
try { db.exec('ALTER TABLE usuarios ADD COLUMN endereco TEXT'); } catch {}
try { db.exec('ALTER TABLE usuarios ADD COLUMN bairro TEXT'); } catch {}
try { db.exec('ALTER TABLE usuarios ADD COLUMN cidade TEXT'); } catch {}
try { db.exec('ALTER TABLE usuarios ADD COLUMN categoria TEXT'); } catch {}
try { db.exec('ALTER TABLE usuarios ADD COLUMN latitude REAL'); } catch {}
try { db.exec('ALTER TABLE usuarios ADD COLUMN longitude REAL'); } catch {}
try { db.exec("ALTER TABLE lotes ADD COLUMN categoria TEXT DEFAULT 'Outro'"); } catch {}

function seed() {
  const count = db.prepare('SELECT COUNT(*) as c FROM usuarios').get();
  if (count.c > 0) return;

  const senhaHash = bcrypt.hashSync('123456', 10);

  const estab = db.prepare(
    `INSERT INTO usuarios (nome, email, senha, tipo, endereco, bairro, cidade, categoria, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'Padaria Boa Massa', 'padaria@sobrazero.com', senhaHash, 'estabelecimento',
    'Rua da Aurora, 452', 'Boa Vista', 'Recife', 'Padaria', -8.0631, -34.8711
  );

  db.prepare(
    'INSERT INTO usuarios (nome, email, senha, tipo) VALUES (?, ?, ?, ?)'
  ).run('James', 'consumidor@sobrazero.com', senhaHash, 'consumidor');

  db.prepare(
    `INSERT INTO lotes (titulo, descricao, itens, preco, horario_limite, estabelecimento_id, categoria)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'Kit Padaria do Dia',
    'Sortido fresquinho do dia com pães artesanais, salgados e doces.',
    JSON.stringify(['10 pães', '3 salgados grandes', '2 doces']),
    12.90, '19:00', estab.lastInsertRowid, 'Padaria'
  );

  db.prepare(
    `INSERT INTO lotes (titulo, descricao, itens, preco, horario_limite, estabelecimento_id, categoria)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'Frutas para 2 dias',
    'Mix de frutas frescas selecionadas, perfeitas para consumo imediato.',
    JSON.stringify(['Bananas', 'Laranjas', 'Maçãs']),
    10.00, '18:00', estab.lastInsertRowid, 'Hortifruti'
  );

  db.prepare(
    `INSERT INTO lotes (titulo, descricao, itens, preco, horario_limite, estabelecimento_id, categoria)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'Cesta Básica',
    'Itens essenciais para a semana com qualidade e economia.',
    JSON.stringify(['Arroz 1kg', 'Feijão 500g', 'Óleo 500ml', 'Macarrão 500g']),
    18.00, '20:00', estab.lastInsertRowid, 'Mercado'
  );

  console.log('✅ Seed concluído.');
}

seed();

module.exports = db;
