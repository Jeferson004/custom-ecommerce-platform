import pool from '../configs/db.js';

// GET /api/products
// export const findAllProducts = async () => {
//     const result = await pool.query(
//         `SELECT
//             p.id,
//             p.category_id,
//             p.name,
//             p.description,
//             p.price,
//             p.sku,
//             p.is_active,
//             p.created_at,
//             p.updated_at,
//             c.name AS category_name
//          FROM products p
//          LEFT JOIN categories c ON p.category_id = c.id
//          ORDER BY p.id ASC`,
//     );

//     return result.rows;
// };

// GET /api/products/:id
// export const findProductById = async (id) => {
//     const result = await pool.query(
//         `SELECT
//             p.id,
//             p.category_id,
//             p.name,
//             p.description,
//             p.price,
//             p.sku,
//             p.is_active,
//             p.created_at,
//             p.updated_at,
//             c.name AS category_name
//          FROM products p
//          LEFT JOIN categories c ON p.category_id = c.id
//          WHERE p.id = $1`,
//         [id],
//     );

//     return result.rows[0] || null;
// };

export const findAllProducts = async () => {
    const result = await pool.query(`
        SELECT
            p.id,
            p.category_id,
            p.name,
            p.description,
            p.price,
            p.sku,
            p.is_active,
            p.created_at,
            p.updated_at,
            c.name AS category_name,
            COALESCE(primary_image.image_url, p.image_url) AS image_url,
            COALESCE(gallery.images, '[]'::json) AS images
        FROM products p
        LEFT JOIN categories c ON c.id = p.category_id
        LEFT JOIN LATERAL (
            SELECT image_url
            FROM product_images
            WHERE product_id = p.id AND is_primary = true
            LIMIT 1
        ) primary_image ON true
        LEFT JOIN LATERAL (
            SELECT json_agg(
                json_build_object(
                    'id', pi.id,
                    'image_url', pi.image_url,
                    'storage_path', pi.storage_path,
                    'alt_text', pi.alt_text,
                    'sort_order', pi.sort_order,
                    'is_primary', pi.is_primary
                )
                ORDER BY pi.sort_order, pi.id
            ) AS images
            FROM product_images pi
            WHERE pi.product_id = p.id
        ) gallery ON true
        ORDER BY p.created_at DESC
    `);

    return result.rows;
};

export const findProductById = async (id) => {
    const result = await pool.query(
        `
        SELECT
            p.id,
            p.category_id,
            p.name,
            p.description,
            p.price,
            p.sku,
            p.is_active,
            p.created_at,
            p.updated_at,
            c.name AS category_name,
            COALESCE(primary_image.image_url, p.image_url) AS image_url,
            COALESCE(gallery.images, '[]'::json) AS images
        FROM products p
        LEFT JOIN categories c ON c.id = p.category_id
        LEFT JOIN LATERAL (
            SELECT image_url
            FROM product_images
            WHERE product_id = p.id AND is_primary = true
            LIMIT 1
        ) primary_image ON true
        LEFT JOIN LATERAL (
            SELECT json_agg(
                json_build_object(
                    'id', pi.id,
                    'image_url', pi.image_url,
                    'storage_path', pi.storage_path,
                    'alt_text', pi.alt_text,
                    'sort_order', pi.sort_order,
                    'is_primary', pi.is_primary
                )
                ORDER BY pi.sort_order, pi.id
            ) AS images
            FROM product_images pi
            WHERE pi.product_id = p.id
        ) gallery ON true
        WHERE p.id = $1
    `,
        [id],
    );

    return result.rows[0] ?? null;
};

// Check whether a category exists.
export const findCategoryById = async (categoryId) => {
    const result = await pool.query(
        `SELECT id
         FROM categories
         WHERE id = $1`,
        [categoryId],
    );

    return result.rows[0] || null;
};

