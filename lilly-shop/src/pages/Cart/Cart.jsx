import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  selectCartItems,
  selectCartTotal,
  selectCartItemCount,
} from '../../redux/cartSlice';
import { toggleWishlist, selectIsInWishlist } from '../../redux/wishlistSlice';
import { toast } from 'react-toastify';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import './Cart.css';

/* Individual cart row */
const CartItem = ({ item }) => {
  const dispatch = useDispatch();
  const inWishlist = useSelector(selectIsInWishlist(item.id));

  const discounted = (item.price * (1 - item.discountPercentage / 100)).toFixed(2);
  const lineTotal  = (discounted * item.quantity).toFixed(2);

  const handleRemove = () => {
    dispatch(removeFromCart(item.id));
    toast.info(`"${item.title}" removed from cart`, { icon: '🗑️' });
  };

  const handleMoveToWishlist = () => {
    dispatch(removeFromCart(item.id));
    if (!inWishlist) dispatch(toggleWishlist(item));
    toast.success('Moved to wishlist!', { icon: '❤️' });
  };

  return (
    <div className="cart-item animate-fade-in">
      {/* Image */}
      <Link to={`/products/${item.id}`} className="cart-item-img-link">
        <img src={item.thumbnail} alt={item.title} className="cart-item-img" loading="lazy" />
      </Link>

      {/* Info */}
      <div className="cart-item-info">
        <Link to={`/products/${item.id}`} className="cart-item-title">{item.title}</Link>
        <span className="cart-item-brand">{item.brand && `by ${item.brand}`}</span>
        <div className="cart-item-price-row">
          <span className="cart-item-price">${discounted}</span>
          {item.discountPercentage > 0 && (
            <span className="cart-item-original">${item.price.toFixed(2)}</span>
          )}
          {item.discountPercentage > 0 && (
            <span className="discount-badge">-{Math.round(item.discountPercentage)}%</span>
          )}
        </div>

        {/* Quantity controls */}
        <div className="cart-item-qty">
          <button
            className="qty-btn"
            onClick={() => dispatch(decreaseQuantity(item.id))}
            aria-label="Decrease quantity"
          >−</button>
          <span className="qty-value">{item.quantity}</span>
          <button
            className="qty-btn"
            onClick={() => dispatch(increaseQuantity(item.id))}
            disabled={item.quantity >= item.stock}
            aria-label="Increase quantity"
          >+</button>
        </div>

        {/* Actions */}
        <div className="cart-item-actions">
          <button className="cart-action-btn" onClick={handleMoveToWishlist}>
            {inWishlist ? '❤️ In Wishlist' : '🤍 Save for Later'}
          </button>
          <span className="cart-action-sep">|</span>
          <button className="cart-action-btn cart-action-btn--danger" onClick={handleRemove}>
            🗑️ Remove
          </button>
        </div>
      </div>

      {/* Line total */}
      <div className="cart-item-total">
        <span className="cart-item-total-label">Subtotal</span>
        <span className="cart-item-total-value">${lineTotal}</span>
      </div>
    </div>
  );
};

/* ── Main Cart page ── */
const Cart = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const items     = useSelector(selectCartItems);
  const total     = useSelector(selectCartTotal);
  const itemCount = useSelector(selectCartItemCount);

  const shipping  = total > 50 ? 0 : 9.99;
  const tax       = total * 0.1;
  const grandTotal= total + shipping + tax;

  const handleClear = () => {
    dispatch(clearCart());
    toast.info('Cart cleared', { icon: '🗑️' });
  };

  /* Empty state */
  if (items.length === 0) {
    return (
      <div className="container">
        <Breadcrumb crumbs={[{ label: 'Home', to: '/' }, { label: 'Cart' }]} />
        <div className="empty-state animate-fade-in">
          <span className="empty-state-icon">🛒</span>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet. Start shopping and find something you love!</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <Breadcrumb crumbs={[{ label: 'Home', to: '/' }, { label: 'Cart' }]} />

        <div className="cart-header">
          <h1 className="page-title">Shopping Cart</h1>
          <span className="cart-count-label">
            {itemCount} item{itemCount !== 1 ? 's' : ''}
          </span>
          <button
            className="btn btn-ghost btn-sm cart-clear-btn"
            onClick={handleClear}
          >
            🗑️ Clear All
          </button>
        </div>

        <div className="cart-layout">
          {/* ── Cart items column ── */}
          <div className="cart-items-col">
            {/* Free shipping progress */}
            {total < 50 && (
              <div className="cart-shipping-progress">
                <p>
                  🚚 Add <strong>${(50 - total).toFixed(2)}</strong> more for <strong>Free Delivery</strong>!
                </p>
                <div className="shipping-bar">
                  <div
                    className="shipping-bar-fill"
                    style={{ width: `${Math.min((total / 50) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
            {total >= 50 && (
              <div className="cart-free-shipping-banner">
                🎉 You qualify for <strong>Free Delivery</strong>!
              </div>
            )}

            {/* Items */}
            <div className="cart-items-list">
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>

            {/* Continue shopping */}
            <div className="cart-continue">
              <Link to="/products" className="btn btn-ghost btn-sm">
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* ── Order summary column ── */}
          <div className="cart-summary-col">
            <div className="cart-summary-card">
              <h2 className="cart-summary-title">Order Summary</h2>

              <div className="cart-summary-rows">
                <div className="cart-summary-row">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-success' : ''}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="cart-summary-row">
                  <span>Tax (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total">
                <span>Grand Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>

              {/* Savings callout */}
              {items.some((i) => i.discountPercentage > 0) && (
                <div className="cart-savings-badge">
                  🏷️ You're saving $
                  {items.reduce((acc, i) =>
                    acc + (i.price - i.price * (1 - i.discountPercentage / 100)) * i.quantity, 0
                  ).toFixed(2)}
                  {' '}on this order!
                </div>
              )}

              <button
                className="btn btn-primary btn-full btn-lg cart-checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout →
              </button>

              {/* Trust badges */}
              <div className="cart-trust">
                <span>🔒 Secure Checkout</span>
                <span>↩️ Easy Returns</span>
                <span>🚚 Fast Delivery</span>
              </div>
            </div>

            {/* Accepted payments */}
            <div className="cart-payments">
              <p>We accept:</p>
              <div className="cart-payment-icons">
                {['💳 Visa', '💳 Mastercard', '📱 UPI', '🏦 Net Banking', '🤝 COD'].map((p) => (
                  <span key={p} className="cart-payment-chip">{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
