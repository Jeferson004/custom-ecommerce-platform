import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { createPayment } from '../../../api/payments';
import { getAddresses } from '../../../api/addresses';
import { createOrder } from '../../../api/orders';

import PaymentForm from './PaymentForm';
import PageLoader from '../../../components/PageLoader';

import { useCart } from '../../../hooks/useCart';
import { formatPrice } from '../../../utils/formatPrice';

import styles from './checkout.module.scss';

function Checkout() {
    // 1. State
    const [createdOrder, setCreatedOrder] = useState(null);
    const [paymentSession, setPaymentSession] = useState(null);
    const [verifiedPayment, setVerifiedPayment] = useState(null);

    const [addresses, setAddresses] = useState([]);
    const [shippingAddressId, setShippingAddressId] = useState('');
    const [billingAddressId, setBillingAddressId] = useState('');
    const [sameBillingAddress, setSameBillingAddress] = useState(true);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    // 2. Cart context
    const { items, isReady, isSyncing, syncError, retrySync } = useCart();

    // 3. Effects
    useEffect(() => {
        let isActive = true;

        const loadCheckout = async () => {
            try {
                setIsLoading(true);
                setError('');

                const addressData = await getAddresses();

                if (!isActive) return;

                setAddresses(addressData);

                const defaultAddress = addressData.find((address) => address.is_default);

                const initialAddressId = String(defaultAddress?.id ?? addressData[0]?.id ?? '');

                setShippingAddressId(initialAddressId);
                setBillingAddressId(initialAddressId);
            } catch (err) {
                if (isActive) {
                    setError(err.message || 'Unable to load checkout information.');
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };

        loadCheckout();

        return () => {
            isActive = false;
        };
    }, []);

    // 4. Callbacks
    const handlePaymentVerified = useCallback(
        (payment) => {
            if (
                payment.status !== 'completed' ||
                String(payment.order_id) !== String(createdOrder?.id)
            ) {
                return;
            }

            setVerifiedPayment(payment);
        },
        [createdOrder?.id],
    );

    // 5. Derived values
    const total = items.reduce((sum, item) => {
        return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    // 6. Event handlers
    const handlePlaceOrder = async (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        if (!createdOrder && items.length === 0) {
            setError('Your cart is empty.');
            return;
        }

        if (!createdOrder && !shippingAddressId) {
            setError('Please select a shipping address.');
            return;
        }

        const selectedBillingAddressId = sameBillingAddress ? shippingAddressId : billingAddressId;

        if (!createdOrder && !selectedBillingAddressId) {
            setError('Please select a billing address.');
            return;
        }

        try {
            setIsSubmitting(true);
            setError('');

            let order = createdOrder;

            // Step 1: Create the order only once.
            if (!order) {
                const orderResult = await createOrder(shippingAddressId, selectedBillingAddressId);

                order = orderResult.order;
                setCreatedOrder(order);
            }

            // Step 2: Create or reuse the Xendit payment session.
            const paymentResult = await createPayment(order.id, 'xendit');

            // Step 3: Save the information required by PaymentForm.
            setPaymentSession({
                paymentId: paymentResult.payment.id,
                componentsSdkKey: paymentResult.components_sdk_key,
            });
        } catch (err) {
            setError(err.message || 'Unable to initialize payment.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getAddressLabel = (address) => {
        const lines = [
            address.full_name,
            address.phone,
            address.line1,
            address.line2,
            address.city,
            address.postal_code,
            address.country,
        ];

        return lines.filter(Boolean).join(', ');
    };

    // 7. Conditional rendering

    if (!isReady || isSyncing) {
        return <PageLoader />;
    }

    if (syncError) {
        return (
            <div>
                <h1>Cart synchronization required</h1>
                <p>{syncError}</p>

                <button type="button" onClick={retrySync}>
                    Retry synchronization
                </button>
            </div>
        );
    }

    if (items.length === 0 && !createdOrder) {
        return <Navigate to="/cart" replace />;
    }

    if (isLoading) {
        return (
            <div className={styles.checkoutContainer}>
                <p role="status">Loading checkout...</p>
            </div>
        );
    }

    // 8. Payment confirmation
    if (verifiedPayment && createdOrder) {
        return (
            <div className={styles.checkoutContainer}>
                <section className={styles.confirmation} aria-live="polite">
                    <h1>Payment successful!</h1>

                    <p>Your payment has been verified successfully.</p>

                    <p>
                        Order number: <strong>{createdOrder.id}</strong>
                    </p>

                    <p>
                        Order total: <strong>{formatPrice(createdOrder.total_amount)}</strong>
                    </p>

                    <p>
                        Payment status: <strong>{verifiedPayment.status}</strong>
                    </p>

                    <p>
                        Order status: <strong>{createdOrder.status}</strong>
                    </p>

                    <Link to="/cart" className={styles.secondaryLink}>
                        Return to cart
                    </Link>
                </section>
            </div>
        );
    }

    return (
        <>
            {/* ========== Checkout container ========== */}
            <div className={styles.checkoutContainer}>
                <h1>Checkout</h1>

                {/* ========== Messages and states ========== */}
                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                {/* ========== Checkout layout ========== */}
                <div className={styles.layout}>
                    <form onSubmit={handlePlaceOrder} className={styles.form}>
                        {paymentSession ? (
                            <PaymentForm
                                componentsSdkKey={paymentSession.componentsSdkKey}
                                paymentId={paymentSession.paymentId}
                                onPaymentVerified={handlePaymentVerified}
                            />
                        ) : (
                            <>
                                {/* ========== Shipping address ========== */}
                                <section className={styles.section}>
                                    <h2>Shipping address</h2>

                                    {addresses.length === 0 ? (
                                        <p>
                                            You need a saved address before placing an order.{' '}
                                            <Link to="/customer/address">Add an address</Link>
                                        </p>
                                    ) : (
                                        <>
                                            <label htmlFor="shippingAddress">
                                                Select shipping address
                                            </label>

                                            <select
                                                id="shippingAddress"
                                                value={shippingAddressId}
                                                onChange={(event) =>
                                                    setShippingAddressId(event.target.value)
                                                }
                                                required>
                                                <option value="">Choose an address</option>

                                                {addresses.map((address) => (
                                                    <option key={address.id} value={String(address.id)}>
                                                        {address.label || 'Address'} —{' '}
                                                        {getAddressLabel(address)}
                                                        {address.is_default ? ' (Default)' : ''}
                                                    </option>
                                                ))}
                                            </select>
                                        </>
                                    )}
                                </section>

                                {/* ========== Billing address ========== */}
                                <section className={styles.section}>
                                    <h2>Billing address</h2>

                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={sameBillingAddress}
                                            onChange={(event) =>
                                                setSameBillingAddress(event.target.checked)
                                            }
                                        />
                                        Use the shipping address as the billing address
                                    </label>

                                    {!sameBillingAddress && (
                                        <>
                                            <label htmlFor="billingAddress">
                                                Select billing address
                                            </label>

                                            <select
                                                id="billingAddress"
                                                value={billingAddressId}
                                                onChange={(event) =>
                                                    setBillingAddressId(event.target.value)
                                                }
                                                required>
                                                <option value="">Choose an address</option>

                                                {addresses.map((address) => (
                                                    <option key={address.id} value={String(address.id)}>
                                                        {address.label || 'Address'} —{' '}
                                                        {getAddressLabel(address)}
                                                    </option>
                                                ))}
                                            </select>
                                        </>
                                    )}

                                    {addresses.length === 0 && <p>Add an address before continuing.</p>}
                                </section>

                                <button
                                    type="submit"
                                    className={styles.placeOrderButton}
                                    disabled={
                                        isSubmitting ||
                                        addresses.length === 0 ||
                                        !shippingAddressId ||
                                        (!sameBillingAddress && !billingAddressId)
                                    }>
                                    {isSubmitting
                                        ? 'Creating payment...'
                                        : createdOrder
                                          ? 'Retry payment setup'
                                          : 'Place order'}
                                </button>
                            </>
                        )}
                    </form>

                    {/* ========== Order summary ========== */}
                    <aside className={styles.summary}>
                        <h2>Order summary</h2>

                        <ul className={styles.itemList}>
                            {items.map((item) => {
                                const itemSubtotal =
                                    item.subtotal != null
                                        ? Number(item.subtotal)
                                        : Number(item.price) * Number(item.quantity);

                                return (
                                    <li key={item.product_id}>
                                        <div>
                                            <strong>{item.name}</strong>

                                            <p>
                                                {formatPrice(item.price)} × {item.quantity}
                                            </p>
                                        </div>

                                        <span>{formatPrice(itemSubtotal)}</span>
                                    </li>
                                );
                            })}
                        </ul>

                        <div className={styles.total}>
                            <span>Estimated total</span>
                            <strong>{formatPrice(total)}</strong>
                        </div>

                        <p className={styles.note}>
                            The server verifies product prices and stock when creating your order. The
                            final order total comes from the server.
                        </p>
                    </aside>
                </div>
            </div>
        </>
    );
}

export default Checkout;
