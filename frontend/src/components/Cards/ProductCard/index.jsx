import { Link } from 'react-router-dom';
import styles from './productCard.module.scss';

function ProductCard({ product, stockQuantity }) {
    const price = Number(product.price);

    const formattedPrice = Number.isFinite(price)
        ? price.toLocaleString('en-PH', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
          })
        : 'Price unavailable';

    // Unknown stock (null/undefined) is not treated as out of stock
    const isOutOfStock = Number.isFinite(stockQuantity) && stockQuantity < 1;
    const isUnavailable = !product.is_active;

    return (
        <>
            <Link
                to={`/customer/products/${product.id}`}
                className={styles.productCard}
                aria-disabled={isUnavailable}
                onClick={(event) => {
                    if (isUnavailable) {
                        event.preventDefault();
                    }
                }}>
                <div className={styles.imagePlaceholder}>
                    <span>No image available</span>
                </div>

                <div className={styles.content}>
                    <h2 className={styles.name}>{product.name}</h2>
                    <div className={styles.priceAndStock}>
                        {formattedPrice === 'Price unavailable' ? (
                            <span className={styles.stockError} role="status">
                                Price unavailable
                            </span>
                        ) : (
                            `₱${formattedPrice}`
                        )}
                        {isOutOfStock && (
                            <span className={styles.stockError} role="status">
                                Out of stock
                            </span>
                        )}
                    </div>
                </div>
            </Link>
        </>
    );
}

export default ProductCard;
