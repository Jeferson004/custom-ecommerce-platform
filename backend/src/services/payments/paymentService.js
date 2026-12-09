import {
    createPayment,
    findPaymentByOrderId,
    createPaymentAttempt,
    activatePaymentAttempt,
    markPaymentAttemptCreationFailed,
} from '../../models/paymentModel.js';

import { createPaymentSession, retrievePaymentSession } from './gateways/xenditGateway.js';

const PAYMENT_ATTEMPT_STALE_MINUTES = Number(process.env.PAYMENT_ATTEMPT_STALE_MINUTES) || 5;

export const createPaymentCheckout = async (profileId, orderId, paymentMethod) => {
    let payment = await findPaymentByOrderId(orderId, profileId);

    // Create a payment record if one does not exist.
    if (!payment) {
        try {
            payment = await createPayment(profileId, orderId, paymentMethod);
        } catch (error) {
            // Another request may have created the payment first.
            if (error.statusCode !== 409 && error.code !== '23505') {
                throw error;
            }

            payment = await findPaymentByOrderId(orderId, profileId);

            if (!payment) {
                throw error;
            }
        }
    }

    if (payment.status !== 'pending') {
        const error = new Error('Only pending payments can create a checkout session.');

        error.statusCode = 400;
        throw error;
    }

    // Create or retrieve the current payment attempt.
    const { attempt, isNew } = await createPaymentAttempt(payment.id, 'xendit');

    // Check whether an existing creating attempt is stale.
    if (!isNew && attempt.status === 'creating') {
        const createdAt = new Date(attempt.created_at).getTime();
        const ageInMinutes = (Date.now() - createdAt) / (1000 * 60);

        if (Number.isFinite(createdAt) && ageInMinutes >= PAYMENT_ATTEMPT_STALE_MINUTES) {
            const error = new Error(
                'This payment attempt is stale and requires reconciliation before another checkout can be created.',
            );

            error.statusCode = 409;
            error.code = 'PAYMENT_ATTEMPT_REQUIRES_RECONCILIATION';

            throw error;
        }

        const error = new Error('A checkout session is currently being created.');

        error.statusCode = 409;
        throw error;
    }

    // Reuse an existing active Components session.
    if (!isNew && attempt.status === 'active') {
        const session = await retrievePaymentSession(attempt.provider_reference);

        if (session.status !== 'ACTIVE') {
            const error = new Error(
                'The existing payment session is no longer active. Payment reconciliation is required.',
            );

            error.statusCode = 409;
            error.code = 'PAYMENT_SESSION_NOT_ACTIVE';

            throw error;
        }

        return {
            ...payment,
            components_sdk_key: session.componentsSdkKey,
            payment_attempt: attempt,
        };
    }

    // Create a new Xendit Components session.
    let session;

    try {
        session = await createPaymentSession({
            referenceId: attempt.reference_id,
            amount: attempt.amount,
            description: `Payment for order #${payment.order_id}`,
        });
    } catch (error) {
        // Only mark definite client-side provider rejections as failed.
        // Network errors and server-side errors may have uncertain outcomes.
        if (error.statusCode >= 400 && error.statusCode < 500) {
            try {
                const failedAttempt = await markPaymentAttemptCreationFailed(attempt.id);

                if (!failedAttempt) {
                    console.error(`Unable to mark payment attempt ${attempt.id} as creation_failed.`);
                }
            } catch (cleanupError) {
                console.error(
                    `Failed to update payment attempt ${attempt.id} after Xendit rejected session creation:`,
                    cleanupError,
                );
            }
        }

        throw error;
    }

    // Save the Xendit session ID against the attempt.
    // Components mode does not require a hosted checkout URL.
    const updatedAttempt = await activatePaymentAttempt(
        attempt.id,
        session.paymentSessionId,
        null,
        session.expiresAt,
    );

    if (!updatedAttempt) {
        throw new Error(
            'Xendit session was created, but attempt details could not be saved. Manual reconciliation is required.',
        );
    }

    return {
        ...payment,
        components_sdk_key: session.componentsSdkKey,
        payment_attempt: updatedAttempt,
    };
};
