import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../../../api/orders';
// import { formatPrice } from '../../../utils/formatPrice';
import { formatDate } from '../../../utils/formatDate';

import styles from './orders.module.scss';
import PageLoader from '../../../components/PageLoader';

function Orders() {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isActive = true;

        const loadOrders = async () => {
            try {
                setIsLoading(true);
                setError('');

                const data = await getOrders();

                if (isActive) {
                    setOrders(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                if (isActive) {
                    setError(err.message || 'Unable to load your orders.');
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };

        loadOrders();

        return () => {
            isActive = false;
        };
    }, []);

    if (isLoading) {
        return <PageLoader />;
    }

    return (
        <section className={styles.ordersSection}>
            <h2>My Orders</h2>

            {error && (
                <p className={styles.error} role="alert">
                    {error}
                </p>
            )}

            {!error && orders.length === 0 && (
                <div className={styles.emptyState}>
                    <h2>No orders yet</h2>
                    <p>Your completed checkout orders will appear here.</p>
                </div>
            )}

            {orders.length > 0 && (
                <div className={styles.orderList}>
                    {orders.map((order) => (
                        <Link
                            to={`/customer/orders/${order.id}`}
                            className={styles.orderCard}
                            key={order.id}>
                            <div className={styles.orderHeader}>
                                <div>
                                    <p className={styles.orderDate}>{formatDate(order.created_at)}</p>
                                    <h3>Order #{order.id}</h3>
                                </div>

                                <span
                                    className={`${styles.status} ${
                                        styles[`status_${String(order.status).toLowerCase()}`] || ''
                                    }`}>
                                    {order.status || 'Unknown'}
                                </span>
                            </div>

                            {/* <div className={styles.orderFooter}>
                                <div>
                                    <span className={styles.totalLabel}>Order total</span>
                                    <strong className={styles.total}>
                                        {formatPrice(order.total_amount)}
                                    </strong>
                                </div>
                            </div> */}
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Orders;
