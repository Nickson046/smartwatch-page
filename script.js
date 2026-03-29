/* ============================================================
   GRYX — script.js
   Gallery, zoom, selectors, cart
   ============================================================ */

// ── STATE ──────────────────────────────────────────────────
const state = {
  cart: [],
  selectedColor: 'Obsidian Black',
  selectedSize: '40mm',
  cartOpen: false
};

// ── CART ───────────────────────────────────────────────────
const cartPanel    = document.getElementById('cartPanel');
const cartOverlay  = document.getElementById('cartOverlay');
const cartBody     = document.getElementById('cartBody');
const cartFooter   = document.getElementById('cartFooter');
const cartCount    = document.getElementById('cartCount');
const cartTotal    = document.getElementById('cartTotal');

function openCart() {
  state.cartOpen = true;
  cartPanel.classList.add('open');
  cartOverlay.classList.add('open');
}
function closeCart() {
  state.cartOpen = false;
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
}

document.getElementById('cartToggle').addEventListener('click', () => {
  state.cartOpen ? closeCart() : openCart();
});
document.getElementById('cartClose').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function addToCart(name, price, color = '', size = '') {
  const item = { id: Date.now(), name, price, color, size };
  state.cart.push(item);
  renderCart();
  flashCartButton();
  openCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  renderCart();
}

