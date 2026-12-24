import styles from './contactus.module.scss';

function ContactUs() {
    return (
        <>
            {/* ========== Contact us section ========== */}
            <section className={`${styles.sections} ${styles.contactus}`}>
                <div className={styles.headerAndDescription}>
                    <h2>Get in touch</h2>
                    <p>Ask us about product specs, sizing, or delivery.</p>
                </div>

                <div className={styles.contactDetails}>
                    <a href="mailto:hello@stillroom.example">hello@stillroom.example</a>
                    <p>+1 (202) 555-0148</p>
                </div>
            </section>
        </>
    );
}

export default ContactUs;