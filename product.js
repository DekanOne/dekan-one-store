const cartCount = document.querySelector("#cart-count");
const purchaseForm = document.querySelector("#product-purchase");
const toast = document.querySelector("#product-toast");
const product = window.DEKAN_PRODUCT;

function formatPrice(value) {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(value);
}

function updateCartCount() {
  const count = window.DekanCart.read().reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = count;
}

document.querySelector("#product-description").textContent = product.description;
document.querySelector("#product-price").textContent =
  product.price === null ? "PREÇO A DEFINIR" : formatPrice(product.price);
purchaseForm.querySelector("[data-add]").dataset.price = product.price === null ? "" : String(product.price);

purchaseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = purchaseForm.querySelector("[data-add]");
  const quantityInput = purchaseForm.querySelector("#quantity");
  if (!quantityInput.reportValidity()) return;
  const quantity = Number(quantityInput.value);
  const price = product.price;
  window.DekanCart.add(button.dataset.add, price, quantity);
  updateCartCount();
  toast.textContent = quantity === 1
    ? `${button.dataset.add} adicionado ao carrinho`
    : `${quantity} unidades de ${button.dataset.add} adicionadas ao carrinho`;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
});

document.querySelectorAll(".gallery-view").forEach((button) => {
  button.addEventListener("click", () => {
    const view = button.dataset.view;
    document.querySelector(".product-image-stage").dataset.view = view;
    document.querySelector("#gallery-caption").textContent =
      view === "detail" ? "DEKAN ONE · PORMENOR D1 AMPLIADO" : "DEKAN ONE · VISTA COMPLETA";
    document.querySelectorAll(".gallery-view").forEach((viewButton) => {
      const selected = viewButton === button;
      viewButton.classList.toggle("active", selected);
      viewButton.setAttribute("aria-pressed", String(selected));
    });
  });
});

updateCartCount();
