import { useCallback, useEffect, useRef } from 'react';

function ProductImagePreview({ file, onRemove, disabled }) {
    const imageRef = useRef(null);
    const previewUrlRef = useRef(null);

    const setImageRef = useCallback(
        (element) => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
                previewUrlRef.current = null;
            }

            imageRef.current = element;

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
        <div>
            <img ref={setImageRef} alt={file.name} width="100" />

            <button type="button" onClick={onRemove} disabled={disabled}>
                Remove
            </button>
        </div>
    );
}

export default ProductImagePreview;
