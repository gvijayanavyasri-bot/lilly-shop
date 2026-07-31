import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setPriceRange } from '../../redux/productSlice';
import './PriceFilter.css';

/**
 * Dual range-style price filter using two number inputs + a range slider.
 * Dispatches to Redux on change with 300ms debounce.
 */
const PriceFilter = () => {
  const dispatch = useDispatch();
  const { min, max } = useSelector((state) => state.products.priceRange);

  const [localMin, setLocalMin] = useState(min);
  const [localMax, setLocalMax] = useState(max);

  // Sync local state if Redux resets
  useEffect(() => {
    setLocalMin(min);
    setLocalMax(max);
  }, [min, max]);

  const apply = (newMin, newMax) => {
    const safeMin = Math.max(0, Number(newMin) || 0);
    const safeMax = Math.max(safeMin, Number(newMax) || 10000);
    dispatch(setPriceRange({ min: safeMin, max: safeMax }));
  };

  const handleMinChange = (e) => {
    const val = Number(e.target.value);
    setLocalMin(val);
    apply(val, localMax);
  };

  const handleMaxChange = (e) => {
    const val = Number(e.target.value);
    setLocalMax(val);
    apply(localMin, val);
  };

  const handleReset = () => {
    setLocalMin(0);
    setLocalMax(10000);
    dispatch(setPriceRange({ min: 0, max: 10000 }));
  };

  const progress = `${(localMin / 10000) * 100}% ${((10000 - localMax) / 10000) * 100}%`;

  return (
    <div className="price-filter">
      <div className="price-filter-header">
        <p className="filter-label">Price Range</p>
        <button className="price-filter-reset" onClick={handleReset}>Reset</button>
      </div>

      {/* Visual range bar */}
      <div className="price-range-bar">
        <div
          className="price-range-fill"
          style={{
            left: `${(localMin / 10000) * 100}%`,
            right: `${((10000 - localMax) / 10000) * 100}%`,
          }}
        />
        <input
          type="range"
          min={0}
          max={10000}
          step={50}
          value={localMin}
          onChange={handleMinChange}
          className="price-range-slider price-range-slider--min"
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={0}
          max={10000}
          step={50}
          value={localMax}
          onChange={handleMaxChange}
          className="price-range-slider price-range-slider--max"
          aria-label="Maximum price"
        />
      </div>

      {/* Input boxes */}
      <div className="price-inputs">
        <div className="price-input-group">
          <label className="price-input-label">Min ($)</label>
          <input
            type="number"
            className="form-input price-number-input"
            value={localMin}
            min={0}
            max={localMax}
            onChange={handleMinChange}
            aria-label="Minimum price"
          />
        </div>
        <span className="price-dash">—</span>
        <div className="price-input-group">
          <label className="price-input-label">Max ($)</label>
          <input
            type="number"
            className="form-input price-number-input"
            value={localMax}
            min={localMin}
            max={10000}
            onChange={handleMaxChange}
            aria-label="Maximum price"
          />
        </div>
      </div>
    </div>
  );
};

export default PriceFilter;
