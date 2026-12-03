import { NavLink } from 'react-router-dom';
import styles from './guestFooter.module.scss';

function GuestFooter() {
    return (
        <footer className={styles.footer}>
            <nav aria-label="Footer navigation">
                <ul className={styles.list}>
                    <li><NavLink to="/home" className={styles.link}>Home</NavLink></li>
                    <li><NavLink to="/aboutus" className={styles.link}>About Us</NavLink></li>
                    <li><NavLink to="/contactus" className={styles.link}>Contact Us</NavLink></li>
                    <li><NavLink to="/login" className={styles.link}>Login</NavLink></li>
                </ul>
            </nav>
            <p className={styles.copy}>© {new Date().getFullYear()} Your Company. All rights reserved.</p>
        </footer>
    );
}

export default GuestFooter;