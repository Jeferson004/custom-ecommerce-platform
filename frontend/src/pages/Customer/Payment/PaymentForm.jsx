import { useCallback, useEffect, useRef, useState } from 'react';
import { XenditComponents } from 'xendit-components-web';

import { getPaymentById } from '../../../api/payments';

function PaymentForm({ componentsSdkKey, paymentId, onPaymentVerified }) {
    const paymentContainerRef = useRef(null);
    const componentsRef = useRef(null);
    const isVerifyingRef = useRef(false);

    const [isReady, setIsReady] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [isSessionComplete, setIsSessionComplete] = useState(false);
    const [error, setError] = useState('');

    // Verify the parent payment status after Xendit completes the session.
    const verifyPayment = useCallback(async () => {
        if (isVerifyingRef.current) return;

        isVerifyingRef.current = true;
        setIsVerifying(true);
        setError('');

        try {
            // Allow time for the Xendit webhook to update the parent payment.
            for (let attempt = 0; attempt < 10; attempt++) {
                const payment = await getPaymentById(paymentId);

                if (payment.status === 'completed') {
                    onPaymentVerified?.(payment);
                    return;
                }

                if (attempt < 9) {
                    await new Promise((resolve) => setTimeout(resolve, 1000));
                }
            }

            setError(
                'Payment is being processed. Please retry verification or check your order status shortly.',
            );
        } catch (err) {
            setError(err.message || 'Unable to verify your payment.');
        } finally {
            isVerifyingRef.current = false;
            setIsVerifying(false);
        }
    }, [paymentId, onPaymentVerified]);

    // Initialize and mount the Xendit channel picker.
    useEffect(() => {
        if (!componentsSdkKey || !paymentId) return;

        let isMounted = true;
        let components;

        // Capture the container element for this effect instance.
        const container = paymentContainerRef.current;

        const handleSubmissionReady = () => {
            if (isMounted) setIsReady(true);
        };

        const handleSubmissionNotReady = () => {
            if (isMounted) setIsReady(false);
        };

        const handleSubmissionBegin = () => {
            if (isMounted) setIsSubmitting(true);
        };

        const handleSubmissionEnd = () => {
            if (isMounted) setIsSubmitting(false);
        };

        const handleSessionComplete = () => {
            if (!isMounted) return;

            setIsReady(false);
            setIsSubmitting(false);
            setIsSessionComplete(true);

            verifyPayment();
        };

        const handleSessionExpired = () => {
            if (!isMounted) return;

            setIsReady(false);
            setIsSubmitting(false);
            setError('Your payment session has expired or was cancelled.');
        };

        const handleFatalError = () => {
            if (!isMounted) return;

            setIsReady(false);
            setIsSubmitting(false);
            setError('An error occurred in the payment session.');
        };

        try {
            components = new XenditComponents({
                componentsSdkKey,
            });

            componentsRef.current = components;

            components.addEventListener('submission-ready', handleSubmissionReady);
            components.addEventListener('submission-not-ready', handleSubmissionNotReady);
            components.addEventListener('submission-begin', handleSubmissionBegin);
            components.addEventListener('submission-end', handleSubmissionEnd);
            components.addEventListener('session-complete', handleSessionComplete);
            components.addEventListener('session-expired-or-canceled', handleSessionExpired);
            components.addEventListener('fatal-error', handleFatalError);

            const channelPicker = components.createChannelPickerComponent();

            container?.replaceChildren(channelPicker);
        } catch (err) {
            // Defer the state update until after the effect execution.
            queueMicrotask(() => {
                if (isMounted) {
                    setError(err.message || 'Unable to initialize the payment form.');
                }
            });
        }

        return () => {
            isMounted = false;

            if (components) {
                components.removeEventListener('submission-ready', handleSubmissionReady);
                components.removeEventListener('submission-not-ready', handleSubmissionNotReady);
                components.removeEventListener('submission-begin', handleSubmissionBegin);
                components.removeEventListener('submission-end', handleSubmissionEnd);
                components.removeEventListener('session-complete', handleSessionComplete);
                components.removeEventListener('session-expired-or-canceled', handleSessionExpired);
                components.removeEventListener('fatal-error', handleFatalError);
            }

            container?.replaceChildren();

            componentsRef.current = null;
        };
    }, [componentsSdkKey, paymentId, verifyPayment]);

    // Submit the selected payment method through Xendit.
    const handleSubmit = () => {
        if (!isReady || isSubmitting || isVerifying || isSessionComplete || !componentsRef.current) {
            return;
        }

        setError('');

        try {
            componentsRef.current.submit();
        } catch (err) {
            setError(err.message || 'Unable to submit the payment.');
        }
    };

    // Retry verification without creating another payment session.
    const handleRetryVerification = () => {
        if (!isSessionComplete || isVerifying) return;

        verifyPayment();
    };

    return (
        <>
            {/* ========== Payment section ========== */}
            <section className="payment-section">
                <div ref={paymentContainerRef} className="payment-section__container" />

                {/* ========== States ========== */}
                {error && (
                    <p className="payment-section__error" role="alert">
                        {error}
                    </p>
                )}

                {/* ========== Buttons ========== */}
                {isSessionComplete ? (
                    <button
                        type="button"
                        onClick={handleRetryVerification}
                        disabled={isVerifying}
                        className="payment-section__submit">
                        {isVerifying ? 'Verifying payment...' : 'Retry payment verification'}
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!isReady || isSubmitting || isVerifying}
                        className="payment-section__submit">
                        {isSubmitting
                            ? 'Processing payment...'
                            : isVerifying
                              ? 'Verifying payment...'
                              : 'Pay now'}
                    </button>
                )}
            </section>
        </>
    );
}

export default PaymentForm;
