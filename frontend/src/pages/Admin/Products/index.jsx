import { useEffect, useState } from 'react';
import { getProducts, getProductById, createProduct, updateProduct } from '../../../api/products';
import { getCategories } from '../../../api/categories';
import ProductForm from './ProductForm';
import styles from './products.module.scss';
import { RegularButton } from '../../../components/Buttons';

function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingEditId, setLoadingEditId] = useState(null);
    const [updatingProductId, setUpdatingProductId] = useState(null);

    const [error, setError] = useState('');

    // Fetch products and categories.
    const fetchData = async () => {
        try {
            setError('');

            const [productsData, categoriesData] = await Promise.all([getProducts(), getCategories()]);

            setProducts(productsData);
            setCategories(categoriesData);
        } catch (error) {
            setError(error.message || 'Unable to load products.');
        }
    };

    // Initial data loading.
    useEffect(() => {
        let ignore = false;

        const loadData = async () => {
            try {
                const [productsData, categoriesData] = await Promise.all([
                    getProducts(),
                    getCategories(),
                ]);

                if (!ignore) {
                    setProducts(productsData);
                    setCategories(categoriesData);
                }
            } catch (error) {
                if (!ignore) {
                    setError(error.message || 'Unable to load products.');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            ignore = true;
        };
    }, []);

    // Create or update a product.
    const handleSubmitProduct = async (productData) => {
        const response = editingProduct
            ? await updateProduct(editingProduct.id, productData)
            : await createProduct(productData);

        const savedProduct = response?.product ?? response?.data?.product ?? response?.data ?? response;

        if (!savedProduct?.id) {
            throw new Error('Unable to retrieve the saved product ID.');
        }

        return savedProduct;
    };

    // Load complete product details before opening edit form.
    const handleEditProduct = async (product) => {
        try {
            setError('');
            setLoadingEditId(product.id);

            const response = await getProductById(product.id);

            const productDetails =
                response?.product ?? response?.data?.product ?? response?.data ?? response;

            if (!productDetails?.id) {
                throw new Error('Unable to load product details.');
            }

            setEditingProduct(productDetails);
            setShowForm(true);
        } catch (error) {
            setError(error.message || 'Unable to load product details.');
        } finally {
            setLoadingEditId(null);
        }
    };

    // Activate or deactivate a product.
    const handleToggleProductStatus = async (product) => {
        try {
            setError('');
            setUpdatingProductId(product.id);

            const productData = {
                category_id: product.category_id,
                name: product.name,
                description: product.description,
                price: Number(product.price),
                sku: product.sku,
                is_active: !product.is_active,
            };

            await updateProduct(product.id, productData);
            await fetchData();
        } catch (error) {
            setError(error.message || 'Unable to update product status.');
        } finally {
            setUpdatingProductId(null);
        }
    };

    // Open create form.
    const handleAddProduct = () => {
        setEditingProduct(null);
        setShowForm(true);
    };

    // Close form and refresh product list.
    const handleCloseForm = async () => {
        setShowForm(false);
        setEditingProduct(null);

        await fetchData();
    };

    if (loading) {
        return <p role="status">Loading products...</p>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2>Product Management</h2>

                <div className={styles.addButtonContainer}>
                    <RegularButton
                        variant="tertiary"
                        type="button"
                        onClick={handleAddProduct}
                        disabled={Boolean(loadingEditId)}>
                        Add product
                    </RegularButton>
                </div>
            </div>

            {error && <p role="alert">{error}</p>}

            {showForm && (
                <ProductForm
                    categories={categories}
                    product={editingProduct}
                    onSubmit={handleSubmitProduct}
                    onCancel={handleCloseForm}
                />
            )}

            <section className={styles.productList}>
                <h3>Products ({products.length})</h3>

                {products.length === 0 ? (
                    <p>No products found.</p>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.id}</td>
                                        <td>{product.name}</td>
                                        <td>{product.category_name}</td>
                                        <td>₱{Number(product.price).toFixed(2)}</td>
                                        <td>{product.is_active ? 'Active' : 'Inactive'}</td>
                                        <td>
                                            <div className={styles.actionButtons}>
                                                <RegularButton
                                                    variant="tertiary"
                                                    type="button"
                                                    onClick={() => handleEditProduct(product)}
                                                    disabled={
                                                        Boolean(loadingEditId) ||
                                                        updatingProductId === product.id
                                                    }>
                                                    {loadingEditId === product.id
                                                        ? 'Loading...'
                                                        : 'Edit'}
                                                </RegularButton>

                                                <RegularButton
                                                    variant="tertiary"
                                                    type="button"
                                                    onClick={() => handleToggleProductStatus(product)}
                                                    disabled={
                                                        updatingProductId === product.id ||
                                                        Boolean(loadingEditId)
                                                    }>
                                                    {updatingProductId === product.id
                                                        ? 'Updating...'
                                                        : product.is_active
                                                          ? 'Deactivate'
                                                          : 'Activate'}
                                                </RegularButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default AdminProducts;
