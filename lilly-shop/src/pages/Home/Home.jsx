import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedCategory } from '../../redux/productSlice';
import ProductCard from '../../components/ProductCard/ProductCard';
import { SkeletonCard } from '../../components/Loader/Loader';
import './Home.css';

/* ─── Hero slides ─── */
const HERO_SLIDES = [
  {
    id: 1,
    tag: 'New Arrivals',
    title: 'Next-Gen Smartphones',
    subtitle: 'Explore cutting-edge devices with blazing performance and stunning displays.',
    cta: 'Shop Smartphones',
    category: 'smartphones',
    bg: 'linear-gradient(135deg,#0f2027 0%,#203a43 50%,#2c5364 100%)',
    accent: '#4fc3f7',
    emoji: '📱',
  },
  {
    id: 2,
    tag: 'Best Deals',
    title: 'Beauty & Skincare',
    subtitle: 'Discover premium skincare and fragrances at prices you\'ll love.',
    cta: 'Shop Beauty',
    category: 'skincare',
    bg: 'linear-gradient(135deg,#4a0072 0%,#880e4f 50%,#c62828 100%)',
    accent: '#f48fb1',
    emoji: '✨',
  },
  {
    id: 3,
    tag: 'Hot Deals',
    title: 'Home Decoration',
    subtitle: 'Transform your living space with our curated collection of home decor.',
    cta: 'Shop Home Decor',
    category: 'home-decoration',
    bg: 'linear-gradient(135deg,#1b5e20 0%,#2e7d32 50%,#388e3c 100%)',
    accent: '#a5d6a7',
    emoji: '🏡',
  },
];

