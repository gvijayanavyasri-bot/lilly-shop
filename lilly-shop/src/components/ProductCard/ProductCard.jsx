import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectIsInCart } from '../../redux/cartSlice';
import { toggleWishlist, selectIsInWishlist } from '../../redux/wishlistSlice';
import { toast } from 'react-toastify';
import './ProductCard.css';

/**
 * Reusable product card with image lazy-loading, discount badge,
 * wishlist toggle, add-to-cart, and quick "View Details" navigation.
 */
const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const inCart = useSelector(selectIsInCart(product.id));
  const inWishlist = useSelector(selectIsInWishlist(product.id));

  const discountedPrice = (
    product.price * (1 - product.discountPercentage / 100)
  ).toFixed(2);

  const handleAddToCart = (e) => {
    e.preventDefault();
    dispatch(addToCart(product));
    toast.success(`"${product.title}" added to cart!`, { icon: '🛒' });
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    dispatch(toggleWishlist(product));
    if (inWishlist) {
      toast.info(`Removed from wishlist`, { icon: '💔' });
    } else {
      toast.success(`Added to wishlist!`, { icon: '❤️' });
    }
  };

  const renderStars = (rating) => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    return (
      <div className="stars" aria-label={`Rating: ${rating}`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={i < full ? 'star star--full' : half && i === full ? 'star star--half' : 'star star--empty'}>
            {i < full ? '★' : half && i === full ? '⭐' : '☆'}
          </span>
        ))}
        <span className="star-value">({rating})</span>
      </div>
    );
  };

  return (
    <Link to={`/products/${product.id}`} className="product-card" aria-label={product.title}>
      {/* Discount badge */}
      {product.discountPercentage > 0 && (
        <span className="product-card-discount">
          -{Math.round(product.discountPercentage)}%
        </span>
      )}

      {/* Wishlist button */}
      <button
        className={`product-card-wishlist${inWishlist ? ' active' : ''}`}
        onClick={handleWishlist}
        aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        {inWishlist ? '❤️' : '🤍'}
      </button>

      {/* Product image with lazy load */}
      <div className="product-card-img-wrap">
        {!imgLoaded && !imgError && (
          <div className="skeleton product-card-img-skeleton" />
        )}
        <img
          src={imgError ? '/placeholder.png' : product.thumbnail}
          alt={product.title}
          className={`product-card-img${imgLoaded ? ' loaded' : ''}`}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => { setImgError(true); setImgLoaded(true); }}
        />
      </div>

      {/* Info */}
      <div className="product-card-body">
        {/* Category */}
        <span className="product-card-category">{product.category}</span>

        {/* Title */}
        <h3 className="product-card-title" title={product.title}>
          {product.title}
        </h3>

        {/* Brand */}
        {product.brand && (
          <p className="product-card-brand">by {product.brand}</p>
        )}

        {/* Rating */}
        {renderStars(product.rating)}

        {/* Price row */}
        <div className="product-card-price-row">
          <span className="price-tag">${discountedPrice}</span>
          {product.discountPercentage > 0 && (
            <span className="price-original">${product.price.toFixed(2)}</span>
          )}
        </div>

        {/* Stock status */}
        <div className="product-card-stock">
          {product.stock > 10 ? (
            <span className="badge badge-success">In Stock</span>
          ) : product.stock > 0 ? (
            <span className="badge badge-warning">Only {product.stock} left</span>
          ) : (
            <span className="badge badge-danger">Out of Stock</span>
          )}
        </div>

        {/* Actions */}
        <div className="product-card-actions">
          <button
            className={`btn btn-primary btn-sm product-card-cart-btn${inCart ? ' in-cart' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            aria-label={inCart ? 'Already in cart' : 'Add to cart'}
          >
            {inCart ? '✓ In Cart' : '🛒 Add to Cart'}
          </button>
          <span className="btn btn-ghost btn-sm product-card-details-btn">
            View Details
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
