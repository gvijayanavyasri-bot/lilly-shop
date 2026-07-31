import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchQuery } from '../../redux/productSlice';
import './SearchBar.css';

/**
 * Standalone search bar with debounced dispatch.
 * Used on the Products page alongside filters.
 */
const SearchBar = ({ placeholder = 'Search products...' }) => {
  const dispatch = useDispatch();
  const searchQuery = useSelector((state) => state.products.searchQuery);
  const [value, setValue] = useState(searchQuery);
  const debounceRef = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    setValue(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      dispatch(setSearchQuery(val));
    }, 350);
  };

  const handleClear = () => {
    setValue('');
    dispatch(setSearchQuery(''));
  };

  return (
    <div className="searchbar">
      <span className="searchbar-icon">🔍</span>
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="searchbar-input"
        aria-label="Search products"
      />
      {value && (
        <button className="searchbar-clear" onClick={handleClear} aria-label="Clear search">
          ✕
        </button>
      )}
    </div>
  );
};

export default SearchBar;
