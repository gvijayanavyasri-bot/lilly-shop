import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart, selectCartItems, selectCartTotal, selectCartItemCount } from '../../redux/cartSlice';
import { toast } from 'react-toastify';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import './Checkout.css';

const STEPS = ['Cart', 'Details', 'Payment', 'Confirm'];

const PAYMENT_METHODS = [
  { id: 'cod',  label: 'Cash on Delivery', icon: '🤝', desc: 'Pay when your order arrives' },
  { id: 'card', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
  { id: 'upi',  label: 'UPI',              icon: '📱', desc: 'Google Pay, PhonePe, Paytm' },
];

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  paymentMethod: 'cod',
  cardNumber: '',
  cardExpiry: '',
  cardCVV: '',
  upiId: '',
};

const Checkout = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const items     = useSelector(selectCartItems);
  const total     = useSelector(selectCartTotal);
  const itemCount = useSelector(selectCartItemCount);
  const { user }  = useSelector((s) => s.auth);

  const [step, setStep]       = useState(1); // 1=details 2=payment 3=success
  const [form, setForm]       = useState({
    ...initialForm,
    firstName: user?.firstName ?? '',
    lastName:  user?.lastName  ?? '',
    email:     user?.email     ?? '',
  });
  const [touched, setTouched] = useState({});
  const [placing, setPlacing] = useState(false);

  const shipping   = total > 50 ? 0 : 9.99;
  const tax        = total * 0.1;
  const grandTotal = total + shipping + tax;

  /* Redirect to cart if empty */
  if (items.length === 0 && step !== 3) {
    return (
      <div className="container">
        <div className="empty-state">
          <span className="empty-state-icon">🛒</span>
          <h2>Your cart is empty</h2>
          <p>Add products to your cart before checking out.</p>
          <Link to="/products" className="btn btn-primary">Shop Now</Link>
        </div>
      </div>
    );
  }

  /* Validation */
  const validate = (fields = form) => {
    const e = {};
    if (!fields.firstName.trim()) e.firstName = 'Required';
    if (!fields.lastName.trim())  e.lastName  = 'Required';
    if (!fields.email.trim() || !/\S+@\S+\.\S+/.test(fields.email)) e.email = 'Valid email required';
    if (!fields.phone.trim() || !/^\d{10}$/.test(fields.phone.replace(/\s/g, ''))) e.phone = '10-digit phone required';
    if (!fields.address.trim()) e.address = 'Required';
    if (!fields.city.trim())    e.city    = 'Required';
    if (!fields.state.trim())   e.state   = 'Required';
    if (!fields.pincode.trim() || !/^\d{5,6}$/.test(fields.pincode)) e.pincode = 'Valid pincode required';
    if (step >= 2) {
      if (fields.paymentMethod === 'card') {
        if (!fields.cardNumber.replace(/\s/g, '').match(/^\d{16}$/)) e.cardNumber = '16-digit card number';
        if (!fields.cardExpiry.match(/^\d{2}\/\d{2}$/)) e.cardExpiry = 'MM/YY format';
        if (!fields.cardCVV.match(/^\d{3,4}$/)) e.cardCVV = '3-4 digit CVV';
      }
      if (fields.paymentMethod === 'upi') {
        if (!fields.upiId.includes('@')) e.upiId = 'Valid UPI ID (e.g. name@bank)';
      }
    }
    return e;
  };

  const errors  = validate();
  const step1Ok = !['firstName','lastName','email','phone','address','city','state','pincode']
    .some((k) => validate(form)[k]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };
  const handleBlur  = (e) => setTouched((p) => ({ ...p, [e.target.name]: true }));
  const touchAll    = (fields) => setTouched(Object.fromEntries(fields.map((k) => [k, true])));

  const handleNextStep = () => {
    const step1Fields = ['firstName','lastName','email','phone','address','city','state','pincode'];
    touchAll(step1Fields);
    if (!step1Ok) { toast.error('Please fix the errors above.'); return; }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async () => {
    const payFields = form.paymentMethod === 'card'
      ? ['cardNumber','cardExpiry','cardCVV']
      : form.paymentMethod === 'upi' ? ['upiId'] : [];
    if (payFields.length) {
      touchAll(payFields);
      const payErrs = validate();
      if (payFields.some((k) => payErrs[k])) { toast.error('Please fix payment details.'); return; }
    }
    setPlacing(true);
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 1500));
    dispatch(clearCart());
    setPlacing(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* Field helper */
  const Field = ({ name, label, type = 'text', placeholder, half }) => (
    <div className={`form-group${half ? ' form-group--half' : ''}`}>
      <label className="form-label" htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        className={`form-input${touched[name] && errors[name] ? ' input-error' : ''}`}
        placeholder={placeholder}
        value={form[name]}
        onChange={handleChange}
        onBlur={handleBlur}
        autoComplete={name}
      />
      {touched[name] && errors[name] && (
        <span className="field-error">{errors[name]}</span>
      )}
    </div>
  );

  /* ── Step 3: Success ── */
  if (step === 3) {
    const orderId = `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    return (
      <div className="container">
        <div className="checkout-success animate-scale-in">
          <div className="checkout-success-icon">🎉</div>
          <h1>Order Placed Successfully!</h1>
          <p className="checkout-success-sub">
            Thank you for your order, <strong>{form.firstName}</strong>!
            Your order <strong>{orderId}</strong> has been confirmed.
          </p>
          <div className="checkout-success-details">
            <div className="checkout-success-row">
              <span>Delivery Address</span>
              <span>{form.address}, {form.city}, {form.state} — {form.pincode}</span>
            </div>
            <div className="checkout-success-row">
              <span>Payment</span>
              <span>{PAYMENT_METHODS.find((m) => m.id === form.paymentMethod)?.label}</span>
            </div>
            <div className="checkout-success-row">
              <span>Amount Paid</span>
              <span><strong>${grandTotal.toFixed(2)}</strong></span>
            </div>
            <div className="checkout-success-row">
              <span>Estimated Delivery</span>
              <span>3-5 Business Days</span>
            </div>
          </div>
          <div className="checkout-success-actions">
            <Link to="/" className="btn btn-primary btn-lg">Continue Shopping</Link>
            <Link to="/profile" className="btn btn-ghost">View Orders</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <Breadcrumb crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Cart', to: '/cart' },
          { label: 'Checkout' },
        ]} />

        <h1 className="page-title">Checkout</h1>

        {/* Step indicator */}
        <div className="checkout-steps">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`checkout-step${i <= step ? ' done' : ''}${i === step ? ' active' : ''}`}>
                <div className="checkout-step-circle">
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="checkout-step-label">{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`checkout-step-line${i < step ? ' done' : ''}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-layout">
          {/* ── Left: Form ── */}
          <div className="checkout-form-col">

            {/* Step 1 — Customer Details */}
            <div className={`checkout-section${step === 1 ? '' : ' collapsed'}`}>
              <div className="checkout-section-header" onClick={() => step > 1 && setStep(1)}>
                <span className="checkout-section-num">1</span>
                <h2>Customer Details</h2>
                {step > 1 && <span className="checkout-section-edit">✎ Edit</span>}
              </div>

              {step === 1 && (
                <div className="checkout-section-body animate-fade-in">
                  <div className="form-row">
                    <Field name="firstName" label="First Name *" placeholder="John"       half />
                    <Field name="lastName"  label="Last Name *"  placeholder="Doe"        half />
                  </div>
                  <div className="form-row">
                    <Field name="email" label="Email *" type="email" placeholder="john@example.com" half />
                    <Field name="phone" label="Phone *" type="tel" placeholder="9876543210" half />
                  </div>
                  <Field name="address" label="Address *" placeholder="123 Main Street" />
                  <div className="form-row">
                    <Field name="city"    label="City *"    placeholder="Mumbai"    half />
                    <Field name="state"   label="State *"   placeholder="Maharashtra" half />
                  </div>
                  <div className="form-row">
                    <Field name="pincode" label="Pincode *" placeholder="400001" half />
                  </div>

                  <button className="btn btn-primary btn-lg checkout-next-btn" onClick={handleNextStep}>
                    Continue to Payment →
                  </button>
                </div>
              )}
            </div>

            {/* Step 2 — Payment Method */}
            {step >= 2 && (
              <div className="checkout-section">
                <div className="checkout-section-header">
                  <span className="checkout-section-num">2</span>
                  <h2>Payment Method</h2>
                </div>

                <div className="checkout-section-body animate-fade-in">
                  <div className="payment-options">
                    {PAYMENT_METHODS.map((method) => (
                      <label
                        key={method.id}
                        className={`payment-option${form.paymentMethod === method.id ? ' selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={form.paymentMethod === method.id}
                          onChange={handleChange}
                        />
                        <span className="payment-option-icon">{method.icon}</span>
                        <div>
                          <strong>{method.label}</strong>
                          <p>{method.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Card fields */}
                  {form.paymentMethod === 'card' && (
                    <div className="payment-fields animate-fade-in">
                      <Field name="cardNumber" label="Card Number *" placeholder="4111 1111 1111 1111" />
                      <div className="form-row">
                        <Field name="cardExpiry" label="Expiry (MM/YY) *" placeholder="12/27" half />
                        <Field name="cardCVV"    label="CVV *"            placeholder="123"   half />
                      </div>
                    </div>
                  )}

                  {/* UPI field */}
                  {form.paymentMethod === 'upi' && (
                    <div className="payment-fields animate-fade-in">
                      <Field name="upiId" label="UPI ID *" placeholder="yourname@upi" />
                    </div>
                  )}

                  <button
                    className="btn btn-primary btn-lg checkout-next-btn"
                    onClick={handlePlaceOrder}
                    disabled={placing}
                  >
                    {placing ? (
                      <><span className="login-spinner" /> Processing…</>
                    ) : (
                      `🎉 Place Order — $${grandTotal.toFixed(2)}`
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Right: Order Summary ── */}
          <div className="checkout-summary-col">
            <div className="checkout-summary-card">
              <h3 className="checkout-summary-title">Order Summary</h3>

              {/* Item list */}
              <div className="checkout-item-list">
                {items.map((item) => {
                  const disc = (item.price * (1 - item.discountPercentage / 100)).toFixed(2);
                  return (
                    <div key={item.id} className="checkout-item">
                      <img src={item.thumbnail} alt={item.title} className="checkout-item-img" />
                      <div className="checkout-item-info">
                        <p className="checkout-item-name">{item.title}</p>
                        <span className="checkout-item-qty">Qty: {item.quantity}</span>
                      </div>
                      <span className="checkout-item-price">
                        ${(disc * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="checkout-summary-divider" />

              <div className="checkout-summary-rows">
                <div className="checkout-summary-row">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="checkout-summary-row">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-success' : ''}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="checkout-summary-row">
                  <span>Tax (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="checkout-summary-divider" />

              <div className="checkout-summary-total">
                <span>Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
