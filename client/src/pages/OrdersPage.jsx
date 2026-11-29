import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import api, { errorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import '../styles/home.css';
import '../styles/orders.css';

export default function OrdersPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  // Admin sees everybody's orders, a regular user sees only his own
  const endpoint = user.isAdmin ? '/orders/all' : '/orders/mine';

  useEffect(() => {
    api
      .get(endpoint)
      .then((res) => {
        setOrders(res.data);
        setStatus('ready');
      })
      .catch((err) => {
        setError(errorMessage(err));
        setStatus('error');
      });
  }, [endpoint]);

  const deleteOrder = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      await api.delete(`/orders/${id}`);
      setOrders((prev) => prev.filter((o) => o._id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="home-page orders-page">
      <Header />

      <section>
        {location.state?.justOrdered && <p className="success-text">thank you for the order! 🎉</p>}
        <h1>{user.isAdmin ? 'all orders' : 'my orders'}</h1>

        {status === 'loading' && <p>Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {status === 'ready' && orders.length === 0 && <p>No orders yet.</p>}

        <ul className="order-list">
          {orders.map((order) => (
            <li key={order._id} className="order">
              <div className="order-head">
                <div>
                  <strong>Order ID:</strong> {order._id}
                  <br />
                  <strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}
                  {user.isAdmin && order.user && (
                    <>
                      <br />
                      <strong>Customer:</strong> {order.user.username} ({order.user.email})
                    </>
                  )}
                  <br />
                  <strong>Total:</strong> ${order.total.toFixed(2)}
                </div>
                {user.isAdmin && <button onClick={() => deleteOrder(order._id)}>Delete</button>}
              </div>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <span>{item.title}</span>
                    <span>
                      {item.quantity} × ${item.price}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
