import styles from './accordion.module.scss';

export default function AccordionItem({ id, question, answer, isOpen, onToggle }) {
    const buttonId = `${id}-button`;
    const panelId = `${id}-panel`;

    return (
        <div className={`${styles.item} ${isOpen ? styles.isOpen : ''}`}>
            <h3 className={styles.heading}>
                <button
                    type="button"
                    id={buttonId}
                    className={styles.trigger}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={onToggle}>
                    <span>{question}</span>
                    <span className={styles.icon} aria-hidden="true" />
                </button>
            </h3>

            <div id={panelId} role="region" aria-labelledby={buttonId} className={styles.panel}>
                <div className={styles.panelInner}>
                    <p>{answer}</p>
                </div>
            </div>
        </div>
    );
}
