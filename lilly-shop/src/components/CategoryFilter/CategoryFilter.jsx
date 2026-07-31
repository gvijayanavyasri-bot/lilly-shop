import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedCategory } from '../../redux/productSlice';
import './CategoryFilter.css';

/**
 * Category filter — shows chip buttons for each category.
 * "All" chip is always shown first.
 */
const CategoryFilter = () => {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.products.categories);
  const selected = useSelector((state) => state.products.selectedCategory);

  const handleSelect = (cat) => {
    dispatch(setSelectedCategory(cat));
  };

  // Normalise category objects from DummyJSON (can be {slug, name, url} or plain strings)
  const normalised = categories.map((c) =>
    typeof c === 'string' ? { slug: c, name: c } : { slug: c.slug, name: c.name }
  );

  return (
    <div className="category-filter">
      <p className="filter-label">Category</p>
      <div className="category-chips">
        <button
          className={`chip${selected === 'all' ? ' active' : ''}`}
          onClick={() => handleSelect('all')}
        >
          All
        </button>
        {normalised.map((cat) => (
          <button
            key={cat.slug}
            className={`chip${selected === cat.slug ? ' active' : ''}`}
            onClick={() => handleSelect(cat.slug)}
          >
            {cat.name.replace(/-/g, ' ')}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;
