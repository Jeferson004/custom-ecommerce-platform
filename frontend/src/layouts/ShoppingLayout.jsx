import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import GuestLayout from './GuestLayout';
import CustomerLayout from './CustomerLayout';
import PageLoader from '../components/PageLoader';

function ShoppingLayout() {
    const { user, profile, loading } = useAuth();

    if (loading) {
        return <PageLoader />;
    }

    // Only authenticated customers use CustomerLayout.
    if (user && profile?.role === 'customer') {
        return <CustomerLayout />;
    }

    // Authenticated staff/admin should not use the guest shopping layout.
    if (user && profile) {
        return <Navigate to="/admin" replace />;
    }

    // Guests can browse and use the guest cart.
    return <GuestLayout />;
}

export default ShoppingLayout;
