export default function ProductCard({ product, onAdd, onDetails }) {
  return (
    <div className="card">
      <img src={product.image} alt={product.title} />
      <div className="product-info">
        <p className="product-title">{product.title}</p>
        <p className="product-price">Price: ${product.price}</p>
      </div>
      <div className="card-buttons">
        <button className="buy-button" onClick={() => onAdd(product)}>
          Add to Cart
        </button>
        <button className="buy-button" onClick={() => onDetails(product)}>
          Details...
        </button>
      </div>
    </div>
  );
}
