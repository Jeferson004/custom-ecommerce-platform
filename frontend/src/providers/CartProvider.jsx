import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '../hooks/useAuth';
import { CartContext } from '../contexts/CartContext';

import {
    getCart,
    addCartItem as apiAddCartItem,
    updateCartItem as apiUpdateCartItem,
    removeCartItem as apiRemoveCartItem,
    clearCart as apiClearCart,
    mergeCart as apiMergeCart,
} from '../api/cart';

import { STORAGE_KEY, readGuestCart, createCartItem, calculateTotal } from '../utils/cartUtils';

export function CartProvider({ children }) {
    const syncPromiseRef = useRef(null);

    const { user, loading: authLoading } = useAuth();

    const [items, setItems] = useState(readGuestCart);
    const [cart, setCart] = useState(null);

    const [isReady, setIsReady] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncError, setSyncError] = useState('');

    // Apply the cart returned by the backend.
    const applyServerCart = useCallback((data) => {
        setCart(data.cart ?? null);
        setItems(Array.isArray(data.items) ? data.items : []);
    }, []);

    // Synchronize guest cart with the authenticated customer's cart.
    const synchronizeCart = useCallback(async () => {
        if (!user) return;

        // Reuse an ongoing synchronization request.
        if (syncPromiseRef.current) {
            return syncPromiseRef.current;
        }

        const syncPromise = (async () => {
            setIsSyncing(true);
            setSyncError('');

            try {
                const guestItems = readGuestCart();

                let data;

                if (guestItems.length > 0) {
                    const mergeItems = guestItems.map((item) => ({
                        product_id: item.product_id,
                        quantity: Number(item.quantity),
                    }));

                    data = await apiMergeCart(mergeItems);

                    localStorage.removeItem(STORAGE_KEY);
                } else {
                    data = await getCart();
                }

                applyServerCart(data);
            } catch (error) {
                console.error('Cart synchronization failed:', error);

                setSyncError(error.message || 'Unable to synchronize your cart.');

                setItems(readGuestCart());
            } finally {
                setIsSyncing(false);
                setIsReady(true);
            }
        })();

        syncPromiseRef.current = syncPromise;

        try {
            await syncPromise;
        } finally {
            if (syncPromiseRef.current === syncPromise) {
                syncPromiseRef.current = null;
            }
        }
    }, [user, applyServerCart]);

    // React to authentication changes.
    useEffect(() => {
        if (authLoading) return;

        const initializeCart = async () => {
            if (!user) {
                setCart(null);
                setItems(readGuestCart());
                setSyncError('');
                setIsReady(true);
                return;
            }

            setIsReady(false);

            await synchronizeCart();
        };

        initializeCart();
    }, [user, authLoading, synchronizeCart]);

    // Persist guest cart changes.
    useEffect(() => {
        if (authLoading || !isReady) return;

        // Persist guest items, including items awaiting a failed merge.
        if (!user || syncError) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
            } catch (error) {
                console.error('Unable to save cart:', error);
            }
        }
    }, [items, user, authLoading, isReady, syncError]);

    // Add product.
    const addToCart = async (product, quantity = 1) => {
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new Error('Invalid product quantity.');
        }

        const productId = product.id ?? product.product_id;

        if (!productId) {
            throw new Error('Invalid product.');
        }

        if (user && !syncError) {
            if (!isReady || isSyncing || syncError) {
                throw new Error('Your cart is not synchronized yet.');
            }

            await apiAddCartItem(productId, quantity);

            const data = await getCart();
            applyServerCart(data);

            return;
        }

        const price = Number(product.price);

        if (!Number.isFinite(price) || price < 0) {
            throw new Error('Invalid product price.');
        }

        setItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) => String(item.product_id) === String(productId),
            );

            if (existingItem) {
                return currentItems.map((item) => {
                    if (String(item.product_id) !== String(productId)) {
                        return item;
                    }

                    const newQuantity = Number(item.quantity) + quantity;

                    return {
                        ...item,
                        quantity: newQuantity,
                        subtotal: price * newQuantity,
                    };
                });
            }

            return [...currentItems, createCartItem(product, quantity)];
        });
    };

    // Update quantity.
    const updateQuantity = async (productId, quantity) => {
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new Error('Quantity must be a positive integer.');
        }

        if (user && !syncError) {
            if (!isReady || isSyncing || syncError) {
                throw new Error('Your cart is not synchronized yet.');
            }

            await apiUpdateCartItem(productId, quantity);

            const data = await getCart();
            applyServerCart(data);

            return;
        }

        setItems((currentItems) =>
            currentItems.map((item) => {
                if (String(item.product_id) !== String(productId)) {
                    return item;
                }

                return {
                    ...item,
                    quantity,
                    subtotal: Number(item.price) * quantity,
                };
            }),
        );
    };

    // Remove product.
    const removeFromCart = async (productId) => {
        if (user && !syncError) {
            if (!isReady || isSyncing || syncError) {
                throw new Error('Your cart is not synchronized yet.');
            }

            await apiRemoveCartItem(productId);

            const data = await getCart();
            applyServerCart(data);

            return;
        }

        setItems((currentItems) =>
            currentItems.filter((item) => String(item.product_id) !== String(productId)),
        );
    };

    // Clear cart.
    const clearCart = async () => {
        if (user && !syncError) {
            if (!isReady || isSyncing || syncError) {
                throw new Error('Your cart is not synchronized yet.');
            }

            await apiClearCart();

            setCart((current) => (current ? { ...current } : null));

            setItems([]);

            return;
        }

        setItems([]);
        localStorage.removeItem(STORAGE_KEY);
    };

    // Retry failed synchronization.
    const retrySync = async () => {
        if (!user || isSyncing) return;

        await synchronizeCart();
    };

    // Derived cart values.
    const cartCount = useMemo(
        () => items.reduce((sum, item) => sum + Number(item.quantity), 0),
        [items],
    );

    const subtotal = useMemo(() => calculateTotal(items), [items]);

    const value = {
        cart,
        items,
        cartCount,
        subtotal,

        isReady,
        isSyncing,
        syncError,

        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        retrySync,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
