'use strict';

// Category filters
const categoryButtons = document.querySelectorAll('.category-btn');
const products = document.querySelectorAll('.product-item');
categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        const category = button.dataset.category;
        categoryButtons.forEach(item => {
            const active = item === button;
            item.classList.toggle('active', active);
            item.setAttribute('aria-pressed', String(active));
        });
        products.forEach(product => {
            product.hidden = category !== 'all' && product.dataset.category !== category;
        });
    });
});

// Shopping basket
const basket = new Map();
const cartCount = document.getElementById('cartCount');
const basketDialog = document.getElementById('basketDialog');
const basketItems = document.getElementById('basketItems');
const basketTotal = document.getElementById('basketTotal');
const clearButton = document.querySelector('.clear-basket');
const status = document.getElementById('cartStatus');
const formatMoney = cents => `$${(cents / 100).toFixed(2)}`;
const feedbackTimers = new WeakMap();

function renderBasket() {
    let count = 0;
    let total = 0;
    basketItems.replaceChildren();
    for (const [name, item] of basket) {
        count += item.quantity;
        total += item.price * item.quantity;
        const row = document.createElement('div');
        row.className = 'basket-line';
        const details = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = name;
        const price = document.createElement('p');
        price.textContent = `${formatMoney(item.price)} each · ${formatMoney(item.price * item.quantity)}`;
        details.append(title, price);
        const controls = document.createElement('div');
        controls.className = 'quantity-controls';
        const minus = document.createElement('button');
        minus.type = 'button';
        minus.textContent = '−';
        minus.setAttribute('aria-label', `Remove one ${name}`);
        minus.addEventListener('click', () => changeQuantity(name, -1));
        const quantity = document.createElement('span');
        quantity.textContent = item.quantity;
        const plus = document.createElement('button');
        plus.type = 'button';
        plus.textContent = '+';
        plus.setAttribute('aria-label', `Add one ${name}`);
        plus.addEventListener('click', () => changeQuantity(name, 1));
        controls.append(minus, quantity, plus);
        row.append(details, controls);
        basketItems.append(row);
    }
    if (!count) {
        const empty = document.createElement('p');
        empty.className = 'empty-basket';
        empty.textContent = 'Your basket is empty. Add something from the menu!';
        basketItems.append(empty);
    }
    cartCount.textContent = count;
    basketTotal.textContent = formatMoney(total);
    clearButton.disabled = count === 0;
}

function changeQuantity(name, amount) {
    const item = basket.get(name);
    if (!item) return;
    item.quantity += amount;
    if (item.quantity <= 0) basket.delete(name);
    renderBasket();
}

document.querySelectorAll('.add-btn').forEach(button => {
    button.addEventListener('click', () => {
        const card = button.closest('.product-card');
        const name = button.dataset.name;
        const price = Math.round(Number(card.querySelector('.product-bottom strong').textContent.replace(/[^\d.]/g, '')) * 100);
        if (!Number.isFinite(price)) return;
        const item = basket.get(name) || { price, quantity: 0 };
        item.quantity++;
        basket.set(name, item);
        renderBasket();
        status.textContent = `${name} added to basket. ${cartCount.textContent} items.`;
        clearTimeout(feedbackTimers.get(button));
        button.textContent = '✓';
        button.classList.add('is-added');
        feedbackTimers.set(button, setTimeout(() => {
            button.textContent = '+';
            button.classList.remove('is-added');
        }, 800));
    });
});

document.querySelector('.basket-btn').addEventListener('click', () => {
    renderBasket();
    basketDialog.showModal();
});
document.querySelector('.close-basket').addEventListener('click', () => basketDialog.close());
clearButton.addEventListener('click', () => { basket.clear(); renderBasket(); });
basketDialog.addEventListener('click', event => {
    if (event.target !== basketDialog) return;
    const rect = basketDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) basketDialog.close();
});
renderBasket();

// Mobile navigation and scroll effect
const toggle = document.querySelector('.navbar-toggler');
const menu = document.getElementById('mainNavbar');
function closeMenu() {
    menu.classList.remove('show');
    toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('show');
    toggle.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav-link, .order-btn').forEach(link => link.addEventListener('click', () => {
    closeMenu();
    document.querySelectorAll('.nav-link').forEach(item => item.classList.toggle('active', item.getAttribute('href') === link.getAttribute('href')));
    if (link.getAttribute('href') === '#gallery') categoryButtons[0].click();
}));
document.querySelectorAll('.footer-links a[href="#gallery"]').forEach(link => link.addEventListener('click', () => categoryButtons[0].click()));
const navbar = document.querySelector('.cafe-navbar');
function updateNavbar() { navbar.classList.toggle('shadow-sm', window.scrollY > 100); }
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

// Local fallback: missing or blocked remote images never show a broken image icon.
document.querySelectorAll('img').forEach(img => {
    function fallback() {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = 'true';
        img.src = img.dataset.fallback || 'images/menu-placeholder.svg';
    }
    img.addEventListener('error', fallback);
    if (img.complete && img.naturalWidth === 0) fallback();
});