function renderCart() {
  const total = state.cart.reduce((sum, i) => sum + i.price, 0);
  cartCount.textContent = state.cart.length;
  cartTotal.textContent = `$${total.toLocaleString()}`;

  if (state.cart.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <p>Your cart is empty.</p>
        <span>Add something beautiful.</span>
      </div>`;
    cartFooter.style.display = 'none';
    return;
  }

  cartFooter.style.display = 'block';
  cartBody.innerHTML = state.cart.map(item => `
    <div class="cart-item" id="item-${item.id}">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-meta">
          ${item.color ? item.color : ''}
          ${item.color && item.size ? ' · ' : ''}
          ${item.size ? item.size : ''}
        </div>
      </div>
      <div class="cart-item-price">$${item.price}</div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</button>
    </div>
  `).join('');
}

function flashCartButton() {
  const btn = document.getElementById('cartToggle');
  btn.style.borderColor = 'var(--gold)';
  btn.style.color = 'var(--gold)';
  btn.style.transform = 'scale(1.05)';
  setTimeout(() => {
    btn.style.borderColor = '';
    btn.style.color = '';
    btn.style.transform = '';
  }, 500);
}

// ── HERO ADD TO CART ────────────────────────────────────────
document.getElementById('addToCart').addEventListener('click', () => {
  addToCart('GRYX Series X', 449, state.selectedColor, state.selectedSize);
});

// ── RELATED ADD TO CART ─────────────────────────────────────
document.querySelectorAll('.related-add').forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.dataset.name;
    const price = parseInt(btn.dataset.price, 10);
    addToCart(name, price);
  });
});

// ── COLOR SELECTOR ──────────────────────────────────────────
const colorBtns  = document.querySelectorAll('.color-btn');
const colorLabel = document.getElementById('colorLabel');

colorBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    colorBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedColor = btn.dataset.label;
    colorLabel.textContent = btn.dataset.label;

    // small ripple feedback
    btn.style.transform = 'scale(1.3)';
    setTimeout(() => { btn.style.transform = ''; }, 200);
  });
});

// ── SIZE SELECTOR ───────────────────────────────────────────
const sizeBtns = document.querySelectorAll('.size-btn');

sizeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    sizeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedSize = btn.dataset.size;
  });
});

// ── IMAGE GALLERY ───────────────────────────────────────────
const mainImage    = document.getElementById('mainImage');
const thumbs       = document.querySelectorAll('.thumb');

thumbs.forEach(thumb => {
  thumb.addEventListener('click', () => {
    thumbs.forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');

    const newSrc = thumb.dataset.src;
    mainImage.style.opacity = '0';
    setTimeout(() => {
      mainImage.src = newSrc;
      mainImage.style.opacity = '1';
    }, 200);

    // Update zoom result background
    zoomResult.style.backgroundImage = `url('${newSrc}')`;
  });
});

// ── IMAGE ZOOM ON HOVER ─────────────────────────────────────
const zoomContainer = document.getElementById('zoomContainer');
const zoomLens      = document.getElementById('zoomLens');
const zoomResult    = document.getElementById('zoomResult');

let zoomReady = false;

mainImage.addEventListener('load', setupZoom);
// Setup if image is already loaded (cached)
if (mainImage.complete) setupZoom();

function setupZoom() {
  zoomReady = true;
  const imgW = mainImage.naturalWidth  || mainImage.offsetWidth  * 2;
  const imgH = mainImage.naturalHeight || mainImage.offsetHeight * 2;

  const zoomW  = zoomResult.offsetWidth  || 320;
  const zoomH  = zoomResult.offsetHeight || 320;
  const lensW  = zoomLens.offsetWidth    || 100;
  const lensH  = zoomLens.offsetHeight   || 100;

  const ratioX = imgW / lensW;
  const ratioY = imgH / lensH;

  zoomResult.style.backgroundSize = `${zoomW * ratioX}px ${zoomH * ratioY}px`;
  zoomResult.style.backgroundImage = `url('${mainImage.src}')`;
}

zoomContainer.addEventListener('mousemove', (e) => {
  if (!zoomReady) return;

  const rect   = mainImage.getBoundingClientRect();
  const lensW  = zoomLens.offsetWidth;
  const lensH  = zoomLens.offsetHeight;
  const zoomW  = zoomResult.offsetWidth  || 320;
  const zoomH  = zoomResult.offsetHeight || 320;

  let x = e.clientX - rect.left  - lensW / 2;
  let y = e.clientY - rect.top   - lensH / 2;

  x = Math.max(0, Math.min(x, rect.width  - lensW));
  y = Math.max(0, Math.min(y, rect.height - lensH));

  zoomLens.style.left = `${x}px`;
  zoomLens.style.top  = `${y}px`;

  const imgW = mainImage.naturalWidth  || rect.width  * 2;
  const imgH = mainImage.naturalHeight || rect.height * 2;

  const ratioX = imgW / lensW;
  const ratioY = imgH / lensH;

  const bgX = -(x * (zoomW / rect.width)  * ratioX * (rect.width / imgW));
  const bgY = -(y * (zoomH / rect.height) * ratioY * (rect.height / imgH));

  // Simpler, reliable approach
  const scaleX = zoomW / lensW;
  const scaleY = zoomH / lensH;

  zoomResult.style.backgroundSize  = `${rect.width * scaleX}px ${rect.height * scaleY}px`;
  zoomResult.style.backgroundPosition = `-${x * scaleX}px -${y * scaleY}px`;
});

zoomContainer.addEventListener('mouseleave', () => {
  zoomLens.style.opacity  = '0';
  zoomResult.style.opacity = '0';
});
zoomContainer.addEventListener('mouseenter', () => {
  zoomResult.style.backgroundImage = `url('${mainImage.src}')`;
  // opacity handled by CSS :hover
});

// ── SCROLL FADE-IN ──────────────────────────────────────────
const fadeCandidates = [
  ...document.querySelectorAll('.feature-card'),
  ...document.querySelectorAll('.review-card'),
  ...document.querySelectorAll('.related-card'),
  ...document.querySelectorAll('.spec-row'),
];

fadeCandidates.forEach((el, i) => {
  el.classList.add('fade-in');
  el.style.transitionDelay = `${(i % 4) * 80}ms`;
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

fadeCandidates.forEach(el => observer.observe(el));

// ── INITIAL RENDER ──────────────────────────────────────────
renderCart();
