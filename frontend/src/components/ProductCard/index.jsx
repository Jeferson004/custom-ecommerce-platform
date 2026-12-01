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
        <article className={styles.productCard}>
            <div className={styles.imagePlaceholder}>
                <span>No image available</span>
            </div>

            <div className={styles.content}>
                <p className={styles.category}>{product.category_name || 'Uncategorized'}</p>

                <h2 className={styles.name}>{product.name}</h2>

                <p className={styles.price}>
                    {formattedPrice === 'Price unavailable' ? formattedPrice : `₱${formattedPrice}`}
                </p>

                {isOutOfStock && (
                    <p className={styles.stockError} role="status">
                        Out of stock
                    </p>
                )}

                <Link
                    to={`/customer/products/${product.id}`}
                    className={styles.viewButton}
                    aria-disabled={isUnavailable}
                    onClick={(event) => {
                        if (isUnavailable) {
                            event.preventDefault();
                        }
                    }}>
                    {isUnavailable ? 'Unavailable' : 'View product'}
                </Link>
            </div>
        </article>
    );
}

export default ProductCard;
