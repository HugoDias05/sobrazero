require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();

fs.mkdirSync(path.join(__dirname, '..', 'uploads', 'perfis'), { recursive: true });

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/lotes', require('./routes/lotes'));
app.use('/api/reservas', require('./routes/reservas'));
app.use('/api/estabelecimentos', require('./routes/estabelecimentos'));
app.use('/api/ai', require('./routes/ai'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

module.exports = app;
