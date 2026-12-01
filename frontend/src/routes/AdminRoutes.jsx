import { Routes, Route } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import AdminDashboard from '../pages/Admin/Dashboard';
import AdminProducts from '../pages/Admin/Products';
import AdminInventory from '../pages/Admin/Inventory';
import AdminTransactions from '../pages/Admin/Transactions';
import AdminOrders from '../pages/Admin/Orders';
import AdminOrderDetails from '../pages/Admin/Orders/OrderDetails';

function AdminRoutes() {
    return (
        <Routes>
            <Route element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="inventory" element={<AdminInventory />} />
                <Route path="transactions" element={<AdminTransactions />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="orders/:id" element={<AdminOrderDetails />} />
            </Route>
        </Routes>
    );
}

export default AdminRoutes;