function formatPrice(value) {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(value);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderCheckout() {
  const cart = window.DekanCart.read();
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + (item.price === null ? 0 : item.price * item.quantity), 0);
  const hasUnknownPrice = cart.some((item) => item.price === null);

  document.querySelector("#checkout-count").textContent = `(${quantity})`;
  document.querySelector("#checkout-subtotal").textContent =
    cart.length === 0 ? "—" : hasUnknownPrice ? "A definir" : formatPrice(subtotal);
  document.querySelector("#checkout-total").textContent = cart.length === 0 ? "—" : "A confirmar";

  const items = document.querySelector("#checkout-items");
  if (!cart.length) {
    items.innerHTML = '<p class="checkout-empty">O carrinho está vazio.</p>';
    return;
  }

  items.innerHTML = cart.map((item) => {
    const price = item.price === null ? "A definir" : formatPrice(item.price);
    const total = item.price === null ? "A definir" : formatPrice(item.price * item.quantity);
    return `<div class="checkout-item"><span>${escapeHtml(item.name)}<small>Quantidade: ${item.quantity} · ${price} cada</small></span><strong>${total}</strong></div>`;
  }).join("");
}

renderCheckout();
