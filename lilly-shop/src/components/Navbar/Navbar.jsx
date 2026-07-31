import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/authSlice';
import { selectCartItemCount } from '../../redux/cartSlice';
import { selectWishlistCount } from '../../redux/wishlistSlice';
import { setSearchQuery } from '../../redux/productSlice';
import { toast } from 'react-toastify';
import './Navbar.css';

const Navbar = ({ darkMode, toggleDarkMode }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const cartCount = useSelector(selectCartItemCount);
  const wishlistCount = useSelector(selectWishlistCount);
  const searchQuery = useSelector((state) => state.products.searchQuery);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(searchQuery);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const debounceRef = useRef(null);
  const profileRef = useRef(null);

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Debounced search — 350ms delay
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchValue(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      dispatch(setSearchQuery(val));
      if (val.trim() && location.pathname !== '/products') {
        navigate('/products');
      }
    }, 350);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(setSearchQuery(searchValue));
    if (searchValue.trim()) navigate('/products');
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login');
    setProfileDropdown(false);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
  ];

  return (
    <header className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
      {/* Top bar */}
      <div className="navbar-top">
        <div className="container navbar-top-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <span className="navbar-logo-icon">🛍️</span>
            <span className="navbar-logo-text">
              Lilly<span className="navbar-logo-accent">Shop</span>
            </span>
          </Link>

          {/* Search Bar */}
          {isAuthenticated && (
            <form className="navbar-search" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                placeholder="Search products, brands, categories..."
                value={searchValue}
                onChange={handleSearchChange}
                className="navbar-search-input"
                aria-label="Search products"
              />
              <button type="submit" className="navbar-search-btn" aria-label="Search">
                🔍
              </button>
            </form>
          )}

          {/* Right actions */}
          <div className="navbar-actions">
            {/* Dark mode toggle */}
            <button
              className="navbar-icon-btn"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              title={darkMode ? 'Light Mode' : 'Dark Mode'}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {isAuthenticated ? (
              <>
                {/* Wishlist */}
                <Link to="/wishlist" className="navbar-icon-btn navbar-badge-wrap" aria-label="Wishlist">
                  <span>❤️</span>
                  {wishlistCount > 0 && (
                    <span className="navbar-badge">{wishlistCount}</span>
                  )}
                </Link>

                {/* Cart */}
                <Link to="/cart" className="navbar-icon-btn navbar-badge-wrap" aria-label="Cart">
                  <span>🛒</span>
                  {cartCount > 0 && (
                    <span className="navbar-badge">{cartCount}</span>
                  )}
                </Link>

                {/* Profile dropdown */}
                <div className="navbar-profile" ref={profileRef}>
                  <button
                    className="navbar-profile-btn"
                    onClick={() => setProfileDropdown((p) => !p)}
                    aria-label="User menu"
                    aria-expanded={profileDropdown}
                  >
                    <div className="navbar-avatar">
                      {user?.image ? (
                        <img src={user.image} alt={user.firstName} />
                      ) : (
                        <span>{user?.firstName?.[0] || 'U'}</span>
                      )}
                    </div>
                    <span className="navbar-username hide-mobile">
                      {user?.firstName || 'Account'}
                    </span>
                    <span className="navbar-chevron">{profileDropdown ? '▲' : '▼'}</span>
                  </button>

                  {profileDropdown && (
                    <div className="navbar-dropdown animate-scale-in">
                      <div className="navbar-dropdown-header">
                        <strong>{user?.firstName} {user?.lastName}</strong>
                        <span>{user?.email}</span>
                      </div>
                      <Link to="/profile" className="navbar-dropdown-item" onClick={() => setProfileDropdown(false)}>
                        👤 My Profile
                      </Link>
                      <Link to="/cart" className="navbar-dropdown-item" onClick={() => setProfileDropdown(false)}>
                        🛒 My Cart {cartCount > 0 && `(${cartCount})`}
                      </Link>
                      <Link to="/wishlist" className="navbar-dropdown-item" onClick={() => setProfileDropdown(false)}>
                        ❤️ Wishlist {wishlistCount > 0 && `(${wishlistCount})`}
                      </Link>
                      <div className="navbar-dropdown-divider" />
                      <button className="navbar-dropdown-item navbar-dropdown-item--danger" onClick={handleLogout}>
                        🚪 Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Sign In
              </Link>
            )}

            {/* Mobile hamburger */}
            {isAuthenticated && (
              <button
                className="navbar-hamburger hide-desktop"
                onClick={() => setMobileMenuOpen((p) => !p)}
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? '✕' : '☰'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Secondary nav (categories strip) */}
      {isAuthenticated && (
        <nav className="navbar-secondary hide-mobile">
          <div className="container navbar-secondary-inner">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`navbar-nav-link${location.pathname === link.to ? ' active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
            <Link to="/products?category=smartphones" className="navbar-nav-link">Smartphones</Link>
            <Link to="/products?category=laptops" className="navbar-nav-link">Laptops</Link>
            <Link to="/products?category=fragrances" className="navbar-nav-link">Fragrances</Link>
            <Link to="/products?category=skincare" className="navbar-nav-link">Skincare</Link>
            <Link to="/products?category=groceries" className="navbar-nav-link">Groceries</Link>
            <Link to="/products?category=home-decoration" className="navbar-nav-link">Home Decor</Link>
          </div>
        </nav>
      )}

      {/* Mobile menu */}
      {mobileMenuOpen && isAuthenticated && (
        <div className="navbar-mobile-menu animate-fade-in">
          <form className="navbar-mobile-search" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchValue}
              onChange={handleSearchChange}
              className="form-input"
            />
          </form>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`navbar-mobile-link${location.pathname === link.to ? ' active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
          <Link to="/cart" className="navbar-mobile-link">
            🛒 Cart {cartCount > 0 && `(${cartCount})`}
          </Link>
          <Link to="/wishlist" className="navbar-mobile-link">
            ❤️ Wishlist {wishlistCount > 0 && `(${wishlistCount})`}
          </Link>
          <Link to="/profile" className="navbar-mobile-link">👤 Profile</Link>
          <button className="navbar-mobile-link navbar-mobile-link--danger" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
