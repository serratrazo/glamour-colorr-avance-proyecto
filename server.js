const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { port, db, jwtSecret, bcryptSalt } = require('./config');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MySQL
const connection = mysql.createConnection(db);
connection.connect(err => {
  if (err) {
    console.error('Error de conexión a MySQL:', err);
    return;
  }
  console.log('Conectado a MySQL ✅');
});

// Middleware de autenticación
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, jwtSecret, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// CRUD básico
app.post('/users', authenticateToken, async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, bcryptSalt);
    connection.query(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, hashedPassword],
      (err, results) => {
        if (err) return next(err);
        res.status(201).json({ message: 'Usuario creado', id: results.insertId });
      }
    );
  } catch (error) {
    next(error);
  }
});

app.get('/users', (req, res, next) => {
  connection.query('SELECT id, username FROM users', (err, results) => {
    if (err) return next(err);
    res.json(results);
  });
});

app.put('/users/:id', authenticateToken, (req, res, next) => {
  const { username } = req.body;
  connection.query(
    'UPDATE users SET username = ? WHERE id = ?',
    [username, req.params.id],
    (err) => {
      if (err) return next(err);
      res.json({ message: 'Usuario actualizado' });
    }
  );
});

app.delete('/users/:id', authenticateToken, (req, res, next) => {
  connection.query('DELETE FROM users WHERE id = ?', [req.params.id], (err) => {
    if (err) return next(err);
    res.json({ message: 'Usuario eliminado' });
  });
});

// Login
app.post('/login', (req, res, next) => {
  const { username, password } = req.body;
  connection.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) return next(err);
    if (results.length === 0) return res.status(401).json({ message: 'Usuario no encontrado' });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Credenciales inválidas' });

    const token = jwt.sign({ id: user.id, username: user.username }, jwtSecret, { expiresIn: '1h' });
    res.json({ token });
  });
});

// Middleware de errores
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  res.status(500).json({
    message: 'Ocurrió un error en el servidor',
    error: err.message
  });
}
app.use(errorHandler);

// Servidor
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});