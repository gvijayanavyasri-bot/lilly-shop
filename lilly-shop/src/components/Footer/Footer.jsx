import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      {/* Main footer grid */}
      <div className="footer-main">
        <div className="container footer-grid">
          {/* Brand */}
          <div className="footer-col footer-brand">
            <Link to="/" className="footer-logo">
              <span>🛍️</span>
              <span>Lilly<span className="footer-logo-accent">Shop</span></span>
            </Link>
            <p className="footer-desc">
              Your one-stop destination for quality products at unbeatable prices.
              Shop smart, shop with confidence.
            </p>
            <div className="footer-social">
              {['📘', '🐦', '📸', '▶️'].map((icon, i) => (
                <a key={i} href="#" className="footer-social-btn" aria-label="Social link">
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/cart">Cart</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/profile">My Account</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="footer-col">
            <h4 className="footer-heading">Categories</h4>
            <ul className="footer-links">
              <li><Link to="/products">Smartphones</Link></li>
              <li><Link to="/products">Laptops</Link></li>
              <li><Link to="/products">Fragrances</Link></li>
              <li><Link to="/products">Skincare</Link></li>
              <li><Link to="/products">Home Decor</Link></li>
              <li><Link to="/products">Groceries</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="footer-col">
            <h4 className="footer-heading">Customer Service</h4>
            <ul className="footer-links">
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Track Order</a></li>
              <li><a href="#">Returns & Refunds</a></li>
              <li><a href="#">Shipping Policy</a></li>
              <li><a href="#">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-col footer-newsletter">
            <h4 className="footer-heading">Newsletter</h4>
            <p>Get the latest deals delivered to your inbox.</p>
            <form className="footer-newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                className="footer-newsletter-input"
                aria-label="Email for newsletter"
              />
              <button type="submit" className="btn btn-primary btn-sm">Subscribe</button>
            </form>
          </div>
        </div>
      </div>

      {/* Payment methods strip */}
      <div className="footer-payments">
        <div className="container footer-payments-inner">
          <span>Secure Payments:</span>
          {['💳 Visa', '💳 Mastercard', '📱 UPI', '🏦 Net Banking', '🤝 COD'].map((method) => (
            <span key={method} className="footer-payment-badge">{method}</span>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {year} LillyShop. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#">Terms of Use</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
