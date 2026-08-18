// ============================================================
//  BrewTale — nav.js  (js/nav.js)
//  Injeta o header padrão na página via JS
// ============================================================

(function () {
  function buildHeader(activePage) {
    const user = Auth.getUser();
    const links = [
      { href: 'home.html',       label: 'Home',         id: 'home' },
      { href: 'cafeteria.html',  label: '☕ Cafeteria',  id: 'cafeteria' },
      { href: 'livraria.html',   label: '📚 Livraria',   id: 'livraria' },
      { href: 'characters.html', label: '🎭 Personagens', id: 'characters' },
      { href: 'loja.html',       label: '🛍️ Loja',       id: 'loja' },
      { href: 'watch.html',      label: '▶️ Episódios',   id: 'watch' },
      { href: 'contato.html',    label: 'Contato',      id: 'contato' },
    ];

    const navLinks = links.map(l =>
      `<a href="${l.href}" class="bt-nav__link${activePage === l.id ? ' active' : ''}">${l.label}</a>`
    ).join('');

    const isAdmin = user && ['admin','staff'].includes(user.role);
    const adminLink = isAdmin
      ? `<a href="admin.html" class="bt-nav__link" style="color:var(--caramel);font-weight:700;">⚙️ Admin</a>`
      : '';

    const userSection = user
      ? `<a href="perfil.html" class="bt-nav__link${activePage === 'perfil' ? ' active' : ''}">👤 ${user.nome.split(' ')[0]}</a>
         <button class="bt-nav__btn" onclick="handleLogout()">Sair</button>`
      : `<a href="login.html" class="bt-nav__btn">Entrar</a>`;

    const cartBtn = `<span class="bt-nav__cart">
      <button class="bt-nav__btn" onclick="toggleCart()" title="Carrinho">
        🛒 <span class="cart-badge" id="cart-badge">0</span>
      </button>
    </span>`;

    return `
    <header class="bt-header">
      <a href="home.html" class="bt-header__brand">
        <img src="assets/imgs-produtos/ccino.png" alt="BrewTale" class="bt-header__logo" onerror="this.style.display='none'">
        <span class="bt-header__title"><span>Brew</span>Tale <small style="font-size:0.65em;opacity:0.7;">Café AU</small></span>
      </a>
      <nav class="bt-nav">
        ${navLinks}
        ${adminLink}
        ${cartBtn}
        ${userSection}
      </nav>
    </header>
    `;
  }

  window.injectNav = function (activePage = '') {
    const placeholder = document.getElementById('nav-placeholder');
    if (placeholder) {
      placeholder.outerHTML = buildHeader(activePage);
    } else {
      document.body.insertAdjacentHTML('afterbegin', buildHeader(activePage));
    }
    Cart.updateBadge();
  };
})();

// ── Mini Cart Drawer ──────────────────────────────────────────
function toggleCart() {
  let drawer = document.getElementById('cart-drawer');
  if (!drawer) {
    drawer = buildCartDrawer();
    document.body.appendChild(drawer);
  } else {
    renderCartDrawer(drawer);
  }
  drawer.classList.toggle('open');
}

