import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../utils/roles';
import PageLoader from '../components/PageLoader';

function RoleRoute({ allowedRoles }) {
    const { user, profile, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <PageLoader />;
    }

    if (!user || !profile) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!allowedRoles.includes(profile.role)) {
        return <Navigate to={getHomePath(profile.role) ?? '/login'} replace />;
    }

    return <Outlet />;
}

export default RoleRoute;
