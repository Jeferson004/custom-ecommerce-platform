import RoleRoute from './RoleRoute';

const ALLOWED_ROLES = ['staff', 'admin'];

function AdminRoute() {
    return <RoleRoute allowedRoles={ALLOWED_ROLES} />;
}

export default AdminRoute;