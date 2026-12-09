import styles from './cta.module.scss';

function CtaButton({ text = 'Cta Button' }) {
    return (
        <button className={styles.ctaButton}>
            {text}
        </button>
    );
}

export default CtaButton;
