import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PageLoader from '../components/PageLoader';

function RoleRoute({ allowedRoles }) {
    const { user, profile, loading } = useAuth();

    if (loading) return <PageLoader />;
    if (!user) return <Navigate to="/login" replace />;
    if (!profile || !allowedRoles.includes(profile.role)) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default RoleRoute;