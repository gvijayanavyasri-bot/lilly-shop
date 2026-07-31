import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  removeFromWishlist,
  clearWishlist,
  selectWishlistItems,
} from '../../redux/wishlistSlice';
import { addToCart, selectIsInCart } from '../../redux/cartSlice';
import { toast } from 'react-toastify';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import './Wishlist.css';

/* Individual wishlist card */
const WishlistCard = ({ item }) => {
  const dispatch = useDispatch();
  const inCart   = useSelector(selectIsInCart(item.id));
  const [imgErr, setImgErr] = useState(false);

  const discounted = (item.price * (1 - item.discountPercentage / 100)).toFixed(2);

  const handleAddToCart = () => {
    dispatch(addToCart(item));
    toast.success(`"${item.title}" added to cart!`, { icon: '🛒' });
  };

  const handleRemove = () => {
    dispatch(removeFromWishlist(item.id));
    toast.info('Removed from wishlist', { icon: '💔' });
  };

  return (
    <div className="wishlist-card animate-fade-in">
      {/* Remove button */}
      <button
        className="wishlist-card-remove"
        onClick={handleRemove}
        aria-label="Remove from wishlist"
        title="Remove from wishlist"
      >✕</button>

      {/* Discount badge */}
      {item.discountPercentage > 0 && (
        <span className="wishlist-card-discount">-{Math.round(item.discountPercentage)}%</span>
      )}

      {/* Image */}
      <Link to={`/products/${item.id}`} className="wishlist-card-img-link">
        <div className="wishlist-card-img-wrap">
          <img
            src={imgErr ? '/placeholder.png' : item.thumbnail}
            alt={item.title}
            className="wishlist-card-img"
            loading="lazy"
            onError={() => setImgErr(true)}
          />
        </div>
      </Link>

      {/* Info */}
      <div className="wishlist-card-body">
        <span className="wishlist-card-category">{item.category?.replace(/-/g, ' ')}</span>
        <Link to={`/products/${item.id}`} className="wishlist-card-title">{item.title}</Link>
        {item.brand && <p className="wishlist-card-brand">by {item.brand}</p>}

        <div className="wishlist-card-price-row">
          <span className="price-tag">${discounted}</span>
          {item.discountPercentage > 0 && (
            <span className="price-original">${item.price.toFixed(2)}</span>
          )}
        </div>

        {/* Stock */}
        <div className="wishlist-card-stock">
          {item.stock > 0
            ? <span className="badge badge-success">In Stock</span>
            : <span className="badge badge-danger">Out of Stock</span>}
        </div>

        <button
          className={`btn btn-primary btn-sm btn-full${inCart ? ' btn-in-cart' : ''}`}
          onClick={handleAddToCart}
          disabled={item.stock === 0}
        >
          {inCart ? '✓ In Cart' : '🛒 Add to Cart'}
        </button>
      </div>
    </div>
  );
};

/* ── Main Wishlist page ── */
const Wishlist = () => {
  const dispatch = useDispatch();
  const items    = useSelector(selectWishlistItems);

  const handleAddAll = () => {
    const inStock = items.filter((i) => i.stock > 0);
    if (!inStock.length) { toast.error('No in-stock items to add.'); return; }
    inStock.forEach((item) => dispatch(addToCart(item)));
    toast.success(`${inStock.length} items added to cart!`, { icon: '🛒' });
  };

  const handleClear = () => {
    dispatch(clearWishlist());
    toast.info('Wishlist cleared', { icon: '🗑️' });
  };

  /* Empty state */
  if (items.length === 0) {
    return (
      <div className="container">
        <Breadcrumb crumbs={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />
        <div className="empty-state animate-fade-in">
          <span className="empty-state-icon">❤️</span>
          <h2>Your wishlist is empty</h2>
          <p>Save products you love to your wishlist. Click the heart icon on any product to get started.</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Discover Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <div className="container">
        <Breadcrumb crumbs={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />

        {/* Header */}
        <div className="wishlist-header">
          <div>
            <h1 className="page-title">My Wishlist</h1>
            <p className="page-subtitle">{items.length} saved item{items.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="wishlist-header-actions">
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAddAll}
              disabled={items.every((i) => i.stock === 0)}
            >
              🛒 Add All to Cart
            </button>
            <button className="btn btn-ghost btn-sm" onClick={handleClear}>
              🗑️ Clear All
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="wishlist-grid">
          {items.map((item) => (
            <WishlistCard key={item.id} item={item} />
          ))}
        </div>

        {/* Continue shopping */}
        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <Link to="/products" className="btn btn-ghost">
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
