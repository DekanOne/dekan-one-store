const cart = window.DekanCart.read();
const cartCount = document.querySelector("#cart-count");
const drawerCount = document.querySelector("#drawer-count");
const cartItems = document.querySelector("#cart-items");
const subtotal = document.querySelector("#cart-subtotal");
const drawer = document.querySelector("#cart-drawer");
const backdrop = document.querySelector("#cart-backdrop");
const toast = document.querySelector("#toast");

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

document.querySelectorAll("[data-product-price]").forEach((element) => {
  element.textContent = window.DEKAN_PRODUCT.price === null
    ? "PREÇO A ANUNCIAR"
    : formatPrice(window.DEKAN_PRODUCT.price);
});

function renderCart() {
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const hasUnknownPrice = cart.some((item) => item.price === null);

  cartCount.textContent = quantity;
  drawerCount.textContent = `(${quantity})`;
  subtotal.textContent = cart.length === 0 ? "—" : hasUnknownPrice ? "A definir" : formatPrice(total);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Ainda não tens produtos no carrinho.</p>';
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => {
    const price = item.price === null ? "A definir" : formatPrice(item.price);
    const itemTotal = item.price === null ? "A definir" : formatPrice(item.price * item.quantity);
    return `
      <div class="cart-row">
        <div class="cart-item-copy"><strong>${escapeHtml(item.name)}</strong><p>${item.quantity} × ${price}</p></div>
        <div class="cart-item-actions">
          <strong>${itemTotal}</strong>
          <div class="cart-quantity" aria-label="Quantidade">
            <button type="button" data-quantity="-1" data-index="${index}" aria-label="Diminuir quantidade">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="1" data-index="${index}" aria-label="Aumentar quantidade">+</button>
          </div>
          <button class="remove-item" type="button" data-remove="${index}">REMOVER</button>
        </div>
      </div>
    `;
  }).join("");
}

function setCartOpen(isOpen) {
  drawer.classList.toggle("open", isOpen);
  drawer.setAttribute("aria-hidden", String(!isOpen));
  backdrop.hidden = !isOpen;
  document.body.classList.toggle("cart-open", isOpen);
  if (isOpen) document.querySelector("#close-cart").focus();
}

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  const quantityButton = event.target.closest("[data-quantity]");
  if (removeButton) {
    cart.splice(Number(removeButton.dataset.remove), 1);
  } else if (quantityButton) {
    const index = Number(quantityButton.dataset.index);
    const nextQuantity = cart[index].quantity + Number(quantityButton.dataset.quantity);
    if (nextQuantity < 1) return;
    if (nextQuantity > 99) {
      toast.textContent = "O limite é 99 unidades por artigo.";
      toast.classList.add("show");
      window.setTimeout(() => toast.classList.remove("show"), 2200);
      return;
    }
    cart[index].quantity = nextQuantity;
  } else {
    return;
  }
  window.DekanCart.save(cart);
  renderCart();
});

document.querySelector("#open-cart").addEventListener("click", () => setCartOpen(true));
document.querySelector("#close-cart").addEventListener("click", () => setCartOpen(false));
backdrop.addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && drawer.classList.contains("open")) setCartOpen(false);
});

renderCart();
if (new URLSearchParams(window.location.search).has("cart")) setCartOpen(true);
