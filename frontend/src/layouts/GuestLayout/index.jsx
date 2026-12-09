import { Outlet } from 'react-router-dom';
import GuestHeader from '../../components/Headers/GuestHeader';
import GuestFooter from '../../components/Footers/GuestFooter/';
import styles from './guestLayout.module.scss';

function GuestLayout() {
    return (
        <div className={styles.layout}>
            <GuestHeader />
            
            <main className={styles.main}>
                <Outlet />
            </main>
            <GuestFooter />
        </div>
    );
}

export default GuestLayout;