/* ─── Category quick links ─── */
const CATEGORY_LINKS = [
  { slug: 'smartphones',     label: 'Smartphones',  icon: '📱', color: '#e3f2fd' },
  { slug: 'laptops',         label: 'Laptops',      icon: '💻', color: '#f3e5f5' },
  { slug: 'fragrances',      label: 'Fragrances',   icon: '🌸', color: '#fce4ec' },
  { slug: 'skincare',        label: 'Skincare',     icon: '✨', color: '#e8f5e9' },
  { slug: 'groceries',       label: 'Groceries',    icon: '🛒', color: '#fff8e1' },
  { slug: 'home-decoration', label: 'Home Decor',   icon: '🏡', color: '#e0f2f1' },
  { slug: 'watches',         label: 'Watches',      icon: '⌚', color: '#fbe9e7' },
  { slug: 'sunglasses',      label: 'Sunglasses',   icon: '🕶️', color: '#ede7f6' },
];

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, loading, recentlyViewed } = useSelector((s) => s.products);
  const { user } = useSelector((s) => s.auth);

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const heroTimerRef = useRef(null);

  /* ── Auto-advance hero ── */
  useEffect(() => {
    if (heroPaused) return;
    heroTimerRef.current = setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(heroTimerRef.current);
  }, [heroPaused]);

  const goToSlide = (i) => {
    setHeroIndex(i);
    setHeroPaused(true);
    clearInterval(heroTimerRef.current);
    setTimeout(() => setHeroPaused(false), 6000);
  };

  const handleCategoryClick = (slug) => {
    dispatch(setSelectedCategory(slug));
    navigate('/products');
  };

  /* ── Derived product lists ── */
  const featured   = products.filter((p) => p.rating >= 4.5).slice(0, 8);
  const bestSellers= [...products].sort((a, b) => b.stock - a.stock).slice(0, 8);
  const topRated   = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const onSale     = products.filter((p) => p.discountPercentage >= 15).slice(0, 8);

  const slide = HERO_SLIDES[heroIndex];

  return (
    <div className="home">

      {/* ── Hero Banner ── */}
      <section
        className="hero"
        style={{ background: slide.bg }}
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        aria-label="Hero banner"
      >
        <div className="container hero-inner">
          <div className="hero-content animate-fade-in" key={slide.id}>
            <span className="hero-tag" style={{ color: slide.accent }}>
              {slide.tag}
            </span>
            <h1 className="hero-title">{slide.title}</h1>
            <p className="hero-subtitle">{slide.subtitle}</p>
            <div className="hero-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={() => handleCategoryClick(slide.category)}
              >
                {slide.cta} →
              </button>
              <Link to="/products" className="btn btn-ghost hero-explore-btn">
                Browse All
              </Link>
            </div>
          </div>
          <div className="hero-visual animate-fade-in" key={`v-${slide.id}`}>
            <span className="hero-emoji">{slide.emoji}</span>
          </div>
        </div>

        {/* Dots */}
        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              className={`hero-dot${i === heroIndex ? ' active' : ''}`}
              onClick={() => goToSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Progress bar */}
        <div className="hero-progress" key={`p-${heroIndex}-${heroPaused}`}>
          {!heroPaused && <div className="hero-progress-bar" />}
        </div>
      </section>

      {/* ── Welcome Banner ── */}
      {user && (
        <div className="welcome-banner">
          <div className="container">
            👋 Welcome back, <strong>{user.firstName}</strong>! Ready to find something amazing today?
          </div>
        </div>
      )}

      {/* ── Category Quick Links ── */}
      <section className="section category-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Shop by Category</h2>
            <Link to="/products" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          <div className="category-grid">
            {CATEGORY_LINKS.map((cat) => (
              <button
                key={cat.slug}
                className="category-card"
                onClick={() => handleCategoryClick(cat.slug)}
                style={{ '--cat-color': cat.color }}
                aria-label={`Browse ${cat.label}`}
              >
                <span className="category-card-icon">{cat.icon}</span>
                <span className="category-card-label">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Promotional Banners ── */}
      <section className="promo-banners">
        <div className="container promo-grid">
          <div className="promo-card promo-card--blue" onClick={() => handleCategoryClick('laptops')}>
            <div className="promo-card-text">
              <span className="promo-tag">Up to 40% off</span>
              <h3>Laptops & Computers</h3>
              <p>Work from anywhere with our premium tech.</p>
              <span className="promo-cta">Shop Now →</span>
            </div>
            <span className="promo-icon">💻</span>
          </div>
          <div className="promo-card promo-card--pink" onClick={() => handleCategoryClick('fragrances')}>
            <div className="promo-card-text">
              <span className="promo-tag">New Collection</span>
              <h3>Luxury Fragrances</h3>
              <p>Smell amazing, feel confident every day.</p>
              <span className="promo-cta">Explore →</span>
            </div>
            <span className="promo-icon">🌸</span>
          </div>
          <div className="promo-card promo-card--green" onClick={() => handleCategoryClick('groceries')}>
            <div className="promo-card-text">
              <span className="promo-tag">Fresh Deals</span>
              <h3>Groceries & Food</h3>
              <p>Quality ingredients delivered to your door.</p>
              <span className="promo-cta">Order Now →</span>
            </div>
            <span className="promo-icon">🛒</span>
          </div>
        </div>
      </section>

      {/* ── Top Rated (4 cards highlight) ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">⭐ Top Rated</h2>
          </div>
          <div className="top-rated-grid">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : topRated.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* ── Featured Products ── */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">🔥 Featured Products</h2>
            <Link to="/products" className="btn btn-ghost btn-sm">See All →</Link>
          </div>
          <div className="products-grid">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* ── Big Sale Banner ── */}
      <section className="sale-banner">
        <div className="container sale-banner-inner">
          <div className="sale-banner-text">
            <span className="sale-banner-tag">Limited Time</span>
            <h2>Big Sale — Up to 50% Off!</h2>
            <p>Don't miss out on our biggest sale of the season. Grab your favourites before they're gone.</p>
            <Link to="/products" className="btn btn-primary btn-lg">
              Shop the Sale →
            </Link>
          </div>
          <div className="sale-banner-visual">
            <div className="sale-circle">
              <span className="sale-percent">50%</span>
              <span className="sale-off">OFF</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── On Sale ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">🏷️ On Sale Now</h2>
            <Link to="/products" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          <div className="products-grid">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : onSale.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* ── Best Sellers ── */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">🏆 Best Sellers</h2>
            <Link to="/products" className="btn btn-ghost btn-sm">See All →</Link>
          </div>
          <div className="products-grid">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : bestSellers.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* ── Recently Viewed ── */}
      {recentlyViewed.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">🕒 Recently Viewed</h2>
            </div>
            <div className="products-grid">
              {recentlyViewed.slice(0, 6).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Trust Badges ── */}
      <section className="trust-section">
        <div className="container trust-grid">
          {[
            { icon: '🚚', title: 'Free Delivery', desc: 'On orders over $50' },
            { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free returns' },
            { icon: '🔒', title: 'Secure Checkout', desc: '100% protected payments' },
            { icon: '🎧', title: '24/7 Support', desc: 'Always here to help' },
          ].map((b) => (
            <div key={b.title} className="trust-card">
              <span className="trust-icon">{b.icon}</span>
              <div>
                <strong>{b.title}</strong>
                <p>{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Home;
