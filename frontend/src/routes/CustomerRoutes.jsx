import { Routes, Route } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import ProductPage from '../pages/Product';
import ProductDetails from '../pages/Product/ProductDetails';
import Cart from '../pages/Cart/';
import Address from '../pages/Address';
import Checkout from '../pages/Checkout';
import Orders from '../pages/Orders';
import OrderDetails from '../pages/Orders/OrderDetails';

function CustomerRoutes() {
    return (
        <Routes>
            <Route element={<CustomerLayout />}>
                <Route index element={<ProductPage />} />
                <Route path="cart" element={<Cart />} />
                <Route path="products/:id" element={<ProductDetails />} />
                <Route path="address" element={<Address />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="orders" element={<Orders />} />
                <Route path="orders/:id" element={<OrderDetails />} />
            </Route>
        </Routes>
    );
}

export default CustomerRoutes;
