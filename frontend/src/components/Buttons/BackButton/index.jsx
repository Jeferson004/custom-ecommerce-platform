import { useNavigate } from 'react-router-dom';
import styles from './backButton.module.scss';

import ArrowLeft from '../../../assets/arrow-narrow-left.svg'

function BackButton() {
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <button className={styles.backButton} type="button" onClick={handleBack}>
            <img src={ArrowLeft} alt="" /> Back
        </button>
    );
}

export default BackButton;
