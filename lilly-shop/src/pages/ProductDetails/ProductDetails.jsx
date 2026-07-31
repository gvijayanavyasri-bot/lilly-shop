import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProductById,
  clearSelectedProduct,
  addToRecentlyViewed,
  setSelectedCategory,
} from '../../redux/productSlice';
import { addToCart, selectIsInCart } from '../../redux/cartSlice';
import { toggleWishlist, selectIsInWishlist } from '../../redux/wishlistSlice';
import { toast } from 'react-toastify';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import ProductCard from '../../components/ProductCard/ProductCard';
import Loader from '../../components/Loader/Loader';
import './ProductDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedProduct: product, productLoading, error, products } = useSelector((s) => s.products);
  const inCart     = useSelector(selectIsInCart(Number(id)));
  const inWishlist = useSelector(selectIsInWishlist(Number(id)));

  const [activeImg, setActiveImg]   = useState(0);
  const [quantity, setQuantity]     = useState(1);
  const [activeTab, setActiveTab]   = useState('description'); // 'description' | 'reviews'
  const [imgZoomed, setImgZoomed]   = useState(false);

  /* Fetch product and track recently viewed */
  useEffect(() => {
    dispatch(fetchProductById(id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => dispatch(clearSelectedProduct());
  }, [id, dispatch]);

  useEffect(() => {
    if (product) {
      dispatch(addToRecentlyViewed(product));
      setActiveImg(0);
    }
  }, [product, dispatch]);

  /* Related products — same category, excluding current */
  const related = products
    .filter((p) => p.category === product?.category && p.id !== product?.id)
    .slice(0, 4);

  /* Handlers */
  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) dispatch(addToCart(product));
    toast.success(`${quantity}× "${product.title}" added to cart!`, { icon: '🛒' });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  const handleWishlist = () => {
    dispatch(toggleWishlist(product));
    toast[inWishlist ? 'info' : 'success'](
      inWishlist ? 'Removed from wishlist' : 'Added to wishlist!',
      { icon: inWishlist ? '💔' : '❤️' }
    );
  };

  const handleCategoryClick = () => {
    dispatch(setSelectedCategory(product.category));
    navigate('/products');
  };

  /* Render helpers */
  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} style={{ color: i < Math.round(rating) ? 'var(--primary)' : 'var(--border)', fontSize: '18px' }}>
        {i < Math.floor(rating) ? '★' : i < rating ? '⭐' : '☆'}
      </span>
    ));
  };

  const discountedPrice = product
    ? (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
    : '0.00';

  /* Loading state */
  if (productLoading) {
    return (
      <div className="pd-page container">
        <div className="pd-skeleton">
          <div className="skeleton pd-skel-img" />
          <div className="pd-skel-body">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className={`skeleton pd-skel-line${i === 0 ? ' wide' : ''}`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* Error / not found */
  if (error || !product) {
    return (
      <div className="container">
        <div className="empty-state">
          <span className="empty-state-icon">😕</span>
          <h2>Product Not Found</h2>
          <p>{error || 'This product does not exist or was removed.'}</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [product.thumbnail];

  return (
    <div className="pd-page">
      <div className="container">
        {/* Breadcrumb */}
        <Breadcrumb crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Products', to: '/products' },
          { label: product.category?.replace(/-/g, ' '), to: `/products?category=${product.category}` },
          { label: product.title },
        ]} />

        {/* ── Main detail layout ── */}
        <div className="pd-main animate-fade-in">

          {/* Image gallery */}
          <div className="pd-gallery">
            {/* Thumbnails */}
            <div className="pd-thumbs">
              {images.map((img, i) => (
                <button
                  key={i}
                  className={`pd-thumb${activeImg === i ? ' active' : ''}`}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={img} alt={`${product.title} view ${i + 1}`} loading="lazy" />
                </button>
              ))}
            </div>

            {/* Main image */}
            <div
              className={`pd-main-img-wrap${imgZoomed ? ' zoomed' : ''}`}
              onClick={() => setImgZoomed((z) => !z)}
              title={imgZoomed ? 'Click to zoom out' : 'Click to zoom in'}
            >
              <img
                src={images[activeImg]}
                alt={product.title}
                className="pd-main-img"
                loading="eager"
              />
              {product.discountPercentage > 0 && (
                <span className="pd-discount-badge">
                  -{Math.round(product.discountPercentage)}%
                </span>
              )}
              <span className="pd-zoom-hint">{imgZoomed ? '🔍−' : '🔍+'}</span>

              {/* Prev/Next arrows */}
              {images.length > 1 && (
                <>
                  <button
                    className="pd-arrow pd-arrow--left"
                    onClick={(e) => { e.stopPropagation(); setActiveImg((i) => (i - 1 + images.length) % images.length); }}
                    aria-label="Previous image"
                  >‹</button>
                  <button
                    className="pd-arrow pd-arrow--right"
                    onClick={(e) => { e.stopPropagation(); setActiveImg((i) => (i + 1) % images.length); }}
                    aria-label="Next image"
                  >›</button>
                </>
              )}
            </div>
          </div>

          {/* Product info */}
          <div className="pd-info">
            {/* Category + Brand */}
            <div className="pd-meta">
              <button className="pd-category-btn" onClick={handleCategoryClick}>
                {product.category?.replace(/-/g, ' ')}
              </button>
              {product.brand && <span className="pd-brand">by {product.brand}</span>}
            </div>

            {/* Title */}
            <h1 className="pd-title">{product.title}</h1>

            {/* Rating row */}
            <div className="pd-rating-row">
              <div className="pd-stars">{renderStars(product.rating)}</div>
              <span className="pd-rating-val">{product.rating}</span>
              {product.reviews?.length > 0 && (
                <button
                  className="pd-reviews-link"
                  onClick={() => setActiveTab('reviews')}
                >
                  {product.reviews.length} review{product.reviews.length !== 1 ? 's' : ''}
                </button>
              )}
            </div>

            {/* Price */}
            <div className="pd-price-block">
              <span className="pd-price">${discountedPrice}</span>
              {product.discountPercentage > 0 && (
                <>
                  <span className="pd-price-original">${product.price.toFixed(2)}</span>
                  <span className="discount-badge">
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="pd-stock">
              {product.stock > 10 ? (
                <span className="badge badge-success">✓ In Stock ({product.stock} available)</span>
              ) : product.stock > 0 ? (
                <span className="badge badge-warning">⚠ Only {product.stock} left</span>
              ) : (
                <span className="badge badge-danger">✕ Out of Stock</span>
              )}
            </div>

            {/* Key highlights */}
            <ul className="pd-highlights">
              {[
                product.brand && `Brand: ${product.brand}`,
                product.category && `Category: ${product.category.replace(/-/g, ' ')}`,
                `Rating: ${product.rating} / 5`,
                `SKU: #${product.id.toString().padStart(6, '0')}`,
              ].filter(Boolean).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            {/* Quantity picker */}
            <div className="pd-quantity">
              <span className="pd-qty-label">Qty:</span>
              <div className="pd-qty-control">
                <button
                  className="pd-qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >−</button>
                <span className="pd-qty-value">{quantity}</span>
                <button
                  className="pd-qty-btn"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                >+</button>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pd-actions">
              <button
                className={`btn btn-primary btn-lg${inCart ? ' btn-in-cart' : ''}`}
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                {inCart ? '✓ Added to Cart' : '🛒 Add to Cart'}
              </button>
              <button
                className="btn btn-secondary btn-lg"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
              >
                ⚡ Buy Now
              </button>
              <button
                className={`pd-wishlist-btn${inWishlist ? ' active' : ''}`}
                onClick={handleWishlist}
                aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                {inWishlist ? '❤️' : '🤍'}
              </button>
            </div>

            {/* Delivery info */}
            <div className="pd-delivery-info">
              {[
                { icon: '🚚', text: 'Free delivery on orders over $50' },
                { icon: '↩️', text: '30-day hassle-free returns' },
                { icon: '🔒', text: 'Secure, encrypted payment' },
              ].map((item) => (
                <div key={item.text} className="pd-delivery-item">
                  <span>{item.icon}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabs: Description / Reviews ── */}
        <div className="pd-tabs">
          <div className="pd-tab-nav">
            {['description', 'reviews'].map((tab) => (
              <button
                key={tab}
                className={`pd-tab-btn${activeTab === tab ? ' active' : ''}`}
                onClick={() => setActiveTab(tab)}
                aria-selected={activeTab === tab}
                role="tab"
              >
                {tab === 'description' ? '📄 Description' : `⭐ Reviews (${product.reviews?.length ?? 0})`}
              </button>
            ))}
          </div>

          <div className="pd-tab-content">
            {activeTab === 'description' && (
              <div className="pd-description animate-fade-in">
                <p>{product.description}</p>

                {/* Specs table */}
                <table className="pd-specs-table">
                  <tbody>
                    {[
                      ['Brand',    product.brand],
                      ['Category', product.category?.replace(/-/g, ' ')],
                      ['Price',    `$${product.price}`],
                      ['Discount', `${product.discountPercentage}%`],
                      ['Rating',   `${product.rating} / 5`],
                      ['Stock',    product.stock],
                    ].filter(([, v]) => v).map(([k, v]) => (
                      <tr key={k}>
                        <th>{k}</th>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="pd-reviews animate-fade-in">
                {product.reviews?.length ? (
                  product.reviews.map((review, i) => (
                    <div key={i} className="pd-review-card">
                      <div className="pd-review-header">
                        <div className="pd-review-avatar">
                          {review.reviewerName?.[0] ?? 'U'}
                        </div>
                        <div>
                          <strong className="pd-reviewer-name">
                            {review.reviewerName ?? 'Anonymous'}
                          </strong>
                          <div className="pd-review-stars">
                            {renderStars(review.rating ?? 5)}
                            <span className="pd-review-date">
                              {review.date
                                ? new Date(review.date).toLocaleDateString()
                                : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="pd-review-body">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <div className="empty-state" style={{ padding: '40px 0' }}>
                    <span className="empty-state-icon">💬</span>
                    <h2>No Reviews Yet</h2>
                    <p>Be the first to review this product.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Related Products ── */}
        {related.length > 0 && (
          <section className="pd-related">
            <div className="section-header">
              <h2 className="section-title">Related Products</h2>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleCategoryClick}
              >
                See All →
              </button>
            </div>
            <div className="products-grid">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
