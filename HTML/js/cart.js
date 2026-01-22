/**
 * STRIVE - Cart Module
 * Manages shopping cart with localStorage persistence
 */

const Cart = (function () {
    const STORAGE_KEY = 'strive-cart';
    let items = [];

    /**
     * Initialize cart from localStorage
     */
    function init() {
        const savedCart = localStorage.getItem(STORAGE_KEY);
        if (savedCart) {
            try {
                items = JSON.parse(savedCart);
            } catch (e) {
                console.error('Error parsing cart:', e);
                items = [];
            }
        }
        updateCartBadge();
    }

    /**
     * Save cart to localStorage
     */
    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        updateCartBadge();
    }

    /**
     * Get all cart items
     */
    function getItems() {
        return items;
    }

    /**
     * Add item to cart
     * @param {object} product - Product object with id, name, category, price, image, size
     */
    function addItem(product) {
        const existingItem = items.find(
            item => item.id === product.id && item.size === product.size
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            items.push({
                id: product.id,
                name: product.name,
                category: product.category,
                price: product.price,
                originalPrice: product.originalPrice || null,
                image: product.image,
                size: product.size || null,
                quantity: 1
            });
        }

        save();
        return true;
    }

    /**
     * Remove item from cart
     * @param {number} id - Product ID
     * @param {number} size - Optional size
     */
    function removeItem(id, size = null) {
        items = items.filter(item => !(item.id === id && item.size === size));
        save();
    }

    /**
     * Update item quantity
     * @param {number} id - Product ID
     * @param {number} quantity - New quantity
     * @param {number} size - Optional size
     */
    function updateQuantity(id, quantity, size = null) {
        if (quantity < 1) {
            removeItem(id, size);
            return;
        }

        const item = items.find(item => item.id === id && item.size === size);
        if (item) {
            item.quantity = quantity;
            save();
        }
    }

    /**
     * Clear all items from cart
     */
    function clear() {
        items = [];
        save();
    }

    /**
     * Get total number of items
     */
    function getTotalItems() {
        return items.reduce((sum, item) => sum + item.quantity, 0);
    }

    /**
     * Get subtotal price
     */
    function getSubtotal() {
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    /**
     * Get total with tax
     * @param {number} taxRate - Tax rate (default 8%)
     */
    function getTotal(taxRate = 0.08) {
        const subtotal = getSubtotal();
        const tax = subtotal * taxRate;
        return subtotal + tax;
    }

    /**
     * Get tax amount
     * @param {number} taxRate - Tax rate (default 8%)
     */
    function getTax(taxRate = 0.08) {
        return getSubtotal() * taxRate;
    }

    /**
     * Update cart badge in header
     */
    function updateCartBadge() {
        const badges = document.querySelectorAll('.cart-badge');
        const totalItems = getTotalItems();

        badges.forEach(badge => {
            if (totalItems > 0) {
                badge.textContent = totalItems > 99 ? '99+' : totalItems;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        });
    }

    /**
     * Generate WhatsApp order message
     */
    function generateWhatsAppMessage() {
        const total = getTotal();
        let message = `*Yeni Sipariş!* 🏀\n\n`;

        items.forEach((item, index) => {
            message += `${index + 1}. ${item.name} (${item.category})\n`;
            message += `   Size: ${item.size || 'Std'} | Adet: ${item.quantity}\n`;
            message += `   Fiyat: ${item.price.toFixed(2)} ₺\n\n`;
        });

        message += `*Toplam Tutar: ${total.toFixed(2)} ₺* (Vergi dahil)\n\n`;
        message += `Siparişimi onaylamak istiyorum.`;

        return message;
    }

    /**
     * Open WhatsApp with order
     * @param {string} phoneNumber - WhatsApp phone number
     */
    function orderViaWhatsApp(phoneNumber = '905547970558') {
        const message = generateWhatsAppMessage();
        const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    }

    // Public API
    return {
        init,
        getItems,
        addItem,
        removeItem,
        updateQuantity,
        clear,
        getTotalItems,
        getSubtotal,
        getTotal,
        getTax,
        updateCartBadge,
        generateWhatsAppMessage,
        orderViaWhatsApp
    };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    Cart.init();
});
