import ProductCard from '../../../components/Cards/ProductCard';
import styles from './product.module.scss';
import PageLoader from '../../../components/PageLoader';
import useInventory from '../../../hooks/useInventory';
import useProducts from '../../../hooks/useProducts';

function ProductPage() {
    const { getStockQuantity } = useInventory();
    const { products, loadingProducts, productsError } = useProducts();

    if (loadingProducts) {
        return <PageLoader />;
    }

    if (productsError) {
        return (
            <div className={styles.productContainer}>
                <h1 className={styles.title}>Products</h1>
                <p role="alert" className={styles.error}>
                    Unable to load products: {productsError}
                </p>

                <button
                    type="button"
                    className={styles.retryButton}
                    onClick={() => window.location.reload()}>
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className={styles.productContainer}>
            {/* <header className={styles.header}>
                <h1 className={styles.title}>Our Products</h1>
                <p className={styles.subtitle}>Browse our available products.</p>
            </header> */}

            <section>
                {products.length === 0 ? (
                    <p className={styles.message}>No products found.</p>
                ) : (
                    <div className={styles.productGrid}>
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                stockQuantity={getStockQuantity(product.id)}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default ProductPage;
