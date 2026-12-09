import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useCart } from '../../../hooks/useCart';

import styles from './cart.module.scss';
import PageLoader from '../../../components/PageLoader';

function formatPrice(value) {
    const price = Number(value);

    if (!Number.isFinite(price)) {
        return 'Price unavailable';
    }

    return `₱${price.toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function Cart() {
    const {
        items,
        cartCount,
        subtotal,
        isReady,
        isSyncing,
        syncError,
        updateQuantity,
        removeFromCart,
        clearCart,
        retrySync,
    } = useCart();

    const [updatingId, setUpdatingId] = useState(null);
    const [clearing, setClearing] = useState(false);
    const [error, setError] = useState('');

    const handleQuantityChange = async (item, quantity) => {
        if (quantity < 1 || updatingId !== null || clearing) return;

        setUpdatingId(item.product_id);
        setError('');

        try {
            await updateQuantity(item.product_id, quantity);
        } catch (error) {
            setError(error.message || 'Unable to update quantity.');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleRemove = async (productId) => {
        if (updatingId !== null || clearing) return;

        setUpdatingId(productId);
        setError('');

        try {
            await removeFromCart(productId);
        } catch (error) {
            setError(error.message || 'Unable to remove product.');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleClearCart = async () => {
        if (clearing || updatingId !== null || items.length === 0) {
            return;
        }

        setClearing(true);
        setError('');

        try {
            await clearCart();
        } catch (error) {
            setError(error.message || 'Unable to clear your cart.');
        } finally {
            setClearing(false);
        }
    };

    if (!isReady || isSyncing) {
        return <PageLoader />;
    }

    return (
        <div className={styles.cartContainer}>
            <h1>Shopping Cart</h1>

            {syncError && (
                <div role="alert" className={styles.error}>
                    <p>{syncError}</p>

                    <button type="button" onClick={retrySync}>
                        Retry synchronization
                    </button>
                </div>
            )}

            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}

            {items.length === 0 ? (
                <section className={styles.emptyCart}>
                    <h2>Your cart is empty</h2>
                    <p>Add some products before checking out.</p>

                    <Link to="/products">Browse products</Link>
                </section>
            ) : (
                <>
                    <div className={styles.cartItems}>
                        {items.map((item) => {
                            const productId = item.product_id;
                            const quantity = Number(item.quantity);

                            const subtotalValue = Number(item.price) * quantity;

                            return (
                                <article className={styles.cartItem} key={productId}>
                                    <div className={styles.itemInfo}>
                                        <h2>{item.name}</h2>

                                        <p>Unit price: {formatPrice(item.price)}</p>

                                        <p>Subtotal: {formatPrice(item.subtotal ?? subtotalValue)}</p>
                                    </div>

                                    <div className={styles.itemActions}>
                                        <div className={styles.quantityControl}>
                                            <button
                                                type="button"
                                                aria-label={`Decrease quantity of ${item.name}`}
                                                disabled={
                                                    quantity <= 1 ||
                                                    updatingId !== null ||
                                                    clearing ||
                                                    Boolean(syncError)
                                                }
                                                onClick={() =>
                                                    handleQuantityChange(item, quantity - 1)
                                                }>
                                                −
                                            </button>

                                            <span aria-live="polite">{quantity}</span>

                                            <button
                                                type="button"
                                                aria-label={`Increase quantity of ${item.name}`}
                                                disabled={
                                                    updatingId !== null ||
                                                    clearing ||
                                                    Boolean(syncError)
                                                }
                                                onClick={() =>
                                                    handleQuantityChange(item, quantity + 1)
                                                }>
                                                +
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            className={styles.removeButton}
                                            disabled={
                                                updatingId !== null || clearing || Boolean(syncError)
                                            }
                                            onClick={() => handleRemove(productId)}>
                                            Remove
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    <section className={styles.cartSummary}>
                        <h2>Order Summary</h2>

                        <p>
                            <span>Items</span>
                            <strong>{cartCount}</strong>
                        </p>

                        <p>
                            <span>Subtotal</span>
                            <strong>{formatPrice(subtotal)}</strong>
                        </p>

                        <button
                            type="button"
                            className={styles.clearButton}
                            disabled={clearing || updatingId !== null || Boolean(syncError)}
                            onClick={handleClearCart}>
                            {clearing ? 'Clearing...' : 'Clear Cart'}
                        </button>

                        <Link
                            to="/customer/checkout"
                            className={styles.checkoutButton}
                            aria-disabled={Boolean(syncError)}
                            onClick={(event) => {
                                if (syncError) {
                                    event.preventDefault();
                                }
                            }}>
                            Proceed to Checkout
                        </Link>
                    </section>
                </>
            )}
        </div>
    );
}

export default Cart;
