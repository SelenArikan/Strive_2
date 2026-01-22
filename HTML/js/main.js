/**
 * STRIVE - Main JavaScript
 * Core functionality and API interactions
 */

// API Base URL - Update this for production
const API_BASE_URL = '/api';

/**
 * Products API Module
 */
const ProductsAPI = {
    /**
     * Fetch all products
     */
    async getAll() {
        try {
            // For static server, use products.json directly
            // For PHP server, this would be /api/products
            const response = await fetch('/api/products.json');
            const data = await response.json();
            return data.products || [];
        } catch (error) {
            console.error('Error fetching products:', error);
            return [];
        }
    },

    /**
     * Fetch single product by ID
     */
    async getById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/products/${id}`);
            const data = await response.json();
            return data.product || null;
        } catch (error) {
            console.error('Error fetching product:', error);
            return null;
        }
    },

    /**
     * Track analytics event
     */
    async trackEvent(type, productId = null) {
        try {
            await fetch(`${API_BASE_URL}/analytics`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, productId })
            });
        } catch (error) {
            console.error('Analytics error:', error);
        }
    }
};

/**
 * Mobile Menu Module
 */
const MobileMenu = {
    overlay: null,
    panel: null,
    isOpen: false,

    init() {
        this.overlay = document.querySelector('.mobile-overlay');
        this.panel = document.querySelector('.mobile-panel');

        // Setup toggle buttons
        document.querySelectorAll('.mobile-menu-btn').forEach(btn => {
            btn.addEventListener('click', () => this.toggle());
        });

        // Close button
        document.querySelectorAll('.mobile-menu-close').forEach(btn => {
            btn.addEventListener('click', () => this.close());
        });

        // Close on overlay click
        if (this.overlay) {
            this.overlay.addEventListener('click', () => this.close());
        }

        // Close on link click
        document.querySelectorAll('.mobile-menu-link').forEach(link => {
            link.addEventListener('click', () => this.close());
        });
    },

    toggle() {
        this.isOpen ? this.close() : this.open();
    },

    open() {
        if (this.overlay) this.overlay.classList.add('active');
        if (this.panel) this.panel.classList.add('active');
        document.body.style.overflow = 'hidden';
        this.isOpen = true;
    },

    close() {
        if (this.overlay) this.overlay.classList.remove('active');
        if (this.panel) this.panel.classList.remove('active');
        document.body.style.overflow = '';
        this.isOpen = false;
    }
};

/**
 * Search Module
 */
const Search = {
    dropdown: null,
    input: null,
    resultsContainer: null,
    products: [],
    isOpen: false,

    init() {
        this.dropdown = document.querySelector('.search-dropdown');
        this.input = document.querySelector('.search-input');
        this.resultsContainer = document.querySelector('.search-results');

        // Setup toggle
        document.querySelectorAll('.search-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggle();
            });
        });

        // Input handler
        if (this.input) {
            this.input.addEventListener('input', (e) => {
                this.search(e.target.value);
            });
        }

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (this.dropdown && !this.dropdown.contains(e.target)) {
                this.close();
            }
        });
    },

    async loadProducts() {
        this.products = await ProductsAPI.getAll();
    },

    toggle() {
        this.isOpen ? this.close() : this.open();
    },

    async open() {
        if (!this.dropdown) return;

        if (this.products.length === 0) {
            await this.loadProducts();
        }

        this.dropdown.classList.add('active');
        if (this.input) this.input.focus();
        this.isOpen = true;

        // Show initial results
        this.search('');
    },

    close() {
        if (this.dropdown) this.dropdown.classList.remove('active');
        this.isOpen = false;
    },

    search(query) {
        if (!this.resultsContainer) return;

        const filtered = query
            ? this.products.filter(p =>
                p.name.toLowerCase().includes(query.toLowerCase()) ||
                p.category.toLowerCase().includes(query.toLowerCase())
            ).slice(0, 4)
            : this.products.slice(0, 4);

        this.renderResults(filtered);
    },

    renderResults(products) {
        if (!this.resultsContainer) return;

        if (products.length === 0) {
            this.resultsContainer.innerHTML = `
                <div class="p-6 text-center text-gray-500 text-sm">
                    ${Language.t('header.noProducts')}
                </div>
            `;
            return;
        }

        this.resultsContainer.innerHTML = products.map(product => `
            <div class="search-result" onclick="window.location.href='product.html?id=${product.id}'">
                <div class="search-result-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="flex-1">
                    <h4 class="text-sm font-bold text-white">${product.name}</h4>
                    <span class="text-xs text-gray-400">${product.category}</span>
                </div>
                <span class="text-sm font-bold text-primary">${product.price.toFixed(2)} ₺</span>
            </div>
        `).join('');
    }
};

/**
 * Video Modal Module
 */
const VideoModal = {
    modal: null,
    video: null,

    init() {
        this.modal = document.querySelector('.video-modal');
        this.video = document.querySelector('.video-modal video');

        // Open buttons
        document.querySelectorAll('[data-video-trigger]').forEach(btn => {
            btn.addEventListener('click', () => this.open());
        });

        // Close button
        document.querySelectorAll('.video-modal-close').forEach(btn => {
            btn.addEventListener('click', () => this.close());
        });

        // Close on overlay click
        if (this.modal) {
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) this.close();
            });
        }
    },

    open() {
        if (this.modal) {
            this.modal.classList.add('active');
            if (this.video) this.video.play();
        }
    },

    close() {
        if (this.modal) {
            this.modal.classList.remove('active');
            if (this.video) {
                this.video.pause();
                this.video.currentTime = 0;
            }
        }
    }
};

/**
 * Intro Animation Module
 */
const IntroAnimation = {
    element: null,
    orangeTriangle: null,
    blackTriangle: null,
    center: null,
    glow: null,

    init() {
        this.element = document.querySelector('.intro-animation');
        this.orangeTriangle = document.querySelector('.intro-orange');
        this.blackTriangle = document.querySelector('.intro-black');
        this.center = document.querySelector('.intro-center');
        this.glow = document.querySelector('.intro-glow');

        if (this.element) {
            // Wait 3 seconds then start split animation
            setTimeout(() => {
                this.startSplitting();

                // After split animation completes (1s), hide intro
                setTimeout(() => {
                    this.element.style.display = 'none';
                }, 1000);
            }, 3000);
        }
    },

    startSplitting() {
        if (this.orangeTriangle) this.orangeTriangle.classList.add('splitting');
        if (this.blackTriangle) this.blackTriangle.classList.add('splitting');
        if (this.center) this.center.classList.add('splitting');
        if (this.glow) this.glow.classList.add('splitting');
    }
};

/**
 * Product Cards Module
 */
const ProductCards = {
    addedItems: [],

    /**
     * Setup add to cart buttons
     */
    setupAddToCartButtons() {
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const productId = parseInt(btn.dataset.productId);
                const productData = JSON.parse(btn.dataset.product || '{}');

                if (productData.id) {
                    this.addToCart(productData, btn);
                }
            });
        });
    },

    /**
     * Add product to cart with visual feedback
     */
    addToCart(product, button) {
        Cart.addItem(product);

        // Visual feedback
        button.classList.add('added');
        button.textContent = Language.t('common.added');

        setTimeout(() => {
            button.classList.remove('added');
            button.textContent = Language.t('common.addToCart');
        }, 1500);
    },

    /**
     * Render product grid
     */
    async renderProductGrid(container, options = {}) {
        if (!container) return;

        const products = await ProductsAPI.getAll();
        const { limit = null, filter = null } = options;

        let filtered = products;
        if (filter) {
            filtered = products.filter(filter);
        }
        if (limit) {
            filtered = filtered.slice(0, limit);
        }

        container.innerHTML = filtered.map(product => this.renderProductCard(product)).join('');
        this.setupAddToCartButtons();
    },

    /**
     * Render single product card
     */
    renderProductCard(product) {
        const isNew = this.isNewProduct(product.createdAt);
        const discountPercent = this.getDiscountPercent(product);

        return `
            <div class="product-card">
                <a href="product.html?id=${product.id}" class="product-image-container">
                    ${isNew ? '<span class="product-badge new">NEW</span>' : ''}
                    ${discountPercent > 0 ? `<span class="product-badge sale">-${discountPercent}%</span>` : ''}
                    <button class="product-favorite" onclick="event.preventDefault(); event.stopPropagation();">
                        <span class="material-symbols-outlined">favorite</span>
                    </button>
                    <img src="${product.image}" alt="${product.name}" class="product-image">
                </a>
                <div class="product-info">
                    <a href="product.html?id=${product.id}">
                        <h3 class="product-name">${product.name}</h3>
                        <p class="product-category">${product.category}</p>
                    </a>
                    <div class="product-price-row">
                        <div>
                            <span class="product-price">${product.price.toFixed(2)} ₺</span>
                            ${product.originalPrice && product.originalPrice > product.price
                ? `<span class="product-original-price">${product.originalPrice.toFixed(2)} ₺</span>`
                : ''}
                        </div>
                        <button 
                            class="add-to-cart-btn" 
                            data-product-id="${product.id}"
                            data-product='${JSON.stringify(product).replace(/'/g, "&#39;")}'
                        >
                            ${Language.t('common.addToCart')}
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Check if product is new (within 5 days)
     */
    isNewProduct(createdAt) {
        if (!createdAt) return false;
        const created = new Date(createdAt);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 5;
    },

    /**
     * Calculate discount percentage
     */
    getDiscountPercent(product) {
        if (product.originalPrice && product.originalPrice > product.price) {
            return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
        }
        return 0;
    }
};

/**
 * Helper Functions
 */
function getUrlParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function formatPrice(price) {
    return price.toFixed(2) + ' ₺';
}

/**
 * Initialize all modules when DOM is ready
 */
document.addEventListener('DOMContentLoaded', function () {
    // Initialize modules
    MobileMenu.init();
    Search.init();
    VideoModal.init();
    IntroAnimation.init();
    ProductCards.setupAddToCartButtons();

    // Update cart badge
    Cart.updateCartBadge();

    // Listen for language changes
    document.addEventListener('languageChanged', function () {
        // Re-render dynamic content if needed
        Cart.updateCartBadge();
    });
});

// Export for use
window.ProductsAPI = ProductsAPI;
window.ProductCards = ProductCards;
window.Cart = Cart;
window.Language = Language;
