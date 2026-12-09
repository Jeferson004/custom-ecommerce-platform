import { Link } from 'react-router-dom';

import styles from './home.module.scss';
import Button from '../../../components/Buttons';
import ProductCard from '../../../components/Cards/ProductCard';
import useProducts from '../../../hooks/useProducts';
import ServiceCard from '../../../components/Cards/ServiceCard';
import Accordion from '../../../components/Accordion';

const faqs = [
    {
        id: 'dimensions',
        question: 'Where can I find product dimensions?',
        answer: 'Open the product page for measurements, materials, and care notes. For textiles, check the dimensions before choosing a size.',
    },
    {
        id: 'track-order',
        question: 'How do I track an order?',
        answer: 'Use the tracking link in your shipping confirmation email. It updates as the carrier scans your parcel.',
    },
    {
        id: 'care',
        question: 'Where do I find care instructions?',
        answer: 'Care instructions are listed on each product page under the care notes, and on the label sewn into the item.',
    },
    {
        id: 'address',
        question: 'Can I change my delivery address?',
        answer: 'You can change the address until the order ships. After that, contact the carrier with your tracking number.',
    },
    {
        id: 'contact',
        question: 'How can I contact Stillroom?',
        answer: 'Send a message through the contact page. We reply within two business days.',
    },
];

function Home() {
    const { products = [], productsError, isLoading, refetch } = useProducts();

    return (
        <>
            {/* Hero Section */}
            <section className={`${styles.sections} ${styles.hero}`}>
                <div className={styles.headerAndDescription}>
                    <h1>Good finds for everyday life</h1>

                    <p>
                        Shop electronics, furniture, and everyday essentials for home, work, and
                        wherever life takes you.
                    </p>
                </div>

                <div className={styles.heroButton}>
                    <Button variant="primary" as={Link} to="/products">
                        Shop the collection
                    </Button>
                </div>
            </section>

            {/* Services Section */}
            <section className={`${styles.sections} ${styles.services}`}>
                <div className={styles.headerAndDescription}>
                    <h2>Shop by category</h2>

                    <p>
                        Find electronics, furniture, home and kitchen goods, and essentials for life on
                        the go.
                    </p>
                </div>

                <div className={styles.cardsContainer}>
                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Electronics"
                        title="Electronics"
                        description="Audio, chargers, and more."
                    />

                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Furniture"
                        title="Furniture"
                        description="Seating, tables, and desks."
                    />

                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Home and Kitchen"
                        title="Home & Kitchen"
                        description="Cookware and lighting."
                    />

                    <ServiceCard
                        icon="/assets/icons/service1.svg"
                        iconAlt="Everyday Essentials"
                        title="Everyday Essentials"
                        description="Bottles and travel bags."
                    />
                </div>
            </section>

            {/* Products Section */}
            <section className={`${styles.sections} ${styles.products}`}>
                <div className={styles.headerAndDescription}>
                    <h2>Shop the favorites</h2>

                    <p>A few favorites across tech, furniture, kitchen, and life on the go.</p>
                </div>

                {isLoading ? (
                    <p role="status">Loading products...</p>
                ) : productsError ? (
                    <div>
                        <p role="alert" className={styles.error}>
                            Unable to load products: {productsError}
                        </p>

                        <button type="button" className={styles.retryButton} onClick={refetch}>
                            Try again
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <p>No products are available right now.</p>
                ) : (
                    <div className={styles.cardsContainer}>
                        {products.slice(0, 4).map((product) => (
                            <ProductCard key={product.id} product={product} showStock={false} />
                        ))}
                    </div>
                )}

                <div className={styles.heroButton}>
                    <Button variant="primary" as={Link} to="/products">
                        View all products
                    </Button>
                </div>
            </section>

            {/* Frequently Asked Questions Section */}
            <section className={`${styles.sections} ${styles.faq}`}>
                <div className={styles.headerAndDescription}>
                    <h2>Frequently asked questions</h2>

                    <p>Find quick answers about product specs, delivery, and changes to your order.</p>
                </div>

                <Accordion items={faqs} defaultOpenId="dimensions" />
            </section>

            {/* CTA Section */}
            <section className={`${styles.sections} ${styles.cta}`}>
                <div className={styles.headerAndDescription}>
                    <h2>Find your next favorite</h2>

                    <p>
                        Upgrade your setup, make a room more comfortable, or pick up something useful
                        for the road.
                    </p>
                </div>

                <div className={styles.heroButton}>
                    <Button variant="primary" as={Link} to="/products">
                        Explore the shop
                    </Button>
                </div>
            </section>
        </>
    );
}

export default Home;
