import { Routes, Route } from 'react-router-dom';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import CustomerLayout from './layouts/CustomerLayout';
import GuestLayout from './layouts/GuestLayout';

// Route guards
import GuestRoute from './routes/GuestRoute';
import RoleRoute from './routes/RoleRoute';

// Public pages
import Login from './pages/Guest/Login';
import Register from './pages/Guest/Register';
import Home from './pages/Guest/Home';
import AboutUs from './pages/Guest/AboutUs';
import ContactUs from './pages/Guest/ContactUs';

// Customer pages
import ProductPage from './pages/Customer/Product';
import ProductDetails from './pages/Customer/Product/ProductDetails';
import Cart from './pages/Customer/Cart';
import Checkout from './pages/Customer/Checkout';
import Address from './pages/Customer/Address';
import Orders from './pages/Customer/Orders';
import OrderDetails from './pages/Customer/Orders/OrderDetails';

// Admin pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminProducts from './pages/Admin/Products';
import AdminInventory from './pages/Admin/Inventory';
import AdminTransactions from './pages/Admin/Transactions';
import AdminOrders from './pages/Admin/Orders';
import AdminOrderDetails from './pages/Admin/Orders/OrderDetails';

function App() {
    return (
        <Routes>
            <Route element={<GuestRoute />}>
                <Route element={<GuestLayout />}>
                    <Route path="/home" element={<Home />} />
                    <Route path="/aboutus" element={<AboutUs />} />
                    <Route path="/contactus" element={<ContactUs />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>
            </Route>

            <Route element={<RoleRoute allowedRoles={['customer']} />}>
                <Route path="/customer" element={<CustomerLayout />}>
                    <Route index element={<ProductPage />} />
                    <Route path="cart" element={<Cart />} />
                    <Route path="products/:id" element={<ProductDetails />} />
                    <Route path="address" element={<Address />} />
                    <Route path="checkout" element={<Checkout />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="orders/:id" element={<OrderDetails />} />
                </Route>
            </Route>

            <Route element={<RoleRoute allowedRoles={['admin', 'staff']} />}>
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="inventory" element={<AdminInventory />} />
                    <Route path="transactions" element={<AdminTransactions />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="orders/:id" element={<AdminOrderDetails />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;
