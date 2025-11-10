const API_BASE = '/api'; // mock backend base

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-search').addEventListener('click', fetchBooks);
  document.getElementById('btn-view-cart').addEventListener('click', showCart);
  document.getElementById('btn-close-cart').addEventListener('click', hideCart);
  document.getElementById('btn-checkout').addEventListener('click', checkout);
  // initial load
  fetchBooks();
  updateCartCount();
});

async function fetchBooks() {
  const q = document.getElementById('q').value || '';
  const res = await fetch(API_BASE + '/books?q=' + encodeURIComponent(q));
  const data = await res.json();
  const container = document.getElementById('books');
  container.innerHTML = '';
  data.forEach(b => {
    const div = document.createElement('div');
    div.className = 'book-card';
    div.innerHTML = `
      <img src="images/books/${b.image || 'placeholder.jpg'}" class="book-img" alt="${b.title}">
      <h3>${b.title}</h3>
      <p class="author">By ${b.author}</p>
      <p class="price">₹ ${b.price}</p>
      <div class="actions"><button onclick="addToCart(${b.book_id})">Add to Cart</button></div>
    `;
    container.appendChild(div);
  });
}

async function addToCart(bookId) {
  const res = await fetch(API_BASE + '/cart', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ user_id: 1, book_id: bookId, qty: 1 })
  });
  if (res.ok) {
    alert('Added to cart');
    updateCartCount();
  } else {
    const err = await res.text();
    alert('Error: ' + err);
  }
}

async function updateCartCount() {
  const res = await fetch(API_BASE + '/cart/count?user_id=1');
  const data = await res.json();
  document.getElementById('cart-count').innerText = data.count;
}

async function showCart() {
  const res = await fetch(API_BASE + '/cart?user_id=1');
  const items = await res.json();
  const container = document.getElementById('cart-items');
  container.innerHTML = '';
  items.forEach(i => {
    const div = document.createElement('div');
    div.innerHTML = `<strong>${i.title}</strong> x ${i.qty} = ₹${i.line_total}
                     <button onclick="removeFromCart(${i.book_id})">Remove</button>`;
    container.appendChild(div);
  });
  document.getElementById('cart-modal').classList.remove('hidden');
}

function hideCart() {
  document.getElementById('cart-modal').classList.add('hidden');
}

async function removeFromCart(bookId) {
  await fetch(API_BASE + '/cart?user_id=1&book_id=' + bookId, { method: 'DELETE' });
  showCart();
  updateCartCount();
}

async function checkout() {
  const res = await fetch(API_BASE + '/order', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ user_id: 1, shipping_address: '123 Test Address' })
  });
  if (res.ok) {
    const data = await res.json();
    alert('Order placed. ID: ' + data.order_id);
    hideCart();
    updateCartCount();
  } else {
    const err = await res.text();
    alert('Checkout error: ' + err);
  }
}
async function loadAllBooks() {
    const res = await fetch("http://localhost:5000/api/books");
    const books = await res.json();
    const container = document.getElementById("vertical-list");
    if (!container) return;
    container.innerHTML = "";
    books.forEach(book => {
        container.innerHTML += `
            <div class="book-card">
                <img src="images/books/${book.image}" class="book-img">
                <h4>${book.title}</h4>
                <p>${book.author}</p>
                <p>₹${book.price}</p>
            </div>
        `;
    });
}
async function loadCategory(cat, containerId) {
    const res = await fetch("http://localhost:5000/api/books/category/" + cat);
    const books = await res.json();
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";
    books.forEach(book => {
        container.innerHTML += `
            <div class="book-card">
                <img src="images/books/${book.image}" class="book-img">
                <h4>${book.title}</h4>
                <p>${book.author}</p>
                <p>₹${book.price}</p>
            </div>
        `;
    });
}
document.addEventListener("DOMContentLoaded", ()=>{
    loadAllBooks();
    loadCategory("History","history-row");
    loadCategory("Geography","geography-row");
    loadCategory("Science","science-row");
    loadCategory("Literature","literature-row");
});
