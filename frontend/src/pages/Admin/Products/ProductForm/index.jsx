import { useState } from 'react';
import { useModalDialog } from '../../../../hooks/useModalDialog';
import {
    uploadProductImage,
    deleteProductImage,
    setPrimaryProductImage,
} from '../../../../api/productImages';

import styles from './productForm.module.scss';
import ProductImagePreview from '../ProductImagePreview';

const VALID_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function isValidImage(file) {
    return VALID_IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_SIZE;
}

function getUploadedImage(response) {
    return response?.image ?? response?.data?.image ?? response?.data ?? response;
}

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
    const [imagesToDelete, setImagesToDelete] = useState([]);
    const [replacementFiles, setReplacementFiles] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [updatingPrimaryId, setUpdatingPrimaryId] = useState(null);

    const { dialogRef, handleCancel } = useModalDialog({
        onCancel,
        isBusy: loading,
    });

    const isEditing = Boolean(product);

    const submitLabel = isEditing ? 'Update Product' : 'Create Product';
    const loadingLabel = isEditing ? 'Saving...' : 'Creating...';

    const productImages = savedProduct?.images ?? product?.images;

    const existingImages = Array.isArray(productImages)
        ? productImages
        : product?.image_url
          ? [
                {
                    image_url: product.image_url,
                    alt_text: product.name,
                    is_primary: true,
                },
            ]
          : [];

    const visibleImages = existingImages.filter((image) => !imagesToDelete.includes(image.id));

    const isImageActionBusy = loading || updatingPrimaryId !== null;

    // Update form fields.
    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    // Add new images.
    const handleImageChange = (event) => {
        const files = Array.from(event.target.files || []);

        const validFiles = files.filter(isValidImage);

        if (validFiles.length !== files.length) {
            setError('Only JPEG, PNG, and WebP images up to 5 MB are allowed.');
        } else {
            setError('');
        }

        setSelectedFiles((previous) => [...previous, ...validFiles]);

        event.target.value = '';
    };

    // Remove newly selected image.
    // ProductImagePreview renders the Remove button.
    const removeSelectedImage = (fileToRemove) => {
        setSelectedFiles((previous) => previous.filter((file) => file !== fileToRemove));
    };

    // Mark an existing image for deletion.
    // Actual deletion happens only after form submission.
    const handleDeleteImage = (image) => {
        if (!image.id) return;

        setImagesToDelete((previous) =>
            previous.includes(image.id) ? previous : [...previous, image.id],
        );

        // Remove any pending replacement for this image.
        setReplacementFiles((previous) => previous.filter((item) => item.image.id !== image.id));
    };

    // Queue an image replacement.
    const handleReplaceImage = (event, image) => {
        const file = event.target.files?.[0];

        event.target.value = '';

        if (!file) return;

        if (!isValidImage(file)) {
            setError('Only JPEG, PNG, and WebP images up to 5 MB are allowed.');
            return;
        }

        setError('');

        setReplacementFiles((previous) => [
            ...previous.filter((item) => item.image.id !== image.id),
            { image, file },
        ]);
    };

    // Cancel a pending replacement.
    const removeReplacement = (imageId) => {
        setReplacementFiles((previous) => previous.filter((item) => item.image.id !== imageId));
    };

    // Set primary image immediately.
    const handleSetPrimary = async (image) => {
        if (!savedProduct?.id || !image.id) return;

        try {
            setUpdatingPrimaryId(image.id);
            setError('');

            await setPrimaryProductImage(savedProduct.id, image.id);

            setSavedProduct((previous) => ({
                ...previous,
                images: (previous.images || []).map((item) => ({
                    ...item,
                    is_primary: item.id === image.id,
                })),
            }));
        } catch (error) {
            setError(error.message || 'Failed to update primary image.');
        } finally {
            setUpdatingPrimaryId(null);
        }
    };

    // Save product and process image operations.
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

            // 1. Save product first.
            let currentProduct = savedProduct;

            const updatedProduct = await onSubmit(productData);

            if (updatedProduct) {
                currentProduct = {
                    ...currentProduct,
                    ...updatedProduct,
                    images: updatedProduct.images ?? currentProduct?.images ?? [],
                };

                setSavedProduct(currentProduct);
            }

            if (!currentProduct?.id) {
                throw new Error('Product was saved, but its ID was not returned.');
            }

            const productId = currentProduct.id;
            const originalImages = currentProduct.images || [];

            const deletedIds = new Set(imagesToDelete);

            const replacementImageIds = replacementFiles.map((item) => item.image.id);

            // Track uploaded images for primary-image selection.
            const uploadedReplacements = [];
            const uploadedNewImages = [];

            // 2. Upload replacement images first.
            for (const { image, file } of replacementFiles) {
                const response = await uploadProductImage(productId, file, {
                    altText: image.alt_text || `${currentProduct.name} image`,
                    sortOrder: image.sort_order ?? 0,
                    isPrimary: false,
                });

                const newImage = getUploadedImage(response);

                if (!newImage?.id) {
                    throw new Error('Replacement uploaded, but its ID was not returned.');
                }

                uploadedReplacements.push({
                    image: newImage,
                    replaces: image,
                });

                // Delete original only after successful replacement upload.
                await deleteProductImage(productId, image.id);
            }

            // 3. Delete images explicitly marked for removal.
            for (const imageId of imagesToDelete) {
                await deleteProductImage(productId, imageId);
            }

            // 4. Determine remaining existing images.
            const remainingImages = originalImages.filter(
                (image) => !deletedIds.has(image.id) && !replacementImageIds.includes(image.id),
            );

            // 5. Upload newly selected images.
            for (let index = 0; index < selectedFiles.length; index++) {
                const file = selectedFiles[index];

                const imageOrder = remainingImages.length + uploadedReplacements.length + index;

                const response = await uploadProductImage(productId, file, {
                    altText: `${currentProduct.name} image ${imageOrder + 1}`,
                    sortOrder: imageOrder,
                    isPrimary: false,
                });

                const newImage = getUploadedImage(response);

                if (!newImage?.id) {
                    throw new Error('Image uploaded, but its ID was not returned.');
                }

                uploadedNewImages.push(newImage);
            }

            // 6. Determine which image should remain primary.
            const originalPrimary = originalImages.find((image) => image.is_primary);

            const primaryWasReplaced = uploadedReplacements.find(
                (item) => item.replaces.id === originalPrimary?.id,
            );

            const primaryWasDeleted = originalPrimary && deletedIds.has(originalPrimary.id);

            const primaryStillExists =
                originalPrimary &&
                !primaryWasDeleted &&
                !replacementImageIds.includes(originalPrimary.id);

            let nextPrimaryId = null;

            if (primaryWasReplaced) {
                nextPrimaryId = primaryWasReplaced.image.id;
            } else if (primaryStillExists) {
                nextPrimaryId = originalPrimary.id;
            } else {
                nextPrimaryId =
                    remainingImages[0]?.id ??
                    uploadedReplacements[0]?.image.id ??
                    uploadedNewImages[0]?.id ??
                    null;
            }

            // 7. Apply primary image if one is available.
            if (nextPrimaryId) {
                const primaryAlreadySet = primaryWasReplaced || primaryStillExists;

                if (!primaryAlreadySet) {
                    await setPrimaryProductImage(productId, nextPrimaryId);
                }
            }

            // 8. Clear pending image operations.
            setImagesToDelete([]);
            setReplacementFiles([]);
            setSelectedFiles([]);

            // Close dialog after successful submission.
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
            <form onSubmit={handleSubmit} className={styles.form}>
                <h2 id="product-form-title">{isEditing ? 'Edit Product' : 'Add Product'}</h2>

                {error && <p role="alert">{error}</p>}

                <div className={styles.row}>
                    <div className={styles.cols}>
                        {/* Add new images */}
                        <div className={styles.labelAndInput}>
                            <label htmlFor="product-images">Add Product Images</label>

                            <small>JPEG, PNG, or WebP. Maximum 5 MB per image.</small>

                            <input
                                id="product-images"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                onChange={handleImageChange}
                                disabled={isImageActionBusy}
                            />
                        </div>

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
                    </div>

                    <div className={styles.cols}>
                        {/* New image previews */}
                        {selectedFiles.length > 0 && (
                            <div className={styles.newImagesSection}>
                                <p>New Images</p>

                                <div className={styles.imagePreviews}>
                                    {selectedFiles.map((file) => (
                                        <div
                                            key={`${file.name}-${file.lastModified}-${file.size}`}
                                            className={styles.existingImageWrapper}>
                                            <ProductImagePreview
                                                file={file}
                                                onRemove={() => removeSelectedImage(file)}
                                                disabled={isImageActionBusy}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Existing uploaded images */}
                        {existingImages.length > 0 && (
                            <div className={styles.existingImagesSection}>
                                <p>Uploaded Images</p>

                                <div className={styles.imagePreviews}>
                                    {visibleImages.map((image, index) => {
                                        const replacement = replacementFiles.find(
                                            (item) => item.image.id === image.id,
                                        );

                                        return (
                                            <div
                                                key={image.id ?? image.image_url}
                                                className={styles.existingImageWrapper}>
                                                <div className={styles.existingImage}>
                                                    {replacement ? (
                                                        <ProductImagePreview
                                                            file={replacement.file}
                                                            onRemove={() => removeReplacement(image.id)}
                                                            disabled={isImageActionBusy}
                                                        />
                                                    ) : (
                                                        <img
                                                            src={image.image_url}
                                                            alt={
                                                                image.alt_text ||
                                                                `${savedProduct?.name || product?.name} image ${index + 1}`
                                                            }
                                                        />
                                                    )}

                                                    {image.is_primary && (
                                                        <span className={styles.primaryBadge}>
                                                            Primary
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Actions for existing uploaded images */}
                                                {image.id && (
                                                    <div className={styles.imageActions}>
                                                        {!replacement && (
                                                            <>
                                                                {!image.is_primary && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleSetPrimary(image)
                                                                        }
                                                                        disabled={isImageActionBusy}>
                                                                        {updatingPrimaryId === image.id
                                                                            ? 'Updating...'
                                                                            : 'Primary'}
                                                                    </button>
                                                                )}

                                                                <label className={styles.replaceButton}>
                                                                    Replace
                                                                    <input
                                                                        type="file"
                                                                        accept="image/jpeg,image/png,image/webp"
                                                                        onChange={(event) =>
                                                                            handleReplaceImage(
                                                                                event,
                                                                                image,
                                                                            )
                                                                        }
                                                                        disabled={isImageActionBusy}
                                                                    />
                                                                </label>
                                                            </>
                                                        )}

                                                        <button
                                                            className={styles.imageButton}
                                                            type="button"
                                                            onClick={() => handleDeleteImage(image)}
                                                            disabled={isImageActionBusy}>
                                                            Remove
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Form actions */}
                <div className={styles.formActions}>
                    <button type="submit" disabled={isImageActionBusy}>
                        {loading ? loadingLabel : submitLabel}
                    </button>

                    {onCancel && (
                        <button type="button" onClick={handleCancel} disabled={isImageActionBusy}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </dialog>
    );
}

export default ProductForm;