// POST /api/products
export const createProduct = async (productData) => {
    const { category_id, name, description, price, sku, is_active } = productData;

    const result = await pool.query(
        `INSERT INTO products (
            category_id,
            name,
            description,
            price,
            sku,
            is_active
         )
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [category_id, name, description, price, sku, is_active],
    );

    return result.rows[0];
};

// PUT /api/products/:id
export const updateProduct = async (id, productData) => {
    const { category_id, name, description, price, sku, is_active } = productData;

    const result = await pool.query(
        `UPDATE products
         SET
            category_id = $1,
            name = $2,
            description = $3,
            price = $4,
            sku = $5,
            is_active = $6,
            updated_at = NOW()
         WHERE id = $7
         RETURNING *`,
        [category_id, name, description, price, sku, is_active, id],
    );

    return result.rows[0] || null;
};

// DELETE /api/products/:id
export const deleteProduct = async (id) => {
    const result = await pool.query(
        `DELETE FROM products
         WHERE id = $1
         RETURNING *`,
        [id],
    );

    return result.rows[0] || null;
};

export const findProductImages = async (productId) => {
    const result = await pool.query(
        `SELECT id, product_id, image_url, storage_path,
                alt_text, sort_order, is_primary, created_at
         FROM product_images
         WHERE product_id = $1
         ORDER BY sort_order, id`,
        [productId],
    );

    return result.rows;
};

export const addProductImage = async (productId, imageData) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const productResult = await client.query('SELECT id FROM products WHERE id = $1 FOR UPDATE', [
            productId,
        ]);

        if (productResult.rowCount === 0) {
            throw new Error('Product not found.');
        }

        const countResult = await client.query(
            'SELECT COUNT(*)::int AS count FROM product_images WHERE product_id = $1',
            [productId],
        );

        const imageCount = countResult.rows[0].count;
        const isPrimary = imageData.is_primary || imageCount === 0;

        if (isPrimary) {
            await client.query('UPDATE product_images SET is_primary = false WHERE product_id = $1', [
                productId,
            ]);
        }

        const result = await client.query(
            `INSERT INTO product_images (
                product_id,
                image_url,
                storage_path,
                alt_text,
                sort_order,
                is_primary
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                productId,
                imageData.image_url,
                imageData.storage_path,
                imageData.alt_text ?? null,
                imageData.sort_order ?? imageCount,
                isPrimary,
            ],
        );

        if (isPrimary) {
            await client.query('UPDATE products SET image_url = $1, updated_at = now() WHERE id = $2', [
                imageData.image_url,
                productId,
            ]);
        }

        await client.query('COMMIT');

        return result.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export const setPrimaryProductImage = async (productId, imageId) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        await client.query('SELECT id FROM products WHERE id = $1 FOR UPDATE', [productId]);

        const imageResult = await client.query(
            `SELECT id, image_url
             FROM product_images
             WHERE id = $1 AND product_id = $2`,
            [imageId, productId],
        );

        if (imageResult.rowCount === 0) {
            throw new Error('Product image not found.');
        }

        await client.query('UPDATE product_images SET is_primary = false WHERE product_id = $1', [
            productId,
        ]);

        await client.query('UPDATE product_images SET is_primary = true WHERE id = $1', [imageId]);

        await client.query('UPDATE products SET image_url = $1, updated_at = now() WHERE id = $2', [
            imageResult.rows[0].image_url,
            productId,
        ]);

        await client.query('COMMIT');

        return imageResult.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export const deleteProductImage = async (productId, imageId) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        await client.query('SELECT id FROM products WHERE id = $1 FOR UPDATE', [productId]);

        const imageResult = await client.query(
            `SELECT *
             FROM product_images
             WHERE id = $1 AND product_id = $2
             FOR UPDATE`,
            [imageId, productId],
        );

        if (imageResult.rowCount === 0) {
            throw new Error('Product image not found.');
        }

        const deletedImage = imageResult.rows[0];

        await client.query('DELETE FROM product_images WHERE id = $1', [imageId]);

        if (deletedImage.is_primary) {
            const nextImageResult = await client.query(
                `SELECT id, image_url
                 FROM product_images
                 WHERE product_id = $1
                 ORDER BY sort_order, id
                 LIMIT 1`,
                [productId],
            );

            if (nextImageResult.rowCount > 0) {
                const nextImage = nextImageResult.rows[0];

                await client.query('UPDATE product_images SET is_primary = true WHERE id = $1', [
                    nextImage.id,
                ]);

                await client.query(
                    'UPDATE products SET image_url = $1, updated_at = now() WHERE id = $2',
                    [nextImage.image_url, productId],
                );
            } else {
                await client.query(
                    'UPDATE products SET image_url = NULL, updated_at = now() WHERE id = $1',
                    [productId],
                );
            }
        }

        await client.query('COMMIT');

        return deletedImage;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};
