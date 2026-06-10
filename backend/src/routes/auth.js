const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database');
const auth = require('../middleware/auth');

const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', '..', 'uploads', 'perfis');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const uploadPerfil = multer({ storage: profileStorage });

router.post('/cadastro', (req, res) => {
  const { nome, email, senha, tipo, descricao, categoria, endereco, bairro, cidade, latitude, longitude } = req.body;
  if (!nome || !email || !senha || !tipo) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }
  if (!['consumidor', 'estabelecimento'].includes(tipo)) {
    return res.status(400).json({ error: 'Tipo inválido.' });
  }

  const existing = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'E-mail já cadastrado.' });
  }

  const senhaHash = bcrypt.hashSync(senha, 10);
  const result = db.prepare(
    `INSERT INTO usuarios (nome, email, senha, tipo, descricao, categoria, endereco, bairro, cidade, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(nome, email, senhaHash, tipo,
    descricao || null, categoria || null, endereco || null,
    bairro || null, cidade || null,
    latitude != null ? parseFloat(latitude) : null,
    longitude != null ? parseFloat(longitude) : null
  );

  const token = jwt.sign(
    { id: result.lastInsertRowid, nome, email, tipo },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.status(201).json({ token, usuario: { id: result.lastInsertRowid, nome, email, tipo } });
});

router.post('/login', (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
  }

  const usuario = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email);
  if (!usuario || !bcrypt.compareSync(senha, usuario.senha)) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email, tipo: usuario.tipo },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.json({ token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, tipo: usuario.tipo } });
});

router.get('/me', auth, (req, res) => {
  const user = db.prepare(
    'SELECT id, nome, email, tipo, foto_url, descricao, endereco, bairro, cidade, categoria FROM usuarios WHERE id = ?'
  ).get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Utilizador não encontrado.' });
  res.json(user);
});

router.put('/perfil', auth, uploadPerfil.single('foto'), (req, res) => {
  const { nome, email, descricao, endereco, bairro, cidade, categoria } = req.body;
  const current = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(req.user.id);
  if (!current) return res.status(404).json({ error: 'Utilizador não encontrado.' });

  if (email && email !== current.email) {
    const existing = db.prepare('SELECT id FROM usuarios WHERE email = ? AND id != ?').get(email, req.user.id);
    if (existing) return res.status(409).json({ error: 'E-mail já em uso.' });
  }

  let foto_url = current.foto_url;
  if (req.file) {
    if (current.foto_url) {
      try { fs.unlinkSync(path.join(__dirname, '..', '..', current.foto_url.replace(/^\//, ''))); } catch {}
    }
    foto_url = `/uploads/perfis/${req.file.filename}`;
  }

  db.prepare(`
    UPDATE usuarios SET nome=?, email=?, foto_url=?, descricao=?, endereco=?, bairro=?, cidade=?, categoria=?
    WHERE id=?
  `).run(
    nome || current.nome,
    email || current.email,
    foto_url,
    descricao !== undefined ? descricao : current.descricao,
    endereco !== undefined ? endereco : current.endereco,
    bairro !== undefined ? bairro : current.bairro,
    cidade !== undefined ? cidade : current.cidade,
    categoria !== undefined ? categoria : current.categoria,
    req.user.id
  );

  const updated = db.prepare(
    'SELECT id, nome, email, tipo, foto_url, descricao, endereco, bairro, cidade, categoria FROM usuarios WHERE id = ?'
  ).get(req.user.id);

  const token = jwt.sign(
    { id: updated.id, nome: updated.nome, email: updated.email, tipo: updated.tipo },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({ token, usuario: updated });
});

router.put('/senha', auth, (req, res) => {
  const { senha_atual, nova_senha } = req.body;
  if (!senha_atual || !nova_senha) {
    return res.status(400).json({ error: 'Preencha todos os campos.' });
  }
  const usuario = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(req.user.id);
  if (!bcrypt.compareSync(senha_atual, usuario.senha)) {
    return res.status(401).json({ error: 'Senha atual incorreta.' });
  }
  db.prepare('UPDATE usuarios SET senha = ? WHERE id = ?').run(bcrypt.hashSync(nova_senha, 10), req.user.id);
  res.json({ message: 'Senha atualizada com sucesso.' });
});

module.exports = router;
