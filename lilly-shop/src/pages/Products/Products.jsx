import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  setSelectedCategory,
  setSortBy,
  setCurrentPage,
  resetFilters,
} from '../../redux/productSlice';
import ProductCard from '../../components/ProductCard/ProductCard';
import SearchBar from '../../components/SearchBar/SearchBar';
import CategoryFilter from '../../components/CategoryFilter/CategoryFilter';
import PriceFilter from '../../components/PriceFilter/PriceFilter';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import { SkeletonGrid } from '../../components/Loader/Loader';
import './Products.css';

const SORT_OPTIONS = [
  { value: 'default',    label: 'Default' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
  { value: 'name-asc',   label: 'Name: A → Z' },
];

const Products = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const {
    filteredProducts,
    loading,
    error,
    selectedCategory,
    sortBy,
    currentPage,
    itemsPerPage,
    searchQuery,
    priceRange,
  } = useSelector((s) => s.products);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  /* Sync ?category= query param on mount */
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) dispatch(setSelectedCategory(cat));
  }, []); // eslint-disable-line

  /* Pagination math */
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const pageStart  = (currentPage - 1) * itemsPerPage;
  const pageEnd    = pageStart + itemsPerPage;
  const paginated  = filteredProducts.slice(pageStart, pageEnd);

  /* Visible page numbers (window of 5) */
  const getPageNumbers = useCallback(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [];
    const left  = Math.max(2, currentPage - 2);
    const right = Math.min(totalPages - 1, currentPage + 2);
    pages.push(1);
    if (left > 2) pages.push('…');
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push('…');
    pages.push(totalPages);
    return pages;
  }, [totalPages, currentPage]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    dispatch(setCurrentPage(page));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    sortBy !== 'default' ||
    searchQuery.trim() ||
    priceRange.min > 0 ||
    priceRange.max < 10000;

  const crumbs = [
    { label: 'Home', to: '/' },
    { label: selectedCategory !== 'all'
        ? selectedCategory.replace(/-/g, ' ')
        : 'All Products' },
  ];

  return (
    <div className="products-page">
      <div className="container">
        <Breadcrumb crumbs={crumbs} />

        {/* ── Page header ── */}
        <div className="products-page-header">
          <div>
            <h1 className="page-title">
              {selectedCategory !== 'all'
                ? selectedCategory.replace(/-/g, ' ')
                : 'All Products'}
            </h1>
            <p className="page-subtitle">
              {loading
                ? 'Loading products…'
                : `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''} found`}
            </p>
          </div>

          {/* Active filter badges */}
          {hasActiveFilters && (
            <div className="active-filters">
              {selectedCategory !== 'all' && (
                <span className="active-filter-tag">
                  {selectedCategory.replace(/-/g, ' ')}
                  <button onClick={() => dispatch(setSelectedCategory('all'))}>✕</button>
                </span>
              )}
              {searchQuery.trim() && (
                <span className="active-filter-tag">
                  "{searchQuery}"
                </span>
              )}
              {(priceRange.min > 0 || priceRange.max < 10000) && (
                <span className="active-filter-tag">
                  ${priceRange.min} – ${priceRange.max}
                </span>
              )}
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => dispatch(resetFilters())}
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        <div className="products-layout">
          {/* ── Sidebar ── */}
          <>
            {/* Mobile overlay */}
            {sidebarOpen && (
              <div
                className="overlay"
                onClick={() => setSidebarOpen(false)}
                aria-hidden="true"
              />
            )}

            <aside className={`products-sidebar${sidebarOpen ? ' open' : ''}`}>
              <div className="products-sidebar-header">
                <h3>Filters</h3>
                <button
                  className="sidebar-close hide-desktop"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close filters"
                >
                  ✕
                </button>
              </div>

              <div className="sidebar-section">
                <SearchBar placeholder="Search products…" />
              </div>

              <div className="sidebar-divider" />

              <div className="sidebar-section">
                <CategoryFilter />
              </div>

              <div className="sidebar-divider" />

              <div className="sidebar-section">
                <PriceFilter />
              </div>

              <div className="sidebar-divider" />

              {/* Sort (also in sidebar for mobile convenience) */}
              <div className="sidebar-section">
                <p className="filter-label">Sort By</p>
                <div className="sidebar-sort-options">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      className={`sidebar-sort-btn${sortBy === opt.value ? ' active' : ''}`}
                      onClick={() => dispatch(setSortBy(opt.value))}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {hasActiveFilters && (
                <>
                  <div className="sidebar-divider" />
                  <div className="sidebar-section">
                    <button
                      className="btn btn-danger btn-sm btn-full"
                      onClick={() => dispatch(resetFilters())}
                    >
                      🗑 Clear All Filters
                    </button>
                  </div>
                </>
              )}
            </aside>
          </>

          {/* ── Main content ── */}
          <div className="products-main">
            {/* Toolbar */}
            <div className="products-toolbar">
              {/* Mobile filter trigger */}
              <button
                className="btn btn-ghost btn-sm hide-desktop products-filter-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open filters"
              >
                ⚙️ Filters {hasActiveFilters && <span className="filter-dot" />}
              </button>

              {/* Sort (desktop inline) */}
              <div className="toolbar-sort hide-mobile">
                <label htmlFor="sort-select" className="toolbar-sort-label">Sort:</label>
                <select
                  id="sort-select"
                  className="form-select toolbar-sort-select"
                  value={sortBy}
                  onChange={(e) => dispatch(setSortBy(e.target.value))}
                  aria-label="Sort products"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className="toolbar-spacer" />

              {/* Result count */}
              <span className="toolbar-count hide-mobile">
                Showing {pageStart + 1}–{Math.min(pageEnd, filteredProducts.length)} of {filteredProducts.length}
              </span>

              {/* View toggle */}
              <div className="view-toggle">
                <button
                  className={`view-toggle-btn${viewMode === 'grid' ? ' active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  title="Grid view"
                >⊞</button>
                <button
                  className={`view-toggle-btn${viewMode === 'list' ? ' active' : ''}`}
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  title="List view"
                >≡</button>
              </div>
            </div>

            {/* Grid / List */}
            {loading ? (
              <SkeletonGrid count={itemsPerPage} />
            ) : error ? (
              <div className="empty-state">
                <span className="empty-state-icon">⚠️</span>
                <h2>Something went wrong</h2>
                <p>{error}</p>
              </div>
            ) : paginated.length === 0 ? (
              <div className="empty-state animate-fade-in">
                <span className="empty-state-icon">🔍</span>
                <h2>No products found</h2>
                <p>Try adjusting your search or filters to find what you're looking for.</p>
                <button
                  className="btn btn-primary"
                  onClick={() => dispatch(resetFilters())}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'products-grid' : 'products-list'}>
                {paginated.map((product, i) => (
                  <div
                    key={product.id}
                    className="product-anim"
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    <ProductCard product={product} listView={viewMode === 'list'} />
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <nav className="pagination" aria-label="Product pagination">
                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  ‹
                </button>

                {getPageNumbers().map((page, i) =>
                  page === '…' ? (
                    <span key={`ellipsis-${i}`} className="pagination-ellipsis">…</span>
                  ) : (
                    <button
                      key={page}
                      className={`pagination-btn${currentPage === page ? ' active' : ''}`}
                      onClick={() => handlePageChange(page)}
                      aria-label={`Page ${page}`}
                      aria-current={currentPage === page ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  ›
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
