// Product data: prices are stored as numbers.
const products = [
  { id: 1, name: "Classic Notebook", price: 120, category: "Stationery", image: "📓" },
  { id: 2, name: "Pen Set", price: 80, category: "Stationery", image: "🖊️" },
  { id: 3, name: "Desk Lamp", price: 650, category: "Workspace", image: "💡" },
  { id: 4, name: "Coffee Mug", price: 220, category: "Lifestyle", image: "☕" },
  { id: 5, name: "Wireless Headphones", price: 1299, category: "Electronics", image: "🎧" },
  { id: 6, name: "Water Bottle", price: 350, category: "Lifestyle", image: "🧴" },
  { id: 7, name: "Backpack", price: 899, category: "Accessories", image: "🎒" },
  { id: 8, name: "Wrist Watch", price: 1499, category: "Accessories", image: "⌚" }
];

let cart = JSON.parse(localStorage.getItem("shopease-cart") || "{}");

const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");

function formatMoney(amount) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

function renderProducts() {
  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <div class="product-visual">${product.image}</div>
      <h3>${product.name}</h3>
      <p class="product-category">${product.category}</p>
      <div class="product-bottom">
        <span class="price">${formatMoney(product.price)}</span>
        <button class="add-button" type="button" data-add="${product.id}">Add to cart +</button>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
}

function calculateTotals() {
  const subtotal = Object.keys(cart).reduce((sum, id) => {
    const product = products.find(item => item.id === Number(id));
    return sum + (product ? product.price * cart[id] : 0);
  }, 0);
  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}

function saveCart() {
  localStorage.setItem("shopease-cart", JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const ids = Object.keys(cart);
  const itemCount = ids.reduce((sum, id) => sum + cart[id], 0);
  cartCount.textContent = itemCount;

  if (ids.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty. Add a product to get started!</p>';
  } else {
    cartItems.innerHTML = ids.map(id => {
      const product = products.find(item => item.id === Number(id));
      if (!product) return "";
      const quantity = cart[id];
      return `
        <div class="cart-row">
          <div class="cart-product">
            <span class="cart-emoji">${product.image}</span>
            <div><strong>${product.name}</strong><small>${formatMoney(product.price)} each</small></div>
          </div>
          <div class="quantity" aria-label="Quantity controls">
            <button type="button" data-change="${id}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span>${quantity}</span>
            <button type="button" data-change="${id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
          <div class="line-total">
            ${formatMoney(product.price * quantity)}
            <button class="remove-button" type="button" data-remove="${id}">Remove</button>
          </div>
        </div>
      `;
    }).join("");
  }

  const totals = calculateTotals();
  document.getElementById("subtotal").textContent = formatMoney(totals.subtotal);
  document.getElementById("delivery").textContent = formatMoney(totals.delivery);
  document.getElementById("total").textContent = formatMoney(totals.total);
  document.getElementById("checkout-button").disabled = ids.length === 0;
}

function showCheckout() {
  const totals = calculateTotals();
  const details = Object.keys(cart).map(id => {
    const product = products.find(item => item.id === Number(id));
    return `<div class="checkout-detail-line"><span>${product.name} × ${cart[id]}</span><strong>${formatMoney(product.price * cart[id])}</strong></div>`;
  }).join("");
  document.getElementById("checkout-details").innerHTML = `
    ${details}
    <div class="checkout-detail-line"><span>Delivery</span><strong>${formatMoney(totals.delivery)}</strong></div>
    <div class="checkout-detail-line"><strong>Total</strong><strong>${formatMoney(totals.total)}</strong></div>
  `;
  document.getElementById("checkout-dialog").showModal();
}

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", event => {
  const changeButton = event.target.closest("[data-change]");
  const removeButton = event.target.closest("[data-remove]");
  if (changeButton) changeQuantity(Number(changeButton.dataset.change), Number(changeButton.dataset.delta));
  if (removeButton) removeItem(Number(removeButton.dataset.remove));
});

document.getElementById("clear-cart").addEventListener("click", () => {
  cart = {};
  saveCart();
});
document.getElementById("checkout-button").addEventListener("click", showCheckout);
document.getElementById("close-dialog").addEventListener("click", () => document.getElementById("checkout-dialog").close());
document.getElementById("finish-button").addEventListener("click", () => document.getElementById("checkout-dialog").close());

renderProducts();
renderCart();
