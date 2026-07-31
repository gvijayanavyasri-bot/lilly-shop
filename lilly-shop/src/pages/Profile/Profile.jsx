import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateProfile, logout } from '../../redux/authSlice';
import { selectCartItemCount } from '../../redux/cartSlice';
import { selectWishlistCount } from '../../redux/wishlistSlice';
import { toast } from 'react-toastify';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import './Profile.css';

const TABS = ['Overview', 'Edit Profile', 'Orders'];

const Profile = () => {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const { user }    = useSelector((s) => s.auth);
  const cartCount   = useSelector(selectCartItemCount);
  const wishCount   = useSelector(selectWishlistCount);

  const [activeTab, setActiveTab] = useState('Overview');
  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName:  user?.lastName  ?? '',
    email:     user?.email     ?? '',
    phone:     user?.phone     ?? '',
    birthDate: user?.birthDate ?? '',
    address:   user?.address?.address ?? '',
    city:      user?.address?.city    ?? '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    dispatch(updateProfile(form));
    setSaving(false);
    toast.success('Profile updated successfully!', { icon: '✅' });
    setActiveTab('Overview');
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out');
    navigate('/login');
  };

  /* Mock order history */
  const mockOrders = [
    { id: 'ORD-A3K9X', date: '2024-12-10', status: 'Delivered', total: 142.50, items: 3 },
    { id: 'ORD-B7M2Z', date: '2024-11-28', status: 'Processing', total: 89.99, items: 2 },
    { id: 'ORD-C1P4W', date: '2024-11-14', status: 'Shipped', total: 214.00, items: 5 },
  ];

  const statusColor = { Delivered: 'badge-success', Processing: 'badge-warning', Shipped: 'badge-info' };

  return (
    <div className="profile-page">
      <div className="container">
        <Breadcrumb crumbs={[{ label: 'Home', to: '/' }, { label: 'My Profile' }]} />

        <div className="profile-layout">
          {/* ── Sidebar ── */}
          <aside className="profile-sidebar">
            {/* Avatar card */}
            <div className="profile-avatar-card">
              <div className="profile-avatar">
                {user?.image
                  ? <img src={user.image} alt={user.firstName} />
                  : <span>{user?.firstName?.[0]}{user?.lastName?.[0]}</span>}
              </div>
              <h2 className="profile-name">{user?.firstName} {user?.lastName}</h2>
              <p className="profile-username">@{user?.username}</p>
              <p className="profile-email">{user?.email}</p>
            </div>

            {/* Quick stats */}
            <div className="profile-stats">
              {[
                { label: 'Cart Items',  value: cartCount, icon: '🛒' },
                { label: 'Wishlist',    value: wishCount, icon: '❤️' },
                { label: 'Orders',      value: mockOrders.length, icon: '📦' },
              ].map((s) => (
                <div key={s.label} className="profile-stat">
                  <span className="profile-stat-icon">{s.icon}</span>
                  <span className="profile-stat-value">{s.value}</span>
                  <span className="profile-stat-label">{s.label}</span>
                </div>
              ))}
            </div>

            {/* Nav */}
            <nav className="profile-nav">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  className={`profile-nav-btn${activeTab === tab ? ' active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === 'Overview' && '👤 '}
                  {tab === 'Edit Profile' && '✏️ '}
                  {tab === 'Orders' && '📦 '}
                  {tab}
                </button>
              ))}
            </nav>

            <button className="btn btn-danger btn-full profile-logout-btn" onClick={handleLogout}>
              🚪 Sign Out
            </button>
          </aside>

          {/* ── Main content ── */}
          <div className="profile-main">

            {/* ── Overview tab ── */}
            {activeTab === 'Overview' && (
              <div className="animate-fade-in">
                <h2 className="profile-section-title">Account Overview</h2>
                <div className="profile-info-grid">
                  {[
                    { label: 'First Name',  value: user?.firstName },
                    { label: 'Last Name',   value: user?.lastName },
                    { label: 'Email',       value: user?.email },
                    { label: 'Phone',       value: user?.phone || '—' },
                    { label: 'Username',    value: user?.username },
                    { label: 'Birth Date',  value: user?.birthDate || '—' },
                    { label: 'Gender',      value: user?.gender || '—' },
                    { label: 'City',        value: user?.address?.city || '—' },
                    { label: 'State',       value: user?.address?.state || '—' },
                    { label: 'Country',     value: user?.address?.country || '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="profile-info-field">
                      <span className="profile-info-label">{label}</span>
                      <span className="profile-info-value">{value}</span>
                    </div>
                  ))}
                </div>

                <div className="profile-quick-links">
                  <h3>Quick Actions</h3>
                  <div className="profile-quick-grid">
                    {[
                      { label: 'My Cart',    to: '/cart',     icon: '🛒' },
                      { label: 'Wishlist',   to: '/wishlist', icon: '❤️' },
                      { label: 'Checkout',   to: '/checkout', icon: '💳' },
                      { label: 'Shop Now',   to: '/products', icon: '🛍️' },
                    ].map((link) => (
                      <a key={link.label} href={link.to} className="profile-quick-card">
                        <span className="profile-quick-icon">{link.icon}</span>
                        <span>{link.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Edit Profile tab ── */}
            {activeTab === 'Edit Profile' && (
              <div className="animate-fade-in">
                <h2 className="profile-section-title">Edit Profile</h2>
                <form className="profile-edit-form" onSubmit={handleSave}>
                  <div className="profile-form-grid">
                    {[
                      { name: 'firstName', label: 'First Name',  type: 'text' },
                      { name: 'lastName',  label: 'Last Name',   type: 'text' },
                      { name: 'email',     label: 'Email',       type: 'email' },
                      { name: 'phone',     label: 'Phone',       type: 'tel' },
                      { name: 'birthDate', label: 'Birth Date',  type: 'date' },
                      { name: 'city',      label: 'City',        type: 'text' },
                    ].map(({ name, label, type }) => (
                      <div key={name} className="form-group">
                        <label className="form-label" htmlFor={name}>{label}</label>
                        <input
                          id={name}
                          name={name}
                          type={type}
                          className="form-input"
                          value={form[name]}
                          onChange={handleChange}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="address">Address</label>
                    <textarea
                      id="address"
                      name="address"
                      className="form-input"
                      rows={3}
                      value={form.address}
                      onChange={handleChange}
                      style={{ resize: 'vertical' }}
                    />
                  </div>

                  <div className="profile-form-actions">
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? '⏳ Saving…' : '✅ Save Changes'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setActiveTab('Overview')}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ── Orders tab ── */}
            {activeTab === 'Orders' && (
              <div className="animate-fade-in">
                <h2 className="profile-section-title">Order History</h2>
                <div className="orders-list">
                  {mockOrders.map((order) => (
                    <div key={order.id} className="order-card">
                      <div className="order-card-header">
                        <div>
                          <strong className="order-id">{order.id}</strong>
                          <span className="order-date">
                            {new Date(order.date).toLocaleDateString('en-US', {
                              year: 'numeric', month: 'short', day: 'numeric',
                            })}
                          </span>
                        </div>
                        <span className={`badge ${statusColor[order.status]}`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="order-card-body">
                        <span>{order.items} item{order.items !== 1 ? 's' : ''}</span>
                        <strong className="order-total">${order.total.toFixed(2)}</strong>
                      </div>
                      <div className="order-card-actions">
                        <button className="btn btn-ghost btn-sm">View Details</button>
                        {order.status === 'Delivered' && (
                          <button className="btn btn-secondary btn-sm">Reorder</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
