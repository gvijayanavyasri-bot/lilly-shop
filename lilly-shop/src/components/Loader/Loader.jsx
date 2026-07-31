import React from 'react';
import './Loader.css';

/**
 * Loader component — spinner for full-page or inline loading states.
 * Also exports SkeletonCard for product grid placeholders.
 */
const Loader = ({ fullPage = false, size = 'md', text = 'Loading...' }) => {
  if (fullPage) {
    return (
      <div className="loader-fullpage">
        <div className="loader-spinner loader-spinner--lg" />
        <p className="loader-text">{text}</p>
      </div>
    );
  }

  return <div className={`loader-spinner loader-spinner--${size}`} />;
};

/** Skeleton card placeholder for product loading */
export const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skeleton skeleton-img" />
    <div className="skeleton-body">
      <div className="skeleton skeleton-line skeleton-line--wide" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line skeleton-line--narrow" />
      <div className="skeleton skeleton-line--price" />
      <div className="skeleton skeleton-btn" />
    </div>
  </div>
);

/** Grid of skeleton cards */
export const SkeletonGrid = ({ count = 12 }) => (
  <div className="products-grid">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export default Loader;
