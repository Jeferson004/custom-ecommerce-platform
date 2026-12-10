import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useToggle } from '../../../hooks/useToggle';
import styles from './guestHeader.module.scss';

const navigation = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/aboutus' },
    { label: 'Contact Us', path: '/contactus' },
    { label: 'Products', path: '/products', activePrefix: '/products/' },
    { label: 'Cart', path: '/cart' },
];

function isItemActive(pathname, { path, activePrefix }) {
    const current = pathname.replace(/\/+$/, '') || '/';

    return current === path || (activePrefix && current.startsWith(activePrefix));
}

function GuestHeader() {
    const location = useLocation();
    const { isOpen, toggle, close } = useToggle();

    // Lock background scrolling while navigation is open
    useEffect(() => {
        if (!isOpen) return;

        const previousBodyOverflow = document.body.style.overflow;
        const previousHtmlOverflow = document.documentElement.style.overflow;

        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousBodyOverflow;
            document.documentElement.style.overflow = previousHtmlOverflow;
        };
    }, [isOpen]);

    return (
        <header className={styles.header}>
            <nav className={styles.navbar}>
                <div className={styles.container}>
                    <button
                        type="button"
                        className={`${styles.menuToggle} ${isOpen ? styles.menuToggleOpen : ''}`}
                        onClick={toggle}
                        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={isOpen}
                        aria-controls="guest-navigation">
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>

                    <div
                        id="guest-navigation"
                        className={`${styles.navigation} ${isOpen ? styles.sidebarOpen : ''}`}>
                        <ul className={styles.list}>
                            {navigation.map((item) => (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        end={!item.activePrefix}
                                        onClick={close}
                                        className={
                                            isItemActive(location.pathname, item)
                                                ? styles.activeLink
                                                : styles.links
                                        }>
                                        {item.label}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                        <ul className={styles.list}>
                            <li>
                                <NavLink to="/login" onClick={close} className={styles.links}>
                                    Login
                                </NavLink>
                            </li>

                            <li>
                                <NavLink to="/register" onClick={close} className={styles.links}>
                                    Register
                                </NavLink>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default GuestHeader;
