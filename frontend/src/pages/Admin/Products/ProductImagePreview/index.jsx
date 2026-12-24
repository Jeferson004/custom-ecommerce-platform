import { useCallback, useEffect, useRef } from 'react';
import styles from './productImagePreview.module.scss';

function ProductImagePreview({ file, onRemove, disabled = false }) {
    const previewUrlRef = useRef(null);

    const setImageRef = useCallback(
        (element) => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
                previewUrlRef.current = null;
            }

            if (element && file) {
                const url = URL.createObjectURL(file);

                previewUrlRef.current = url;
                element.src = url;
            }
        },
        [file],
    );

    useEffect(() => {
        return () => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
            }
        };
    }, []);

    return (
        <div className={styles.wrapper}>
            <div className={styles.image}>
                <img ref={setImageRef} alt={file?.name || 'Product image preview'} />
            </div>

            {onRemove && (
                <div className={styles.actions}>
                    <button type="button" onClick={onRemove} disabled={disabled}>
                        Remove
                    </button>
                </div>
            )}
        </div>
    );
}

export default ProductImagePreview;
