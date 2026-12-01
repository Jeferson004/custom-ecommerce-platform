import { useEffect, useState } from 'react';
import { getInventory } from '../api/inventory';

function useInventory() {
    const [inventory, setInventory] = useState([]);
    const [loadingInventory, setLoadingInventory] = useState(true);
    const [inventoryError, setInventoryError] = useState('');

    useEffect(() => {
        let ignore = false;

        const loadInventory = async () => {
            try {
                const data = await getInventory();

                if (!Array.isArray(data)) {
                    throw new Error('The inventory API did not return an array.');
                }

                if (!ignore) {
                    setInventory(data);
                }
            } catch (error) {
                if (!ignore) {
                    setInventoryError(error.message);
                }
            } finally {
                if (!ignore) {
                    setLoadingInventory(false);
                }
            }
        };

        loadInventory();

        return () => {
            ignore = true;
        };
    }, []);

    // Returns the quantity, or null if inventory is loading or failed
    const getStockQuantity = (productId) => {
        if (loadingInventory || inventoryError) {
            return null;
        }

        const inventoryItem = inventory.find((item) => String(item.product_id) === String(productId));

        return Number(inventoryItem?.quantity ?? 0);
    };

    return { getStockQuantity, loadingInventory, inventoryError };
}

export default useInventory;