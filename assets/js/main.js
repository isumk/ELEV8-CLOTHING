// ELEV8 Store - Main JavaScript Controller

class ProductController {
    constructor() {
        this.cart = this.loadCart();
        this.products = [];
        this.init();
    }

    init() {
        this.attachEventListeners();
        this.updateCartCount();
    }

    attachEventListeners() {
        // Mobile menu toggle
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');
        
        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('hidden');
            });
        }

        // Add to cart buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const productId = btn.dataset.productId;
                const productName = btn.dataset.productName;
                const productPrice = btn.dataset.productPrice;
                const productImage = btn.dataset.productImage;
                this.addToCart(productId, productName, productPrice, productImage);
                this.showNotification('Added to cart!');
            });
        });

        // Remove from cart
        document.querySelectorAll('.remove-from-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const productId = btn.dataset.productId;
                this.removeFromCart(productId);
            });
        });

        // Update cart quantity
        document.querySelectorAll('.cart-quantity-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const productId = e.target.dataset.productId;
                const quantity = parseInt(e.target.value);
                this.updateCartQuantity(productId, quantity);
            });
        });

        // Wishlist buttons
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                btn.classList.toggle('active');
                this.showNotification('Added to wishlist!');
            });
        });

        // Filter buttons
        document.querySelectorAll('[data-filter]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const filter = e.target.dataset.filter;
                this.filterProducts(filter);
            });
        });

        // Sort select
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortProducts(e.target.value);
            });
        }

        // Newsletter subscription
        const newsletterForm = document.getElementById('newsletter-form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = newsletterForm.querySelector('input[type="email"]').value;
                this.subscribeNewsletter(email);
            });
        }
    }

    addToCart(productId, productName, productPrice, productImage) {
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartCount();
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
        
        // If on cart page, refresh cart display
        const cartItems = document.getElementById('cart-items');
        if (cartItems) {
            this.renderCart();
        }
    }

    updateCartQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveCart();
                this.updateCartCount();
                this.renderCart();
            }
        }
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => {
            const price = parseFloat(item.price.replace('$', ''));
            return total + (price * item.quantity);
        }, 0).toFixed(2);
    }

    updateCartCount() {
        const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCounter = document.getElementById('cart-count');
        if (cartCounter) {
            cartCounter.textContent = count;
            cartCounter.classList.toggle('hidden', count === 0);
        }
    }

    renderCart() {
        const cartItems = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total');
        const emptyCart = document.getElementById('empty-cart');

        if (!cartItems) return;

        if (this.cart.length === 0) {
            cartItems.innerHTML = '';
            if (emptyCart) emptyCart.classList.remove('hidden');
            if (cartTotal) cartTotal.classList.add('hidden');
            return;
        }

        if (emptyCart) emptyCart.classList.add('hidden');
        if (cartTotal) cartTotal.classList.remove('hidden');

        cartItems.innerHTML = this.cart.map(item => `
            <div class="cart-item card flex justify-between items-start mb-4">
                <div class="flex gap-4">
                    <img src="${item.image}" alt="${item.name}" class="w-24 h-24 object-cover rounded">
                    <div>
                        <h4 class="font-semibold text-primary">${item.name}</h4>
                        <p class="text-secondary text-sm">${item.price}</p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <input type="number" min="1" value="${item.quantity}" class="cart-quantity-input w-16 px-2 py-1 border rounded" data-product-id="${item.id}">
                    <button class="remove-from-cart btn btn-outline text-xs" data-product-id="${item.id}">Remove</button>
                </div>
            </div>
        `).join('');

        if (cartTotal) {
            cartTotal.innerHTML = `<strong>Total: $${this.getCartTotal()}</strong>`;
        }

        this.attachEventListeners();
    }

    saveCart() {
        localStorage.setItem('elev8_cart', JSON.stringify(this.cart));
    }

    loadCart() {
        const saved = localStorage.getItem('elev8_cart');
        return saved ? JSON.parse(saved) : [];
    }

    filterProducts(filter) {
        // Update active button
        document.querySelectorAll('[data-filter]').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        // Filter and show products
        const products = document.querySelectorAll('[data-category]');
        products.forEach(product => {
            if (filter === 'all' || product.dataset.category === filter) {
                product.classList.remove('hidden');
            } else {
                product.classList.add('hidden');
            }
        });
    }

    sortProducts(sortBy) {
        const productsContainer = document.querySelector('[data-products-container]');
        if (!productsContainer) return;

        const products = Array.from(document.querySelectorAll('[data-category]'));
        const visible = products.filter(p => !p.classList.contains('hidden'));

        visible.sort((a, b) => {
            const priceA = parseFloat(a.dataset.price);
            const priceB = parseFloat(b.dataset.price);
            const ratingA = parseFloat(a.dataset.rating);
            const ratingB = parseFloat(b.dataset.rating);

            switch (sortBy) {
                case 'price-low':
                    return priceA - priceB;
                case 'price-high':
                    return priceB - priceA;
                case 'rating':
                    return ratingB - ratingA;
                case 'newest':
                    return parseInt(b.dataset.id) - parseInt(a.dataset.id);
                default:
                    return 0;
            }
        });

        visible.forEach(product => {
            productsContainer.appendChild(product);
        });
    }

    subscribeNewsletter(email) {
        if (!email) return;
        this.showNotification(`Thanks for subscribing, ${email}!`);
        localStorage.setItem('elev8_subscriber_email', email);
        document.getElementById('newsletter-form').reset();
    }

    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-3 rounded shadow-lg';
        notification.textContent = message;
        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.productController = new ProductController();
});

// Utility function for formatting price
function formatPrice(price) {
    if (typeof price === 'string') {
        return price;
    }
    return `$${price.toFixed(2)}`;
}

// Utility function for star rating
function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '★'.repeat(fullStars);
    if (hasHalfStar) stars += '☆';
    return stars;
}