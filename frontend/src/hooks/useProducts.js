import { useEffect, useState } from 'react';
import { getProducts } from '../api/products';

function useProducts() {
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [productsError, setProductsError] = useState('');

    useEffect(() => {
        let ignore = false;

        const loadProducts = async () => {
            try {
                const data = await getProducts();

                if (!Array.isArray(data)) {
                    throw new Error('The products API did not return an array.');
                }

                if (!ignore) {
                    setProducts(data);
                }
            } catch (error) {
                if (!ignore) {
                    setProductsError(error.message);
                }
            } finally {
                if (!ignore) {
                    setLoadingProducts(false);
                }
            }
        };

        loadProducts();

        return () => {
            ignore = true;
        };
    }, []);

    return { products, loadingProducts, productsError };
}

export default useProducts;
