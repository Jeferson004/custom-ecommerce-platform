import RoleRoute from './RoleRoute';

const ALLOWED_ROLES = ['customer'];

function CustomerRoute() {
    return <RoleRoute allowedRoles={ALLOWED_ROLES} />;
}

export default CustomerRoute;