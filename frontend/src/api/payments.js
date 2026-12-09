import { apiRequest } from './client';

// Create a payment checkout session.
export const createPayment = (orderId, paymentMethod = 'xendit') =>
    apiRequest('/api/payments', {
        method: 'POST',
        body: JSON.stringify({
            order_id: orderId,
            payment_method: paymentMethod,
        }),
    });

// Retrieve a payment by its ID.
export const getPaymentById = (paymentId) => apiRequest(`/api/payments/${paymentId}`);
