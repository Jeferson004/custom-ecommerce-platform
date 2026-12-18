import { Link } from 'react-router-dom';
import styles from './button.module.scss';

export function RegularButton({
    children,
    variant = '',
    size = 'small',
    type = 'button',
    disabled = false,
    className = '',
    ...props
}) {
    const variantClass = styles[variant];
    const sizeClass = styles[size] ?? styles.medium;

    return (
        <button
            type={type}
            className={`${styles.button} ${variantClass} ${sizeClass} ${className}`}
            disabled={disabled}
            {...props}>
            {children}
        </button>
    );
}

export function LinkButton({
    children,
    to,
    variant = '',
    size = 'small',
    disabled = false,
    className = '',
    ...props
}) {
    const variantClass = styles[variant];
    const sizeClass = styles[size] ?? styles.medium;
    const buttonClass = `${styles.button} ${variantClass} ${sizeClass} ${className}`;

    if (disabled) {
        return (
            <span className={`${buttonClass} ${styles.disabled}`} aria-disabled="true">
                {children}
            </span>
        );
    }

    return (
        <Link to={to} className={buttonClass} {...props}>
            {children}
        </Link>
    );
}
