import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { loginUser, clearError } from '../../redux/authSlice';
import { toast } from 'react-toastify';
import './Login.css';

/**
 * Login page — uses DummyJSON auth API.
 * Test credentials: username: emilys  password: emilyspass
 */
const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});

  const from = location.state?.from?.pathname || '/';

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  // Clear Redux error on unmount
  useEffect(() => () => dispatch(clearError()), [dispatch]);

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = 'Username is required';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 4) errs.password = 'Minimum 4 characters';
    return errs;
  };

  const errors = validate();
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ username: true, password: true });
    if (!isValid) return;

    const result = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.firstName}! 🎉`);
      navigate(from, { replace: true });
    } else {
      toast.error(result.payload || 'Login failed. Please try again.');
    }
  };

  const fillDemo = () => {
    setForm({ username: 'emilys', password: 'emilyspass' });
    setTouched({});
  };

  return (
    <div className="login-page">
      {/* Left panel — branding */}
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-brand">
            <span className="login-brand-icon">🛍️</span>
            <span className="login-brand-name">
              Lilly<span>Shop</span>
            </span>
          </div>
          <h1 className="login-tagline">Shop Smarter,<br />Live Better.</h1>
          <p className="login-sub">
            Millions of products at your fingertips. Sign in to start shopping.
          </p>
          <div className="login-features">
            {[
              { icon: '🚀', text: 'Fast & free delivery' },
              { icon: '🔒', text: 'Secure payments' },
              { icon: '↩️', text: 'Easy returns' },
              { icon: '🎁', text: 'Exclusive deals' },
            ].map((f) => (
              <div key={f.text} className="login-feature-item">
                <span>{f.icon}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="login-right">
        <div className="login-card animate-scale-in">
          <div className="login-card-header">
            <h2>Sign In</h2>
            <p>Welcome back! Please enter your details.</p>
          </div>

          {/* Demo credentials hint */}
          <div className="login-demo-hint">
            <span>🧪 Demo:</span>
            <code>emilys / emilyspass</code>
            <button className="login-demo-fill" onClick={fillDemo} type="button">
              Autofill
            </button>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {/* Username */}
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <div className="input-icon-wrap">
                <span className="input-icon">👤</span>
                <input
                  id="username"
                  name="username"
                  type="text"
                  className={`form-input${touched.username && errors.username ? ' input-error' : ''}`}
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="username"
                  autoFocus
                  aria-describedby="username-error"
                />
              </div>
              {touched.username && errors.username && (
                <span className="field-error" id="username-error" role="alert">
                  {errors.username}
                </span>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-icon-wrap">
                <span className="input-icon">🔒</span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input${touched.password && errors.password ? ' input-error' : ''}`}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  autoComplete="current-password"
                  aria-describedby="password-error"
                />
                <button
                  type="button"
                  className="input-toggle-pw"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {touched.password && errors.password && (
                <span className="field-error" id="password-error" role="alert">
                  {errors.password}
                </span>
              )}
            </div>

            {/* API error */}
            {error && (
              <div className="login-api-error" role="alert">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="login-spinner" />
                  Signing in…
                </>
              ) : (
                'Sign In →'
              )}
            </button>
          </form>

          <p className="login-footer-note">
            By signing in, you agree to our{' '}
            <a href="#">Terms of Service</a> and{' '}
            <a href="#">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
