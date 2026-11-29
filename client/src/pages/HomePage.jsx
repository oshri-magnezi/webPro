import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';
import Modal from '../components/Modal';
import CartModal from '../components/CartModal';
import { useCart } from '../context/CartContext';
import '../styles/home.css';

const sorters = {
  name: (a, b) => a.title.localeCompare(b.title),
  category: (a, b) => a.category.localeCompare(b.category),
  price: (a, b) => a.price - b.price,
};

export default function HomePage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [sortBy, setSortBy] = useState('name');
  const [selected, setSelected] = useState(null); // product shown in the details modal
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    fetch('https://fakestoreapi.com/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setStatus('ready');
      })
      .catch((err) => {
        console.error('Data error:', err);
        setStatus('error');
      });
  }, []);

  // [...products] so we don't mutate state while sorting
  const sorted = useMemo(() => [...products].sort(sorters[sortBy]), [products, sortBy]);

  const handleAdd = (product) => {
    addToCart(product);
    setToast(`"${product.title}" added to the cart`);
    setTimeout(() => setToast(''), 1800);
  };

  return (
    <div className="home-page">
      <Header onCartClick={() => setCartOpen(true)} />

      <div id="sort-options">
        <label>
          sort by:{' '}
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">name</option>
            <option value="category">category</option>
            <option value="price">price</option>
          </select>
        </label>
      </div>

      <section>
        <h2>sale!</h2>
        {status === 'loading' && <p>Loading products...</p>}
        {status === 'error' && <p className="error-text">Could not load products, try again later.</p>}
        <div className="card-container">
          {sorted.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={handleAdd} onDetails={setSelected} />
          ))}
        </div>
      </section>

      {selected && (
        <Modal onClose={() => setSelected(null)}>
          <div className="product-details-container">
            <img src={selected.image} alt={selected.title} />
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <p>Price: ${selected.price}</p>
            <button className="buy-button" onClick={() => handleAdd(selected)}>
              Add to Cart
            </button>
          </div>
        </Modal>
      )}

      {cartOpen && <CartModal onClose={() => setCartOpen(false)} />}

      {toast && <div className="toast">{toast}</div>}

      <footer id="contacts">
        <p>your advertisment could be here! contact us for more... </p>
      </footer>
    </div>
  );
}
