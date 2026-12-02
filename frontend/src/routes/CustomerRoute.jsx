// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import PageLoader from '../components/PageLoader';

// function CustomerRoute() {
//     const { user, profile, loading } = useAuth();

//     if (loading) {
//         return <PageLoader />;
//     }

//     if (!user) {
//         return <Navigate to="/login" replace />;
//     }

//     if (profile?.role !== 'customer') {
//         return <Navigate to="/admin" replace />;
//     }

//     return <Outlet />;
// }

// export default CustomerRoute;
