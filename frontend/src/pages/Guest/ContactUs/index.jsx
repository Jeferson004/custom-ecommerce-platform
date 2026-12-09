import styles from './contactus.module.scss';

function ContactUs() {
    return (
        <>
            {/* Contact Us Section */}
            <section className={`${styles.sections} ${styles.contactus}`}>
                <div className={styles.headerAndDescription}>
                    <h1>Get in touch</h1>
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