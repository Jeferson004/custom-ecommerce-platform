import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../../configs/supabase';
import { useAuth } from '../../../hooks/useAuth';
import { validateLogin } from '../../../utils/validateLogin';
import { getHomePath } from '../../../utils/roles';
import styles from './login.module.scss';

function getRedirectPath(from) {
    if (!from) return null;

    const pathname = typeof from === 'string' ? from : from.pathname;

    // Only allow internal application paths.
    if (typeof pathname !== 'string' || !pathname.startsWith('/') || pathname.startsWith('//')) {
        return null;
    }

    const search = typeof from === 'object' ? from.search || '' : '';
    const hash = typeof from === 'object' ? from.hash || '' : '';

    return `${pathname}${search}${hash}`;
}

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const { authError, profile } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState('');

    const destination =
        getRedirectPath(location.state?.from) || getHomePath(profile?.role) || '/products';

    const clearFieldError = (field) => {
        setFieldErrors((prev) => ({
            ...prev,
            [field]: undefined,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');

        if (loading) return;

        const errors = validateLogin({
            email,
            password,
        });

        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        setLoading(true);

        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });

            if (signInError) {
                setError('Invalid email or password.');
                return;
            }

            // AuthProvider handles the authentication state update.
            // RoleRoute will wait for the user profile if it is still loading.
            navigate(destination, { replace: true });
        } catch (caughtError) {
            setError(caughtError.message || 'Unable to log in.');
        } finally {
            setLoading(false);
        }
    };

    const message = error || authError;

    return (
        <>
            {/* ========== Login section ========== */}
            <section className={styles.loginSection}>
                <div className={styles.headerAndDescription}>
                    <h1>Log in</h1>
                    <p>Sign in to access your shopping cart.</p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className={styles.labelAndInput}>
                        <label htmlFor="email">Email</label>

                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                clearFieldError('email');
                            }}
                            aria-invalid={Boolean(fieldErrors.email)}
                            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                            required
                        />

                        {fieldErrors.email && (
                            <p id="email-error" className={styles.error}>
                                {fieldErrors.email}
                            </p>
                        )}
                    </div>

                    <div className={styles.labelAndInput}>
                        <label htmlFor="password">Password</label>

                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value);
                                clearFieldError('password');
                            }}
                            aria-invalid={Boolean(fieldErrors.password)}
                            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                            required
                        />

                        {fieldErrors.password && (
                            <p id="password-error" className={styles.error}>
                                {fieldErrors.password}
                            </p>
                        )}
                    </div>

                    <div className={styles.buttonAndLink}>
                        {message && (
                            <p role="alert" className={styles.error}>
                                {message}
                            </p>
                        )}

                        <button type="submit" disabled={loading}>
                            {loading ? 'Logging in...' : 'Log in'}
                        </button>

                        <p>
                            Don't have an account?{' '}
                            <Link to="/register" state={location.state}>
                                Register
                            </Link>
                        </p>
                    </div>
                </form>
            </section>
        </>
    );
}

export default Login;
