import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Breadcrumb navigation.
 * crumbs: [{ label: 'Home', to: '/' }, { label: 'Products', to: '/products' }, { label: 'iPhone' }]
 */
const Breadcrumb = ({ crumbs = [] }) => (
  <nav className="breadcrumb" aria-label="Breadcrumb">
    {crumbs.map((crumb, i) => {
      const isLast = i === crumbs.length - 1;
      return (
        <React.Fragment key={i}>
          {isLast ? (
            <span className="breadcrumb-current">{crumb.label}</span>
          ) : (
            <Link to={crumb.to}>{crumb.label}</Link>
          )}
          {!isLast && <span className="breadcrumb-sep">›</span>}
        </React.Fragment>
      );
    })}
  </nav>
);

export default Breadcrumb;
