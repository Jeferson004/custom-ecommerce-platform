import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../../configs/supabase';
import { validateRegister } from '../../../utils/validateRegister';
import styles from './register.module.scss';

const EMAIL_EXISTS_MESSAGE = 'This email is already registered. Log in instead.';
const RESEND_COOLDOWN = 60;

function Register() {
    const location = useLocation();

    const redirectTo = location.state?.from;

    const destination = redirectTo
        ? `${redirectTo.pathname}${redirectTo.search || ''}${redirectTo.hash || ''}`
        : '/';

    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [emailAlreadyRegistered, setEmailAlreadyRegistered] = useState(false);
    const [verificationPending, setVerificationPending] = useState(false);
    const [cooldown, setCooldown] = useState(0);

    // Countdown timer
    useEffect(() => {
        if (cooldown <= 0) return;

        const timer = setInterval(() => {
            setCooldown((prev) => Math.max(prev - 1, 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [cooldown]);

    const clearFieldError = (field) => {
        setFieldErrors((prev) => ({
            ...prev,
            [field]: undefined,
        }));
    };

    const handleEmailChange = (event) => {
        setEmail(event.target.value);

        clearFieldError('email');

        // Reset email-specific states when the email changes.
        setEmailAlreadyRegistered(false);
        setVerificationPending(false);
        setCooldown(0);

        setMessage('');
        setError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setMessage('');

        // Do not submit while a request or cooldown is active.
        if (loading || emailAlreadyRegistered || cooldown > 0) {
            return;
        }

        // RESEND VERIFICATION EMAIL
        if (verificationPending) {
            setLoading(true);

            try {
                const { error: resendError } = await supabase.auth.resend({
                    type: 'signup',
                    email: email.trim(),
                });

                if (resendError) {
                    throw resendError;
                }

                setCooldown(RESEND_COOLDOWN);
                setMessage('Verification email sent. Please check your inbox.');
            } catch (caughtError) {
                setError(caughtError.message || 'Unable to resend verification email.');
            } finally {
                setLoading(false);
            }

            return;
        }

        // VALIDATE REGISTRATION FIELDS
        const errors = validateRegister({
            name,
            email,
            password,
            confirmPassword,
        });

        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        setLoading(true);

        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email: email.trim(),
                password,
                options: {
                    data: {
                        name: name.trim(),
                    },
                },
            });

            if (signUpError) {
                if (signUpError.message?.toLowerCase().includes('already registered')) {
                    setEmailAlreadyRegistered(true);
                    setFieldErrors({
                        email: EMAIL_EXISTS_MESSAGE,
                    });
                    return;
                }

                throw signUpError;
            }

            // Detect an existing account.
            if (data.user?.identities?.length === 0) {
                setEmailAlreadyRegistered(true);
                setFieldErrors({
                    email: EMAIL_EXISTS_MESSAGE,
                });
                return;
            }

            // Email confirmation is disabled.
            if (data.session) {
                navigate(destination, { replace: true });
                return;
            }
            // Email confirmation is enabled.
            setVerificationPending(true);
            setCooldown(RESEND_COOLDOWN);
            setMessage('Registration successful. Verification email sent. Please check your inbox.');
        } catch (caughtError) {
            setError(caughtError.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    const isButtonDisabled = loading || emailAlreadyRegistered || (verificationPending && cooldown > 0);

    const getButtonLabel = () => {
        if (loading) {
            return verificationPending ? 'Sending verification email...' : 'Creating account...';
        }

        if (emailAlreadyRegistered) {
            return 'Email already registered';
        }

        if (verificationPending && cooldown > 0) {
            return `Resend verification in ${cooldown}s`;
        }

        if (verificationPending) {
            return 'Resend verification email';
        }

        return 'Register';
    };

    return (
        <main className={styles.registerContainer}>
            <h1>Create an account</h1>
            <p>Register to start shopping.</p>

            <form onSubmit={handleSubmit} noValidate>
                <div className={styles.labelAndInput}>
                    <label htmlFor="name">Full name</label>
                    <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                            clearFieldError('name');
                        }}
                        maxLength={100}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                        required
                        disabled={verificationPending || emailAlreadyRegistered}
                    />

                    {fieldErrors.name && (
                        <p id="name-error" className={styles.error}>
                            {fieldErrors.name}
                        </p>
                    )}
                </div>

                <div className={styles.labelAndInput}>
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={handleEmailChange}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                        required
                        disabled={verificationPending}
                    />

                    {fieldErrors.email && (
                        <p id="email-error" className={styles.error}>
                            {fieldErrors.email}

                            {emailAlreadyRegistered && (
                                <>
                                    {' '}
                                    <Link to="/login">Go to login</Link>
                                </>
                            )}
                        </p>
                    )}
                </div>

                <div className={styles.labelAndInput}>
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => {
                            setPassword(event.target.value);
                            clearFieldError('password');
                        }}
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                        required
                        disabled={verificationPending || emailAlreadyRegistered}
                    />

                    {fieldErrors.password && (
                        <p id="password-error" className={styles.error}>
                            {fieldErrors.password}
                        </p>
                    )}
                </div>

                <div className={styles.labelAndInput}>
                    <label htmlFor="confirmPassword">Confirm password</label>
                    <input
                        id="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => {
                            setConfirmPassword(event.target.value);
                            clearFieldError('confirmPassword');
                        }}
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        aria-describedby={
                            fieldErrors.confirmPassword ? 'confirmPassword-error' : undefined
                        }
                        required
                        disabled={verificationPending || emailAlreadyRegistered}
                    />

                    {fieldErrors.confirmPassword && (
                        <p id="confirmPassword-error" className={styles.error}>
                            {fieldErrors.confirmPassword}
                        </p>
                    )}
                </div>

                <div className={styles.buttonAndLink}>
                    <button type="submit" disabled={isButtonDisabled}>
                        {getButtonLabel()}
                    </button>

                    {error && <p role="alert">{error}</p>}
                    {message && <p role="status">{message}</p>}

                    <p>
                        Already have an account?{' '}
                        <Link to="/login" state={location.state}>
                            Log in
                        </Link>
                    </p>
                </div>
            </form>
        </main>
    );
}

export default Register;
