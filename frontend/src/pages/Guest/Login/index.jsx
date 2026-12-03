import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../configs/supabase';
import { useAuth } from '../../../hooks/useAuth';
import { validateLogin } from '../../../utils/validateLogin';
import styles from './login.module.scss';

function Login() {
    const { authError } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState('');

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

        // VALIDATE LOGIN FIELDS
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
        } catch (caughtError) {
            setError(caughtError.message || 'Unable to log in.');
        } finally {
            setLoading(false);
        }
    };

    const message = error || authError;

    return (
        <main className={styles.loginContainer}>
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
                        Don't have an account? <Link to="/register">Register</Link>
                    </p>
                </div>
            </form>
        </main>
    );
}

export default Login;
