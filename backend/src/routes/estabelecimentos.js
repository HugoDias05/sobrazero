const router = require('express').Router();
const db = require('../database');

router.get('/:id', (req, res) => {
  const estab = db.prepare(`
    SELECT id, nome, descricao, foto_url, endereco, bairro, cidade, categoria, criado_em
    FROM usuarios WHERE id = ? AND tipo = 'estabelecimento'
  `).get(req.params.id);
  if (!estab) return res.status(404).json({ error: 'Estabelecimento não encontrado.' });
  res.json(estab);
});

router.get('/:id/lotes', (req, res) => {
  const lotes = db.prepare(`
    SELECT * FROM lotes
    WHERE estabelecimento_id = ? AND status = 'disponivel'
    ORDER BY criado_em DESC
  `).all(req.params.id);
  res.json(lotes);
});

module.exports = router;
