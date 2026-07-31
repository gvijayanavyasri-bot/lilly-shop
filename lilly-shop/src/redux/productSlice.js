import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Fetch all products
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('https://dummyjson.com/products?limit=100');
      const data = await response.json();
      if (!response.ok) return rejectWithValue('Failed to fetch products');
      return data.products;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch single product by ID
export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`https://dummyjson.com/products/${id}`);
      const data = await response.json();
      if (!response.ok) return rejectWithValue('Product not found');
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch all categories
export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('https://dummyjson.com/products/categories');
      const data = await response.json();
      if (!response.ok) return rejectWithValue('Failed to fetch categories');
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Load recently viewed from localStorage
const loadRecentlyViewed = () => {
  try {
    const data = localStorage.getItem('recentlyViewed');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const initialState = {
  products: [],
  filteredProducts: [],
  selectedProduct: null,
  categories: [],
  loading: false,
  productLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: 'all',
  priceRange: { min: 0, max: 10000 },
  sortBy: 'default',
  currentPage: 1,
  itemsPerPage: 12,
  recentlyViewed: loadRecentlyViewed(),
};

// Helper: apply all filters and sorting
const applyFilters = (state) => {
  let result = [...state.products];

  // Search filter
  if (state.searchQuery.trim()) {
    const q = state.searchQuery.toLowerCase();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }

  // Category filter
  if (state.selectedCategory !== 'all') {
    result = result.filter(
      (p) => p.category === state.selectedCategory
    );
  }

  // Price filter
  result = result.filter(
    (p) => p.price >= state.priceRange.min && p.price <= state.priceRange.max
  );

  // Sorting
  switch (state.sortBy) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      result.sort((a, b) => b.rating - a.rating);
      break;
    case 'name-asc':
      result.sort((a, b) => a.title.localeCompare(b.title));
      break;
    default:
      break;
  }

  state.filteredProducts = result;
  state.currentPage = 1;
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
      applyFilters(state);
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
      applyFilters(state);
    },
    setPriceRange: (state, action) => {
      state.priceRange = action.payload;
      applyFilters(state);
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
      applyFilters(state);
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
    addToRecentlyViewed: (state, action) => {
      const product = action.payload;
      const exists = state.recentlyViewed.find((p) => p.id === product.id);
      if (!exists) {
        // Keep only last 10
        state.recentlyViewed = [product, ...state.recentlyViewed].slice(0, 10);
        localStorage.setItem('recentlyViewed', JSON.stringify(state.recentlyViewed));
      }
    },
    resetFilters: (state) => {
      state.searchQuery = '';
      state.selectedCategory = 'all';
      state.priceRange = { min: 0, max: 10000 };
      state.sortBy = 'default';
      state.filteredProducts = [...state.products];
      state.currentPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchProducts
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
        state.filteredProducts = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchProductById
      .addCase(fetchProductById.pending, (state) => {
        state.productLoading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.productLoading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.productLoading = false;
        state.error = action.payload;
      })
      // fetchCategories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  setPriceRange,
  setSortBy,
  setCurrentPage,
  clearSelectedProduct,
  addToRecentlyViewed,
  resetFilters,
} = productSlice.actions;

export default productSlice.reducer;