function buildCartDrawer() {
  const drawer = document.createElement('div');
  drawer.id = 'cart-drawer';
  drawer.innerHTML = `
    <div class="cart-drawer__overlay" onclick="toggleCart()"></div>
    <div class="cart-drawer__panel">
      <div class="cart-drawer__header">
        <h3>🛒 Carrinho</h3>
        <button onclick="toggleCart()">✕</button>
      </div>
      <div class="cart-drawer__items" id="cart-items-list"></div>
      <div class="cart-drawer__footer">
        <div class="cart-drawer__total" id="cart-total-val"></div>
        <a href="checkout.html" class="btn btn--primary btn--full">Finalizar Pedido</a>
        <button class="btn btn--secondary btn--full btn--sm" onclick="Cart.clear();renderCartDrawer(document.getElementById('cart-drawer'))">Limpar</button>
      </div>
    </div>
  `;
  // Inline styles for the drawer
  const style = document.createElement('style');
  style.textContent = `
    #cart-drawer { position:fixed; inset:0; z-index:3000; pointer-events:none; }
    #cart-drawer.open { pointer-events:all; }
    .cart-drawer__overlay { position:absolute; inset:0; background:rgba(0,0,0,0.45); opacity:0; transition:.3s; }
    #cart-drawer.open .cart-drawer__overlay { opacity:1; }
    .cart-drawer__panel { position:absolute; top:0; right:0; bottom:0; width:360px; max-width:100vw; background:#fffaf5; box-shadow:-8px 0 32px rgba(90,62,43,0.18); display:flex; flex-direction:column; transform:translateX(100%); transition:.35s cubic-bezier(.4,0,.2,1); }
    #cart-drawer.open .cart-drawer__panel { transform:translateX(0); }
    .cart-drawer__header { display:flex; justify-content:space-between; align-items:center; padding:20px 20px 16px; border-bottom:1px solid #e0d3c2; }
    .cart-drawer__header h3 { font-family:'Playfair Display',serif; font-size:1.2rem; color:#5a3e2b; }
    .cart-drawer__header button { background:none; border:none; font-size:1.4rem; cursor:pointer; color:#8a7060; }
    .cart-drawer__items { flex:1; overflow-y:auto; padding:16px 20px; display:flex; flex-direction:column; gap:12px; }
    .cart-item { display:flex; gap:12px; align-items:center; background:#fff; border-radius:10px; padding:10px; box-shadow:0 2px 6px rgba(0,0,0,.06); }
    .cart-item__info { flex:1; }
    .cart-item__name { font-weight:600; color:#5a3e2b; font-size:.9rem; }
    .cart-item__price { color:#b8763a; font-size:.85rem; }
    .cart-item__qty { display:flex; align-items:center; gap:6px; }
    .cart-item__qty button { background:#e0d3c2; border:none; width:24px; height:24px; border-radius:6px; cursor:pointer; font-weight:700; }
    .cart-drawer__footer { padding:16px 20px; border-top:1px solid #e0d3c2; display:flex; flex-direction:column; gap:8px; }
    .cart-drawer__total { font-size:1.1rem; font-weight:700; color:#5a3e2b; text-align:right; }
  `;
  document.head.appendChild(style);
  renderCartDrawer(drawer);
  return drawer;
}

function renderCartDrawer(drawer) {
  const list = drawer.querySelector('#cart-items-list');
  const totalEl = drawer.querySelector('#cart-total-val');
  const items = Cart.get();
  if (!items.length) {
    list.innerHTML = '<div class="empty-state"><div class="empty-state__icon">🛒</div><p>Carrinho vazio</p></div>';
    totalEl.textContent = '';
    return;
  }
  list.innerHTML = items.map(i => `
    <div class="cart-item">
      <div class="cart-item__info">
        <div class="cart-item__name">${i.nome}</div>
        <div class="cart-item__price">${formatCurrency(i.preco * (i.qty||1))}</div>
      </div>
      <div class="cart-item__qty">
        <button onclick="cartQty('${i.id}','${i.tipo}',-1)">−</button>
        <span>${i.qty||1}</span>
        <button onclick="cartQty('${i.id}','${i.tipo}',1)">+</button>
      </div>
      <button onclick="Cart.remove('${i.id}','${i.tipo}');renderCartDrawer(document.getElementById('cart-drawer'))" style="background:none;border:none;color:#c0392b;cursor:pointer;font-size:1rem;">✕</button>
    </div>
  `).join('');
  totalEl.textContent = 'Total: ' + formatCurrency(Cart.total());
}

function cartQty(id, tipo, delta) {
  const items = Cart.get();
  const item = items.find(i => i.id == id && i.tipo === tipo);
  if (!item) return;
  item.qty = Math.max(1, (item.qty || 1) + delta);
  Cart.save(items);
  renderCartDrawer(document.getElementById('cart-drawer'));
}
