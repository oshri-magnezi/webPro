import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from './Modal';
import api, { errorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CartModal({ onClose }) {
  const { user } = useAuth();
  const { items, totals, addToCart, decrease, removeFromCart, clearCart } = useCart();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const confirmOrder = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/', message: 'Please sign in to complete your order' } });
      return;
    }
    setSending(true);
    setError('');
    try {
      await api.post('/orders', { items });
      clearCart();
      onClose();
      navigate('/orders', { state: { justOrdered: true } });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2>your cart</h2>
      {items.length === 0 ? (
        <p>The cart is empty.</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={item.id}>
                <span className="cart-item-title">{item.title}</span>
                <span className="cart-qty">
                  <button onClick={() => decrease(item.id)}>−</button>
                  {item.quantity}
                  <button onClick={() => addToCart(item)}>+</button>
                </span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
                <button onClick={() => removeFromCart(item.id)}>Delete</button>
              </li>
            ))}
          </ul>
          <p className="cart-summary">
            Total Products: {totals.count}, Total Price: ${totals.price.toFixed(2)}
          </p>
          {error && <p className="error-text">{error}</p>}
          <button onClick={confirmOrder} disabled={sending}>
            {sending ? 'Sending...' : user ? 'Confirm' : 'Sign in to confirm'}
          </button>
        </>
      )}
    </Modal>
  );
}
