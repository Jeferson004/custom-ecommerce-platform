import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useToggle } from '../../../hooks/useToggle';
import LogoutButton from '../../Buttons/LogoutButton';
import styles from './customerHeader.module.scss';

import { customerNavigation } from '../../../navigation/customerNavigation';

function CustomerHeader() {
    const { isOpen, toggle, close } = useToggle();

    // Prevent background scrolling while the menu is open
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
                        aria-controls="customer-navigation">
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>

                    <div
                        id="customer-navigation"
                        className={`${styles.navigation} ${isOpen ? styles.sidebarOpen : ''}`}>
                        <ul className={styles.list}>
                            {customerNavigation.map((item) => (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        end={!item.activePrefix}
                                        onClick={close}
                                        className={({ isActive }) =>
                                            isActive ? styles.activeLink : styles.links
                                        }>
                                        {item.label}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                        <ul className={styles.list}>
                            <li>
                                <LogoutButton className={styles.logoutButton} />
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default CustomerHeader;
