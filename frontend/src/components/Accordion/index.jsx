import { useId, useState } from 'react';
import AccordionItem from './accordionItem';
import styles from './accordion.module.scss';

export default function Accordion({ items, defaultOpenId = null }) {
    const [openId, setOpenId] = useState(defaultOpenId);
    const baseId = useId();

    const handleToggle = (id) => {
        setOpenId((current) => (current === id ? null : id));
    };

    return (
        <div className={styles.accordion}>
            {items.map((item) => (
                <AccordionItem
                    key={item.id}
                    id={`${baseId}-${item.id}`}
                    question={item.question}
                    answer={item.answer}
                    isOpen={openId === item.id}
                    onToggle={() => handleToggle(item.id)}
                />
            ))}
        </div>
    );
}
