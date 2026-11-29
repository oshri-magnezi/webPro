import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header({ onCartClick }) {
  const { user, logout } = useAuth();
  const { totals } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="site-header">
        <h1>you are welcome{user ? `, ${user.username}` : ''} !!!</h1>
        <div className="header-actions">
          {onCartClick && (
            <button className="cart-button" onClick={onCartClick}>
              🛒 cart <span className="cart-badge">{totals.count}</span>
            </button>
          )}
          {user ? (
            <div className="user-chip">
              {user.avatar && <img src={user.avatar} alt="" referrerPolicy="no-referrer" />}
              <button onClick={handleLogout}>log out</button>
            </div>
          ) : (
            <button onClick={() => navigate('/login')}>sign in</button>
          )}
        </div>
      </header>

      <nav className="site-nav">
        <Link to="/">catalog</Link>
        {user && <Link to="/orders">{user.isAdmin ? 'all orders (admin)' : 'my orders'}</Link>}
        <a href="#contacts">contacts</a>
      </nav>
    </>
  );
}
