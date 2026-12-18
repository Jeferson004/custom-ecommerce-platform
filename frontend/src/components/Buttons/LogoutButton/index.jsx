import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { LinkButton } from '../../Buttons';

function LogoutButton({ className }) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await logout();
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Logout failed:', error.message);
        }
    }

    return (
        <LinkButton type="button" className={className} onClick={handleLogout}>
            Logout
        </LinkButton>
    );
}

export default LogoutButton;
