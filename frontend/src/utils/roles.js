export function getHomePath(role) {
    if (role === 'admin' || role === 'staff') return '/admin';
    if (role === 'customer') return '/customer';
    return null;
}