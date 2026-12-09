const XENDIT_API_URL = 'https://api.xendit.co';

const getAuthorizationHeader = () => {
    const secretKey = process.env.XENDIT_SECRET_KEY;

    if (!secretKey) {
        throw new Error('Xendit secret API key is not configured.');
    }

    const encodedCredentials = Buffer.from(`${secretKey}:`).toString('base64');

    return `Basic ${encodedCredentials}`;
};

const getSessionExpiration = () => {
    const expiryMinutes = Number(process.env.XENDIT_SESSION_EXPIRY_MINUTES ?? 30);

    if (!Number.isInteger(expiryMinutes) || expiryMinutes < 10) {
        throw new Error('XENDIT_SESSION_EXPIRY_MINUTES must be an integer of at least 10.');
    }

    return new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();
};

// POST /sessions
export const createPaymentSession = async ({ referenceId, amount, description }) => {
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        throw new Error('A valid payment amount is required.');
    }

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
        throw new Error('FRONTEND_URL is not configured.');
    }

    const expiresAt = getSessionExpiration();

    const payload = {
        reference_id: referenceId,
        session_type: 'PAY',
        mode: 'COMPONENTS',
        amount: Number(amount),
        currency: 'PHP',
        country: 'PH',
        description,
        expires_at: expiresAt,
        components_configuration: {
            origins: [frontendUrl],
        },
    };

    const response = await fetch(`${XENDIT_API_URL}/sessions`, {
        method: 'POST',
        headers: {
            Authorization: getAuthorizationHeader(),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        console.error('Xendit API error:', data);

        const error = new Error(data.message || 'Failed to create Xendit payment session.');

        error.statusCode = response.status;
        throw error;
    }

    if (!data.payment_session_id || !data.components_sdk_key) {
        throw new Error('Invalid Xendit Components session response.');
    }

    return {
        paymentSessionId: data.payment_session_id,
        componentsSdkKey: data.components_sdk_key,
        referenceId: data.reference_id,
        status: data.status,
        expiresAt: data.expires_at || expiresAt,
    };
};

// GET /sessions/:sessionId
export const retrievePaymentSession = async (sessionId) => {
    if (!sessionId || typeof sessionId !== 'string') {
        throw new Error('A valid Xendit Payment Session ID is required.');
    }

    const response = await fetch(`${XENDIT_API_URL}/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'GET',
        headers: {
            Authorization: getAuthorizationHeader(),
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        console.error('Xendit session retrieval error:', data);

        const error = new Error(data.message || 'Failed to retrieve Xendit payment session.');

        error.statusCode = response.status;
        throw error;
    }

    if (!data.payment_session_id || !data.components_sdk_key) {
        throw new Error('Invalid Xendit Components session response.');
    }

    return {
        paymentSessionId: data.payment_session_id,
        componentsSdkKey: data.components_sdk_key,
        referenceId: data.reference_id,
        status: data.status,
        expiresAt: data.expires_at,
    };
};

// GET /v3/payments/:paymentId
export const retrievePayment = async (paymentId) => {
    if (!paymentId || typeof paymentId !== 'string') {
        throw new Error('A valid Xendit payment ID is required.');
    }

    const response = await fetch(`${XENDIT_API_URL}/v3/payments/${encodeURIComponent(paymentId)}`, {
        method: 'GET',
        headers: {
            Authorization: getAuthorizationHeader(),
            'api-version': '2024-11-11',
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        console.error('Xendit payment retrieval error:', data);

        const error = new Error(data.message || 'Failed to retrieve Xendit payment.');

        error.statusCode = response.status;
        throw error;
    }

    if (!data.payment_id || !data.status) {
        throw new Error('Invalid Xendit payment response.');
    }

    return {
        paymentId: data.payment_id,
        referenceId: data.reference_id,
        status: data.status,
        amount: data.request_amount,
        currency: data.currency,
    };
};
