import styles from './home.module.scss';
import CtaButton from '../../../components/Buttons/Cta';
import ProductCard from '../../../components/Cards/ProductCard';
import useInventory from '../../../hooks/useInventory';
import useProducts from '../../../hooks/useProducts';
import ServiceCard from '../../../components/Cards/ServiceCard';

function Home() {
    const { getStockQuantity } = useInventory();
    const { products, productsError } = useProducts();

    if (productsError) {
        return (
            <div className={styles.productContainer}>
                <h1 className={styles.title}>Products</h1>
                <p role="alert" className={styles.error}>
                    Unable to load products: {productsError}
                </p>

                <button
                    type="button"
                    className={styles.retryButton}
                    onClick={() => window.location.reload()}>
                    Try again
                </button>
            </div>
        );
    }

    return (
        <>
            {/* Hero Section */}
            <section className={`${styles.sections} ${styles.hero}`}>
                <div className={styles.headerAndDescription}>
                    <h1>Lorem Ipsum Dolor Sit Amet</h1>
                    <p>
                        Lorem ipsum dolor sit amet consectetur. Nunc fringilla purus mattis cum
                        fringilla malesuada ac fringilla. Aliquet nullam risus volutpat in ac justo odio
                        placerat.
                    </p>
                </div>
                <div className={styles.heroButton}>
                    <CtaButton />
                </div>
            </section>

            {/* Services Section */}
            <section className={`${styles.sections} ${styles.services}`}>
                <div className={styles.headerAndDescription}>
                    <h2>Lorem Ipsum Dolor Sit Amet</h2>
                    <p>
                        Lorem ipsum dolor sit amet consectetur. Nunc fringilla purus mattis cum
                        fringilla malesuada ac fringilla. Aliquet nullam risus volutpat in ac justo odio
                        placerat.
                    </p>
                </div>

                <div className={styles.cardsContainer}>
                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Service 1 Icon"
                        title={'CARD 1'}
                        description={'Lorem ipsum dolor sit amet consectetur.'}
                    />
                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Service 1 Icon"
                        title={'CARD 2'}
                        description={'Lorem ipsum dolor sit amet consectetur.'}
                    />
                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Service 1 Icon"
                        title={'CARD 3'}
                        description={'Lorem ipsum dolor sit amet consectetur.'}
                    />
                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Service 1 Icon"
                        title={'CARD 4'}
                        description={'Lorem ipsum dolor sit amet consectetur.'}
                    />
                </div>
            </section>

            {/* Products Section */}
            <section className={`${styles.sections} ${styles.products}`}>
                <div className={styles.headerAndDescription}>
                    <h2>Lorem Ipsum Dolor Sit Amet</h2>
                    <p>
                        Lorem ipsum dolor sit amet consectetur. Nunc fringilla purus mattis cum
                        fringilla malesuada ac fringilla. Aliquet nullam risus volutpat in ac justo odio
                        placerat.
                    </p>
                </div>

                <div className={styles.cardsContainer}>
                    {products.slice(0, 4).map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            stockQuantity={getStockQuantity(product.id)}
                        />
                    ))}
                </div>
            </section>

            {/* Frequently Asked Questions Section */}
            <section className={`${styles.sections} ${styles.faq}`}></section>

            {/* CTA Section */}
            <section className={`${styles.sections} ${styles.cta}`}></section>
        </>
    );
}

export default Home;
