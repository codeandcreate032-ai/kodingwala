// Shopping Cart Functionality
document.addEventListener('DOMContentLoaded', function () {
    // Initialize cart from localStorage
    let cart = JSON.parse(localStorage.getItem('trendyThreadsCart')) || [];

    // Update cart count
    function updateCartCount() {
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
        }
    }

    // Save cart to localStorage
    function saveCart() {
        localStorage.setItem('trendyThreadsCart', JSON.stringify(cart));
        updateCartCount();
    }

    // Show ephemeral notification
    function showNotification(message) {
        const existing = document.querySelector('.cart-notification');
        if (existing) existing.remove();

        const notif = document.createElement('div');
        notif.className = 'cart-notification';
        // minimal inline styles so it is visible even without CSS
        notif.style.position = 'fixed';
        notif.style.right = '20px';
        notif.style.bottom = '20px';
        notif.style.background = '#222';
        notif.style.color = '#fff';
        notif.style.padding = '10px 14px';
        notif.style.borderRadius = '6px';
        notif.style.boxShadow = '0 6px 18px rgba(0,0,0,0.2)';
        notif.style.zIndex = 9999;
        notif.textContent = message;
        document.body.appendChild(notif);
        setTimeout(() => notif.remove(), 3000);
    }

    // Update cart summary (subtotal, tax, total) if elements exist
    function updateCartSummary() {
        const subtotalEl = document.getElementById('cart-subtotal');
        const taxEl = document.getElementById('cart-tax');
        const totalEl = document.getElementById('cart-total');

        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const tax = +(subtotal * 0.08).toFixed(2); // example 8% tax
        const total = +(subtotal + tax).toFixed(2);

        if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
        if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
    }

    // Render cart items on cart.html
    function renderCartItems() {
        const cartItemsList = document.getElementById('cart-items-list');
        const cartEmpty = document.getElementById('cart-empty');

        if (!cartItemsList) return;

        if (cart.length === 0) {
            if (cartEmpty) cartEmpty.style.display = 'block';
            cartItemsList.style.display = 'none';
            updateCartSummary();
            return;
        }

        if (cartEmpty) cartEmpty.style.display = 'none';
        cartItemsList.style.display = 'block';

        cartItemsList.innerHTML = '';

        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-image" />
                <div class="cart-item-info">
                    <h3 class="cart-item-name">${item.name}</h3>
                    <div class="price">
                        <span class="current-price">$${item.price.toFixed(2)}</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-control">
                            <button class="decrease-quantity" data-id="${item.id}">-</button>
                            <input type="text" value="${item.quantity}" readonly />
                            <button class="increase-quantity" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-item" data-id="${item.id}">Remove</button>
                    </div>
                </div>
            `;
            cartItemsList.appendChild(cartItem);
        });

        // Add event listeners to quantity controls
        cartItemsList.querySelectorAll('.decrease-quantity').forEach(button => {
            button.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                if (item && item.quantity > 1) {
                    item.quantity--;
                    saveCart();
                    renderCartItems();
                    updateCartSummary();
                }
            });
        });

        cartItemsList.querySelectorAll('.increase-quantity').forEach(button => {
            button.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                if (item) {
                    item.quantity++;
                    saveCart();
                    renderCartItems();
                    updateCartSummary();
                }
            });
        });

        cartItemsList.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                cart = cart.filter(item => item.id !== id);
                saveCart();
                renderCartItems();
                updateCartSummary();
            });
        });

        updateCartSummary();
    }

    // Add to cart functionality
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            const name = this.getAttribute('data-name') || 'Product';
            const price = parseFloat(this.getAttribute('data-price')) || 0;

            // Check if item already exists in cart
            const existingItem = cart.find(item => item.id === id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    quantity: 1,
                    image: `https://picsum.photos/seed/product${encodeURIComponent(id)}/500/600.jpg`
                });
            }

            saveCart();

            // Show success message
            showNotification('Product added to cart!');
        });
    });

    // Clear cart button (if exists)
    const clearCartBtn = document.getElementById('clear-cart');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            cart = [];
            saveCart();
            renderCartItems();
            showNotification('Cart cleared.');
        });
    }

    // Checkout button (if exists)
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            if (cart.length === 0) {
                showNotification('Your cart is empty.');
                return;
            }
            // placeholder behavior
            showNotification('Proceeding to checkout (demo).');
            // In real app, redirect to checkout page or open payment modal
            // window.location.href = '/checkout.html';
        });
    }

    // Initial render & count update
    updateCartCount();
    renderCartItems();
});