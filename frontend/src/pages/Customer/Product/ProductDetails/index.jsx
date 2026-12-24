import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../../../../api/products';
import ProductCard from '../../../../components/Cards/ProductCard';
import styles from './productDetails.module.scss';
import PageLoader from '../../../../components/PageLoader';
import useInventory from '../../../../hooks/useInventory';
import useProducts from '../../../../hooks/useProducts';
import { useCart } from '../../../../hooks/useCart';

function ProductDetails() {
    const { addToCart } = useCart();
    const { id } = useParams();

    const { getStockQuantity, loadingInventory, inventoryError } = useInventory();
    const { products, loadingProducts, productsError } = useProducts();

    const [product, setProduct] = useState(null);
    const [loadingProduct, setLoadingProduct] = useState(true);
    const [productError, setProductError] = useState('');

    const [selectedImageUrl, setSelectedImageUrl] = useState('');

    const [addingToCart, setAddingToCart] = useState(false);
    const [cartMessage, setCartMessage] = useState('');
    const [cartError, setCartError] = useState('');

    // Fetch selected product
    useEffect(() => {
        let ignore = false;

        const loadProduct = async () => {
            setLoadingProduct(true);
            setProductError('');
            setProduct(null);
            setSelectedImageUrl('');

            setCartMessage('');
            setCartError('');

            try {
                const data = await getProductById(id);

                if (!ignore) {
                    setProduct(data);
                }
            } catch (error) {
                if (!ignore) {
                    setProductError(error.message);
                }
            } finally {
                if (!ignore) {
                    setLoadingProduct(false);
                }
            }
        };

        loadProduct();

        return () => {
            ignore = true;
        };
    }, [id]);

    // Add selected product to cart
    const handleAddToCart = async () => {
        if (!product || addingToCart) return;

        const stockQuantity = getStockQuantity(product.id);

        if (stockQuantity === null) {
            setCartMessage('');
            setCartError('Unable to verify product stock. Please try again.');
            return;
        }

        if (stockQuantity < 1) {
            setCartMessage('');
            setCartError('Out of stock.');
            return;
        }

        setAddingToCart(true);
        setCartMessage('');
        setCartError('');

        try {
            await addToCart(product, 1);
            setCartMessage('Product added to cart.');
        } catch (error) {
            setCartError(error.message || 'Unable to add product to cart.');
        } finally {
            setAddingToCart(false);
        }
    };

    // Product loading state
    if (loadingProduct) {
        return <PageLoader />;
    }

    // Product error state
    if (productError) {
        const isNotFound =
            productError.toLowerCase().includes('not found') ||
            productError.toLowerCase().includes('404');

        return (
            <div className={styles.productsContainer}>
                <h1>{isNotFound ? 'Product not found' : 'Unable to load product'}</h1>

                <p className={styles.error} role="alert">
                    {isNotFound
                        ? 'This product does not exist or may have been removed.'
                        : productError}
                </p>

                <Link to="/customer">Back to products</Link>
            </div>
        );
    }

    // Product unavailable state
    if (!product || !product.is_active) {
        return (
            <div className={styles.productsContainer}>
                <h1>Product unavailable</h1>
                <p>This product is unavailable or does not exist.</p>
                <Link to="/customer">Back to products</Link>
            </div>
        );
    }

    const price = Number(product.price);
    const stockQuantity = getStockQuantity(product.id);
    const isOutOfStock = stockQuantity !== null && stockQuantity < 1;

    // Prepare gallery images
    const galleryImages = Array.isArray(product.images)
        ? product.images.filter((image) => image?.image_url)
        : [];

    // Backward compatibility with products that only have image_url
    const productImages =
        galleryImages.length > 0
            ? galleryImages
            : product.image_url
              ? [
                    {
                        image_url: product.image_url,
                        alt_text: product.name,
                        is_primary: true,
                    },
                ]
              : [];

    // Find selected image, otherwise use primary image or first image
    const selectedImage =
        productImages.find((image) => image.image_url === selectedImageUrl) ||
        productImages.find((image) => image.is_primary) ||
        productImages[0];

    // Exclude currently selected product
    const otherProducts = products.filter((item) => String(item.id) !== String(product.id));

    return (
        <>
            {/* ========== Products container ========== */}
            <div className={styles.productsContainer}>
                
                {/* ========== Product preview section ========== */}
                <section className={styles.productPreviewSection}>
                    <div className={styles.imageGallery}>
                        <div className={styles.mainImageContainer}>
                            {selectedImage ? (
                                <img
                                    src={selectedImage.image_url}
                                    alt={selectedImage.alt_text || product.name}
                                    className={styles.mainImage}
                                />
                            ) : (
                                <span className={styles.imageFallback}>No image available</span>
                            )}
                        </div>

                        {productImages.length > 1 && (
                            <div className={styles.thumbnailList} aria-label="Product images">
                                {productImages.map((image, index) => {
                                    const isSelected = selectedImage?.image_url === image.image_url;

                                    return (
                                        <button
                                            key={image.id ?? image.image_url}
                                            type="button"
                                            className={`${styles.thumbnailButton} ${
                                                isSelected ? styles.selectedThumbnail : ''
                                            }`}
                                            onClick={() => setSelectedImageUrl(image.image_url)}
                                            aria-label={`View product image ${index + 1}`}
                                            aria-pressed={isSelected}>
                                            <img
                                                src={image.image_url}
                                                alt=""
                                                className={styles.thumbnailImage}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className={styles.productInfo}>
                        <p className={styles.category}>{product.category_name || 'Uncategorized'}</p>

                        <h1>{product.name}</h1>

                        <p className={styles.price}>
                            {Number.isFinite(price)
                                ? `₱${price.toLocaleString('en-PH', {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                  })}`
                                : 'Price unavailable'}
                        </p>

                        <p className={styles.description}>
                            {product.description || 'No description available.'}
                        </p>

                        <p className={styles.stock}>
                            {loadingInventory
                                ? 'Checking stock...'
                                : inventoryError
                                  ? 'Stock unavailable'
                                  : `Stock: ${stockQuantity}`}
                        </p>

                        <button
                            className={
                                isOutOfStock ? styles.addToCartDisabledButton : styles.addToCartButton
                            }
                            type="button"
                            onClick={handleAddToCart}
                            disabled={
                                addingToCart ||
                                loadingInventory ||
                                Boolean(inventoryError) ||
                                isOutOfStock
                            }>
                            {addingToCart ? 'Adding...' : isOutOfStock ? 'Out of stock' : 'Add to Cart'}
                        </button>

                        {cartMessage && <p role="status">{cartMessage}</p>}
                        {cartError && <p role="alert">{cartError}</p>}
                    </div>
                </section>

                {/* ========== Other products section ========== */}
                <section className={styles.otherProductsSection}>
                    {loadingProducts ? (
                        <p role="status" className={styles.message}>
                            Loading products...
                        </p>
                    ) : productsError ? (
                        <p role="alert" className={styles.error}>
                            Unable to load products: {productsError}
                        </p>
                    ) : otherProducts.length === 0 ? (
                        <p className={styles.message}>No products found.</p>
                    ) : (
                        <div className={styles.productGrid}>
                            {otherProducts.map((item) => (
                                <ProductCard
                                    key={item.id}
                                    product={item}
                                    stockQuantity={getStockQuantity(item.id)}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

export default ProductDetails;
