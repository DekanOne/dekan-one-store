(() => {
  const storageKey = "dekan-one-bottle-cart-v1";

  function read() {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];
    const cart = JSON.parse(stored);
    if (!Array.isArray(cart)) throw new TypeError("O carrinho guardado tem um formato inválido.");
    if (cart.some((item) =>
      typeof item.name !== "string" ||
      !(item.price === null || (Number.isFinite(item.price) && item.price >= 0)) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    )) {
      throw new TypeError("Um artigo guardado no carrinho tem dados inválidos.");
    }
    return cart;
  }

  function save(cart) {
    if (!Array.isArray(cart)) throw new TypeError("O carrinho tem um formato inválido.");
    localStorage.setItem(storageKey, JSON.stringify(cart));
  }

  function add(name, price, quantity = 1) {
    if (typeof name !== "string" || name.trim() === "") throw new TypeError("O artigo tem de ter um nome.");
    if (!(price === null || (Number.isFinite(price) && price >= 0))) throw new TypeError("O preço do artigo é inválido.");
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new RangeError("A quantidade deve estar entre 1 e 99.");
    const cart = read();
    const existing = cart.find((item) => item.name === name);
    if (existing) {
      if (existing.quantity + quantity > 99) throw new RangeError("O carrinho não pode conter mais de 99 unidades do mesmo artigo.");
      existing.quantity += quantity;
      existing.price = price;
    }
    else cart.push({ name, price, quantity });
    save(cart);
    return cart;
  }

  window.DekanCart = { read, save, add };
})();
