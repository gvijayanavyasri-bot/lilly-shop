import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './NotFound.css';

const NotFound = () => {
  const navigate  = useNavigate();
  const [count, setCount] = useState(10);

  /* Auto-redirect countdown */
  useEffect(() => {
    if (count <= 0) { navigate('/'); return; }
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, navigate]);

  return (
    <div className="notfound-page">
      <div className="notfound-card animate-scale-in">
        <div className="notfound-emoji">🔍</div>
        <h1 className="notfound-code">404</h1>
        <h2 className="notfound-title">Page Not Found</h2>
        <p className="notfound-desc">
          Oops! The page you're looking for doesn't exist or has been moved.
          Redirecting to home in <strong>{count}s</strong>…
        </p>

        <div className="notfound-actions">
          <Link to="/" className="btn btn-primary btn-lg">🏠 Go Home</Link>
          <Link to="/products" className="btn btn-ghost btn-lg">🛍️ Browse Products</Link>
          <button className="btn btn-ghost btn-lg" onClick={() => navigate(-1)}>← Go Back</button>
        </div>

        {/* Decorative elements */}
        <div className="notfound-dots">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className="notfound-dot" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NotFound;
