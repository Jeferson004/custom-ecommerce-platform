import { supabase } from '../configs/supabase';
import { apiRequest } from './client';

const BUCKET = 'product-images';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
};

export const uploadProductImage = async (
    productId,
    file,
    { altText = '', sortOrder = 0, isPrimary = false } = {},
) => {
    if (!file || !ALLOWED_TYPES[file.type]) {
        throw new Error('Only JPEG, PNG, and WebP images are supported.');
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error('Image size must not exceed 5 MB.');
    }

    const extension = ALLOWED_TYPES[file.type];
    const storagePath = `products/${productId}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, file, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
    });

    if (uploadError) {
        throw uploadError;
    }

    const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);

    try {
        const response = await apiRequest(`/api/products/${productId}/images`, {
            method: 'POST',
            body: JSON.stringify({
                image_url: publicUrlData.publicUrl,
                storage_path: storagePath,
                alt_text: altText,
                sort_order: sortOrder,
                is_primary: isPrimary,
            }),
        });

        return response.image;
    } catch (error) {
        // Remove the uploaded file if registering its metadata fails.
        await supabase.storage.from(BUCKET).remove([storagePath]);

        throw error;
    }
};

export const setPrimaryProductImage = async (productId, imageId) => {
    return apiRequest(`/api/products/${productId}/images/${imageId}/primary`, {
        method: 'PATCH',
    });
};

export const deleteProductImage = async (productId, imageId) => {
    // First remove the database record.
    const response = await apiRequest(`/api/products/${productId}/images/${imageId}`, {
        method: 'DELETE',
    });

    // Then remove the actual Storage object.
    const { error } = await supabase.storage.from(BUCKET).remove([response.image.storage_path]);

    if (error) {
        console.error('Storage image cleanup failed:', error);
    }

    return response;
};
