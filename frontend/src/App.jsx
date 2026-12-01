import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './providers/AuthProvider';
import PageLoader from './components/PageLoader';
import CustomerRoute from './routes/CustomerRoute';
import AdminRoute from './routes/AdminRoute';
import Login from './pages/Login';
import Register from './pages/Register';

const CustomerRoutes = lazy(() => import('./routes/CustomerRoutes'));
const AdminRoutes = lazy(() => import('./routes/AdminRoutes'));

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />

                        <Route element={<CustomerRoute />}>
                            <Route path="/customer/*" element={<CustomerRoutes />} />
                        </Route>

                        <Route element={<AdminRoute />}>
                            <Route path="/admin/*" element={<AdminRoutes />} />
                        </Route>
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
