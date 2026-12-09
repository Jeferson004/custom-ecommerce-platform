import styles from './button.module.scss';
import { Link } from 'react-router-dom';

function Button({
    children,
    variant = 'primary',
    size = 'medium',
    type = 'button',
    disabled = false,
    className = '',
    ...props
}) {
    const variantClass = styles[variant] ?? styles.primary;
    const sizeClass = styles[size] ?? styles.medium;

    return (
        <Link
            to={'/login'}
            type={type}
            className={`${styles.button} ${variantClass} ${sizeClass} ${className}`}
            disabled={disabled}
            {...props}>
            {children}
        </Link>
    );
}

export default Button;
