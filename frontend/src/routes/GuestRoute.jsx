import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../utils/roles';
import PageLoader from '../components/PageLoader';

function GuestRoute() {
    const { user, profile, loading } = useAuth();

    if (loading) return <PageLoader />;

    const home = user && profile ? getHomePath(profile.role) : null;

    if (home) return <Navigate to={home} replace />;

    return <Outlet />;
}

export default GuestRoute;