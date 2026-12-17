import { Link } from 'react-router-dom';
import styles from './productCard.module.scss';

function ProductCard({ product }) {
    const price = Number(product.price);

    const formattedPrice =
        Number.isFinite(price) && price >= 0
            ? price.toLocaleString('en-PH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
              })
            : null;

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
            <div className={styles.imageContainer}>
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className={styles.productImage}
                        loading="lazy"
                    />
                ) : (
                    <span className={styles.imageFallback}>No image available</span>
                )}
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
