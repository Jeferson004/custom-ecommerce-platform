import styles from './serviceCard.module.scss';

function ServiceCard({ icon, iconAlt, title, description }) {
    return (
        <article className={styles.serviceCard}>
            <div className={styles.icon}>
                <img src={icon} alt={iconAlt} />
            </div>

            <div className={styles.headerAndDescription}>
                <p>{title}</p>
                <p>{description}</p>
            </div>
        </article>
    );
}

export default ServiceCard;
