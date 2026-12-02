// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import PageLoader from '../components/PageLoader';

// function AdminRoute() {
//     const { user, profile, loading } = useAuth();

//     if (loading) {
//         return <PageLoader />;
//     }

//     if (!user) {
//         return <Navigate to="/login" replace />;
//     }

//     if (profile?.role !== 'admin') {
//         return <Navigate to="/customer" replace />;
//     }

//     return <Outlet />;
// }

// export default AdminRoute;
