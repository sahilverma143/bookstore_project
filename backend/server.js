// backend/server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// serve frontend static files
app.use('/', express.static(path.join(__dirname, '..', 'frontend')));

// load seed data
const DATA_FILE = path.join(__dirname, 'data', 'seed.json');
let data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

// Helper to save
function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// GET /api/books?q=
app.get('/api/books', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const books = data.books.filter(b => !q || b.title.toLowerCase().includes(q) || (b.author && b.author.toLowerCase().includes(q)));
  res.json(books);
});

// POST /api/cart {user_id, book_id, qty}
app.post('/api/cart', (req, res) => {
  const { user_id, book_id, qty } = req.body;
  const book = data.books.find(b => b.book_id === book_id);
  if (!book) return res.status(400).send('Book not found');
  const existing = data.cart.find(c => c.user_id === user_id && c.book_id === book_id);
  if (existing) existing.qty += qty || 1;
  else data.cart.push({ user_id, book_id, qty: qty || 1 });
  saveData();
  res.status(201).send('ok');
});

// GET /api/cart?user_id=
app.get('/api/cart', (req, res) => {
  const uid = Number(req.query.user_id);
  const items = data.cart.filter(c => c.user_id === uid).map(c => {
    const b = data.books.find(x => x.book_id === c.book_id) || {};
    return { book_id: c.book_id, title: b.title, price: b.price, qty: c.qty, line_total: (b.price * c.qty).toFixed(2) };
  });
  res.json(items);
});

// GET /api/cart/count?user_id=
app.get('/api/cart/count', (req, res) => {
  const uid = Number(req.query.user_id);
  const count = data.cart.filter(c => c.user_id === uid).reduce((s, c) => s + c.qty, 0);
  res.json({ count });
});

// DELETE /api/cart?user_id=&book_id=
app.delete('/api/cart', (req, res) => {
  const uid = Number(req.query.user_id);
  const bid = Number(req.query.book_id);
  data.cart = data.cart.filter(c => !(c.user_id === uid && c.book_id === bid));
  saveData();
  res.send('ok');
});

// POST /api/order { user_id, shipping_address }
app.post('/api/order', (req, res) => {
  const { user_id, shipping_address } = req.body;
  const userCart = data.cart.filter(c => c.user_id === user_id);
  if (!userCart.length) return res.status(400).send('Cart is empty');
  // compute total and reduce stock
  let total = 0;
  for (const item of userCart) {
    const book = data.books.find(b => b.book_id === item.book_id);
    if (!book) return res.status(400).send('Book not found: ' + item.book_id);
    if (book.quantity < item.qty) return res.status(400).send('Insufficient stock for ' + book.title);
    total += book.price * item.qty;
  }
  // create simple order id (timestamp)
  const order_id = Date.now();
  // reduce stock
  for (const item of userCart) {
    const book = data.books.find(b => b.book_id === item.book_id);
    book.quantity -= item.qty;
  }
  // clear cart for user
  data.cart = data.cart.filter(c => c.user_id !== user_id);
  saveData();
  res.json({ order_id, total });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Mock backend running on port', PORT);
  console.log('Open http://localhost:' + PORT + ' in your browser');
});
