export const STORAGE_KEY = 'guest_cart_v1';

// Read the guest cart safely.
export function readGuestCart() {
    try {
        const storedCart = localStorage.getItem(STORAGE_KEY);

        if (!storedCart) return [];

        const parsedCart = JSON.parse(storedCart);

        if (!Array.isArray(parsedCart)) return [];

        return parsedCart;
    } catch {
        return [];
    }
}

// Normalize product data for guest storage.
export function createCartItem(product, quantity) {
    const productId = product.id ?? product.product_id;

    return {
        product_id: productId,
        name: product.name,
        price: Number(product.price),
        quantity,
        subtotal: Number(product.price) * quantity,
    };
}

// Calculate cart subtotal.
export function calculateTotal(items) {
    return items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
}
