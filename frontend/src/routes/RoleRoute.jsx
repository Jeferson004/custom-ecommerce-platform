import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../utils/roles';
import PageLoader from '../components/PageLoader';

function RoleRoute({ allowedRoles }) {
    const { user, profile, loading } = useAuth();

    if (loading) return <PageLoader />;

    if (!user || !profile) return <Navigate to="/login" replace />;

    if (!allowedRoles.includes(profile.role)) {
        return <Navigate to={getHomePath(profile.role) ?? '/login'} replace />;
    }

    return <Outlet />;
}

export default RoleRoute;