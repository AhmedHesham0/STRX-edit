// ── CART (localStorage) ──────────────────────────────────────
const CART_KEY = 'strx_cart';
const VALID_IDS = ['strx-1pack', 'strx-2pack', 'strx-3pack'];

// Purge any stale / demo items from old versions
(function purgeStaleCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        if (!raw) return;
        const cart = JSON.parse(raw);
        const clean = cart.filter(i => VALID_IDS.includes(i.id));
        if (clean.length !== cart.length) {
            localStorage.setItem(CART_KEY, JSON.stringify(clean));
        }
    } catch(e) {
        localStorage.removeItem(CART_KEY);
    }
})();

function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function addToCart(item) {
    const cart = getCart();
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
        existing.qty += item.qty;
    } else {
        cart.push({ ...item });
    }
    saveCart(cart);
    updateBadge();
    showToast(`${item.name} added to cart!`);
}
function removeFromCart(id) {
    const cart = getCart().filter(i => i.id !== id);
    saveCart(cart);
    updateBadge();
}
function clearCart() {
    localStorage.removeItem(CART_KEY);
    updateBadge();
}
function getCartTotal() {
    return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}
function getCartCount() {
    return getCart().reduce((sum, i) => sum + i.qty, 0);
}

// ── BADGE ────────────────────────────────────────────────────
function updateBadge() {
    const badge = document.querySelector('.cart-badge');
    if (!badge) return;
    const count = getCartCount();
    badge.textContent = count;
    badge.classList.toggle('show', count > 0);
}

// ── TOAST ────────────────────────────────────────────────────
function showToast(msg) {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── NAVBAR ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    updateBadge();

    // Scroll shrink
    const nav = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        nav && nav.classList.toggle('scrolled', window.pageYOffset > 50);
    });

    // Hamburger
    const ham = document.querySelector('.hamburger');
    const links = document.querySelector('.nav-links');
    if (ham && links) {
        ham.addEventListener('click', () => {
            ham.classList.toggle('open');
            links.classList.toggle('open');
        });
        links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
            ham.classList.remove('open');
            links.classList.remove('open');
        }));
        document.addEventListener('click', e => {
            if (!ham.contains(e.target) && !links.contains(e.target)) {
                ham.classList.remove('open');
                links.classList.remove('open');
            }
        });
    }

    // Reveal on scroll
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

    // Active nav link
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a => {
        const href = a.getAttribute('href');
        if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
    });
});
