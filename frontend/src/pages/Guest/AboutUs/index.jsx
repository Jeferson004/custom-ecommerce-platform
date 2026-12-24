import styles from './aboutUs.module.scss';

function AboutUs() {
    return (
        <>
            {/* ========== About us section ========== */}
            <section className={`${styles.sections} ${styles.aboutus}`}>
                <div className={styles.headerAndDescription}>
                    <h2>About Us</h2>
                    <p>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Amet nemo, pariatur
                        incidunt quidem sint eos beatae. Accusamus vitae, error exercitationem veritatis
                        mollitia modi dicta labore nobis natus dolorum ratione assumenda!
                    </p>
                </div>
            </section>
        </>
    );
}

export default AboutUs;
