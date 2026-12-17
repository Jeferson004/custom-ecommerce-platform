import { useState } from 'react';
import { useModalDialog } from '../../../../hooks/useModalDialog';
import { uploadProductImage } from '../../../../api/productImages';
import styles from './ProductForm.module.scss';
import ProductImagePreview from './ProductImagePreview';

function ProductForm({ categories = [], product = null, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        category_id: product?.category_id ?? '',
        name: product?.name ?? '',
        description: product?.description ?? '',
        price: product?.price ?? '',
        sku: product?.sku ?? '',
        is_active: product?.is_active ?? true,
    });

    const [selectedFiles, setSelectedFiles] = useState([]);
    const [savedProduct, setSavedProduct] = useState(product);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { dialogRef, handleCancel } = useModalDialog({
        onCancel,
        isBusy: loading,
    });

    const isEditing = Boolean(product);

    const submitLabel = isEditing ? 'Update Product' : 'Create Product';
    const loadingLabel = isEditing ? 'Saving...' : 'Creating...';

    // Existing uploaded images.
    const existingImages = savedProduct?.images?.length
        ? savedProduct.images
        : product?.images?.length
          ? product.images
          : product?.image_url
            ? [
                  {
                      image_url: product.image_url,
                      alt_text: product.name,
                      is_primary: true,
                  },
              ]
            : [];

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    // Validate and select images.
    const handleImageChange = (event) => {
        const files = Array.from(event.target.files || []);
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];

        const validFiles = files.filter(
            (file) => validTypes.includes(file.type) && file.size <= 5 * 1024 * 1024,
        );

        if (validFiles.length !== files.length) {
            setError('Only JPEG, PNG, and WebP images up to 5 MB are allowed.');
        } else {
            setError('');
        }

        setSelectedFiles((previous) => [...previous, ...validFiles]);

        event.target.value = '';
    };

    const removeSelectedImage = (fileToRemove) => {
        setSelectedFiles((previous) => previous.filter((file) => file !== fileToRemove));
    };

    // Save product and upload images.
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!formData.category_id || !formData.name.trim() || formData.price === '') {
            setError('Please complete all required fields.');
            return;
        }

        if (!Number.isFinite(Number(formData.price)) || Number(formData.price) < 0) {
            setError('Please enter a valid price.');
            return;
        }

        try {
            setLoading(true);

            const productData = {
                ...formData,
                category_id: Number(formData.category_id),
                name: formData.name.trim(),
                price: Number(formData.price),
                description: formData.description.trim() || null,
                sku: formData.sku.trim() || null,
            };

            // Save product first.
            let currentProduct = savedProduct;

            if (!currentProduct || isEditing) {
                const updatedProduct = await onSubmit(productData);

                currentProduct = {
                    ...currentProduct,
                    ...updatedProduct,
                    images: updatedProduct?.images ?? currentProduct?.images ?? [],
                };

                setSavedProduct(currentProduct);
            }

            if (!currentProduct?.id) {
                throw new Error('Product was saved, but its ID was not returned.');
            }

            // Upload new images sequentially.
            let uploadedCount = 0;

            for (const file of [...selectedFiles]) {
                const imageOrder = existingImages.length + uploadedCount;

                await uploadProductImage(currentProduct.id, file, {
                    altText: `${currentProduct.name} image ${imageOrder + 1}`,
                    sortOrder: imageOrder,
                    isPrimary: existingImages.length === 0 && uploadedCount === 0,
                });

                uploadedCount++;

                // Remove only successfully uploaded files.
                setSelectedFiles((previous) =>
                    previous.filter((selectedFile) => selectedFile !== file),
                );
            }

            if (onCancel) {
                await onCancel();
            }
        } catch (error) {
            setError(error.message || 'Unable to save product or upload images.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby="product-form-title"
            onCancel={handleCancel}>
            <form onSubmit={handleSubmit} className={styles.productForm}>
                <h2 id="product-form-title">{isEditing ? 'Edit Product' : 'Add Product'}</h2>

                {error && <p role="alert">{error}</p>}

                {/* Existing uploaded images */}
                {existingImages.length > 0 && (
                    <div className={styles.existingImagesSection}>
                        <p>Uploaded Images</p>

                        <div className={styles.imagePreviews}>
                            {existingImages.map((image, index) => (
                                <div key={image.id ?? image.image_url} className={styles.existingImage}>
                                    <img
                                        src={image.image_url}
                                        alt={
                                            image.alt_text ||
                                            `${product?.name || savedProduct?.name} image ${index + 1}`
                                        }
                                    />

                                    {image.is_primary && (
                                        <span className={styles.primaryBadge}>Primary</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Add new images */}
                <div className={styles.labelAndInput}>
                    <label htmlFor="product-images">Add Product Images</label>

                    <input
                        id="product-images"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleImageChange}
                        disabled={loading}
                    />

                    <small>JPEG, PNG, or WebP. Maximum 5 MB per image.</small>
                </div>

                {/* New image previews */}
                {selectedFiles.length > 0 && (
                    <div className={styles.imagePreviews}>
                        {selectedFiles.map((file) => (
                            <ProductImagePreview
                                key={`${file.name}-${file.lastModified}`}
                                file={file}
                                onRemove={() => removeSelectedImage(file)}
                                disabled={loading}
                            />
                        ))}
                    </div>
                )}

                {/* Product name */}
                <div className={styles.labelAndInput}>
                    <label htmlFor="name">Product Name *</label>
                    <input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Category */}
                <div className={styles.labelAndInput}>
                    <label htmlFor="category_id">Category *</label>
                    <select
                        id="category_id"
                        name="category_id"
                        value={formData.category_id}
                        onChange={handleChange}
                        required>
                        <option value="">Select a category</option>

                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Price */}
                <div className={styles.labelAndInput}>
                    <label htmlFor="price">Price *</label>
                    <input
                        id="price"
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={handleChange}
                        required
                    />
                </div>

                {/* Description */}
                <div className={styles.labelAndInput}>
                    <label htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                    />
                </div>

                {/* SKU */}
                <div className={styles.labelAndInput}>
                    <label htmlFor="sku">SKU</label>
                    <input id="sku" name="sku" value={formData.sku} onChange={handleChange} />
                </div>

                {/* Active status */}
                <div className={styles.labelAndInput}>
                    <label>
                        <input
                            type="checkbox"
                            name="is_active"
                            checked={formData.is_active}
                            onChange={handleChange}
                        />
                        Active product
                    </label>
                </div>

                {/* Actions */}
                <div className={styles.formActions}>
                    <button type="submit" disabled={loading}>
                        {loading ? loadingLabel : submitLabel}
                    </button>

                    {onCancel && (
                        <button type="button" onClick={onCancel} disabled={loading}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </dialog>
    );
}

export default ProductForm;
