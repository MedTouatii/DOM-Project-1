// + / - buttons logic
// Select buttons using querySelectorAll for consistency
const plusButtons = Array.from(document.querySelectorAll('.fa-plus-circle'));
const minusButtons = Array.from(document.querySelectorAll('.fa-minus-circle'));

function toNumber(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
}

// Parse price strings like "120 $" or "120" into a number
function parsePrice(text) {
    if (!text) return 0;
    // remove non-digit, non-dot, non-comma characters
    const cleaned = text.replace(/[^0-9.,-]+/g, '').replace(',', '.');
    return toNumber(cleaned);
}

// Recalculate total price by iterating product cards
function recalcTotal() {
    const productCards = Array.from(document.querySelectorAll('.product-card'));
    let total = 0;
    productCards.forEach(card => {
        const priceEl = card.querySelector('.unit-price');
        const qtyEl = card.querySelector('.quantity');
        const price = parsePrice(priceEl ? priceEl.textContent : '0');
        const qty = toNumber(qtyEl ? qtyEl.textContent : '0');
        total += price * qty;
    });
    const totalEl = document.querySelector('.total');
    if (totalEl) totalEl.textContent = total + ' $';
}

// When the + is after the quantity (as in updated HTML), we use previousElementSibling
plusButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const qtyEl = btn.previousElementSibling; // quantity is before the plus in markup
        if (!qtyEl) return;
        const current = toNumber(qtyEl.textContent);
        qtyEl.textContent = current + 1;
        recalcTotal();
    });
});

// When the - is before the quantity, nextElementSibling is the qty element
minusButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const qtyEl = btn.nextElementSibling; // quantity is after the minus in markup
        if (!qtyEl) return;
        const current = toNumber(qtyEl.textContent);
        if (current > 0) qtyEl.textContent = current - 1;
        recalcTotal();
    });
});

// Heart (favorite) toggle
function initHearts() {
    const hearts = Array.from(document.querySelectorAll('.fa-heart'));
    hearts.forEach(hr => {
        // Ensure it's keyboard accessible
        hr.setAttribute('tabindex', '0');
        hr.setAttribute('role', 'button');
        hr.setAttribute('aria-pressed', 'false');

        function toggle() {
            const liked = hr.classList.toggle('liked');
            hr.setAttribute('aria-pressed', liked ? 'true' : 'false');
        }

        hr.addEventListener('click', toggle);
        hr.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle();
            }
        });
    });
}

// Initialize hearts on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHearts);
} else {
    initHearts();
}

// Trash (delete) handlers
function initTrash() {
    const trashes = Array.from(document.querySelectorAll('.fa-trash-alt'));
    trashes.forEach(btn => {
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('role', 'button');

        function removeItem() {
            const productCard = btn.closest('.product-card');
            if (!productCard) return;
            const wrapper = productCard.closest('.card-body');
            // animate removal if wrapper exists
            const target = wrapper || productCard;
            target.classList.add('removing');
            setTimeout(() => {
                target.remove();
                recalcTotal();
            }, 180);
        }

        btn.addEventListener('click', removeItem);
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                removeItem();
            }
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTrash);
} else {
    initTrash();
}

// Theme toggle: persist choice in localStorage
function initThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;

    function applyTheme(dark) {
        if (dark) document.documentElement.classList.add('dark-theme');
        else document.documentElement.classList.remove('dark-theme');
        toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
        const icon = toggle.querySelector('i');
        if (icon) icon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
        // update title and sr-only status for accessibility
        toggle.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
        let sr = toggle.querySelector('.sr-only');
        if (!sr) {
            sr = document.createElement('span');
            sr.className = 'sr-only';
            toggle.appendChild(sr);
        }
        sr.textContent = dark ? 'Dark mode on' : 'Light mode on';
    }

    // load saved preference
    const saved = localStorage.getItem('theme-dark');
    const isDark = saved === '1' || (saved === null && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    applyTheme(isDark);

    toggle.addEventListener('click', () => {
        const nowDark = document.documentElement.classList.toggle('dark-theme');
        applyTheme(nowDark);
        localStorage.setItem('theme-dark', nowDark ? '1' : '0');
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeToggle);
} else {
    initThemeToggle();
}

