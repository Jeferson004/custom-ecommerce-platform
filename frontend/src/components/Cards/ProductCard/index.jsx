import { Link } from 'react-router-dom';
import styles from './productCard.module.scss';

function ProductCard({ product, stockQuantity, showStock = true }) {
    const price = Number(product.price);

    const formattedPrice =
        Number.isFinite(price) && price >= 0
            ? price.toLocaleString('en-PH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
              })
            : null;

    const availableStock = stockQuantity == null ? null : Number(stockQuantity);

    const isOutOfStock =
        availableStock !== null && Number.isFinite(availableStock) && availableStock < 1;

    const isUnavailable = product.is_active === false;

    return (
        <Link
            to={`/products/${product.id}`}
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
                    {formattedPrice !== null ? (
                        `₱${formattedPrice}`
                    ) : (
                        <span className={styles.stockError} role="status">
                            Price unavailable
                        </span>
                    )}

                    {showStock && isOutOfStock && (
                        <span className={styles.stockError} role="status">
                            Out of stock
                        </span>
                    )}

                    {isUnavailable && (
                        <span className={styles.stockError} role="status">
                            Unavailable
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}

export default ProductCard;
