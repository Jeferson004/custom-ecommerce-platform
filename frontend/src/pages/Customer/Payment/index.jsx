import { useCallback, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';

import PaymentForm from './PaymentForm';

import styles from './payment.module.scss';

function Payment() {
    const { paymentId } = useParams();
    const location = useLocation();
    const { componentsSdkKey, orderId } = location.state || {};
    const [verifiedPayment, setVerifiedPayment] = useState(null);

    const handlePaymentVerified = useCallback(
        (payment) => {
            if (payment.status !== 'completed' || String(payment.order_id) !== String(orderId)) {
                return;
            }

            setVerifiedPayment(payment);
        },
        [orderId],
    );

    // Navigation state is required to initialize the Xendit component.
    if (!componentsSdkKey || !orderId) {
        return (
            <section className={styles.paymentSection}>
                <h1>Payment session unavailable</h1>
                <p>
                    The payment session information is missing. Please return to checkout and try again.
                </p>

                <Link to="/customer/checkout">Return to checkout</Link>
            </section>
        );
    }

    if (verifiedPayment) {
        return (
            <>
                <section className={styles.confirmationSection} aria-live="polite">
                    <h1>Payment successful!</h1>
                    <p>Your payment has been verified successfully.</p>
                    <p>
                        Order number: <strong>{orderId}</strong>
                    </p>
                    <p>
                        Payment status: <strong>{verifiedPayment.status}</strong>
                    </p>

                    <Link to={`/customer/orders/${orderId}`}>View order</Link>
                </section>
            </>
        );
    }

    return (
        <>
            <section className={styles.paymentSection}>
                <h1>Complete your payment</h1>
                <p>Order number: {orderId}</p>

                <PaymentForm
                    key={paymentId}
                    componentsSdkKey={componentsSdkKey}
                    paymentId={paymentId}
                    onPaymentVerified={handlePaymentVerified}
                />

                <Link to="/cart" className={styles.backLink}>
                    Return to cart
                </Link>
            </section>
        </>
    );
}

export default Payment;
