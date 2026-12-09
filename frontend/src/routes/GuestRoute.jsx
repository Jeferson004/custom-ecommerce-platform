import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../utils/roles';
import PageLoader from '../components/PageLoader';

function GuestRoute() {
    const { user, profile, loading } = useAuth();

    if (loading) {
        return <PageLoader />;
    }

    if (user && !profile) {
        return <PageLoader />;
    }

    if (user && profile) {
        return <Navigate to={getHomePath(profile.role) ?? '/products'} replace />;
    }

    return <Outlet />;
}

export default GuestRoute;
