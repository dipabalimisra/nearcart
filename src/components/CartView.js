import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { AVAILABLE_COUPONS } from '../data/mockData';

export default function CartView({ onProceedToPayment, onContinueShopping, onOpenAddressModal }) {
  const {
    cartItems,
    addToCart,
    removeFromCart,
    deleteItem,
    clearCart,
    itemsSubtotal,
    totalSavings,
    totalItemCount,
    deliveryFee,
    handlingFee,
    tipAmount,
    setTipAmount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    couponDiscount,
    grandTotal,
    selectedAddress,
    deliveryInstructions,
    toggleDeliveryInstruction,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput.trim());
    if (res.success) {
      setCouponInput('');
      setCouponMsg(null);
    } else {
      setCouponMsg(res.message);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="nc-cart-empty">
        <div className="nc-empty-icon">🛒</div>
        <h2 className="nc-empty-title">Your cart is empty</h2>
        <p className="nc-empty-sub">
          Stock up on fresh milk, snacks, vegetables, and household cleaning supplies in 10 minutes.
        </p>
        <button
          type="button"
          className="nc-btn-primary nc-browse-btn"
          onClick={onContinueShopping}
        >
          Browse Essentials ⚡
        </button>
      </div>
    );
  }

  const instructionsList = [
    { id: 'door', label: '🚪 Leave at door', desc: 'Rider drops package by the doorstep' },
    { id: 'nobell', label: '🔕 Don\'t ring bell', desc: 'Keep it quiet, baby or pet resting' },
    { id: 'nocall', label: '📵 Avoid calling', desc: 'Only call if building access issue' },
    { id: 'guard', label: '👮 Leave with guard', desc: 'At society main gate reception' },
  ];

  return (
    <div className="nc-cart-view-container">
      {/* Header */}
      <div className="nc-cart-page-header">
        <div>
          <h1 className="nc-cart-page-title">Review Order</h1>
          <p className="nc-cart-page-sub">
            ⚡ Delivering to <strong>{selectedAddress?.type || 'Home'}</strong> in 10-12 minutes
          </p>
        </div>
        <button type="button" className="nc-clear-cart-btn" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="nc-cart-columns">
        {/* Left Column: Items, Instructions, Address */}
        <div className="nc-cart-left-col">
          {/* Delivery Address Card */}
          <div className="nc-card nc-delivery-card">
            <div className="nc-delivery-card-header">
              <div className="nc-delivery-dest">
                <span className="nc-dest-icon">📍</span>
                <div>
                  <div className="nc-dest-type">
                    Delivering to <strong>{selectedAddress?.label || selectedAddress?.type}</strong>
                  </div>
                  <div className="nc-dest-text">{selectedAddress?.details}</div>
                </div>
              </div>
              <button
                type="button"
                className="nc-change-addr-btn"
                onClick={onOpenAddressModal}
              >
                Change
              </button>
            </div>
            <div className="nc-darkstore-pill">
              <span>⚡ Dispatched from NearCart Express Hub #104 (0.8 km away)</span>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="nc-card nc-items-card">
            <div className="nc-card-title">
              <span>Cart Items ({totalItemCount})</span>
              {totalSavings > 0 && (
                <span className="nc-savings-badge">You save ₹{totalSavings}</span>
              )}
            </div>

            <div className="nc-cart-item-list">
              {cartItems.map((item) => (
                <div key={item.id} className="nc-cart-item-row">
                  <div className="nc-item-thumb">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <span>{item.emoji || '📦'}</span>
                    )}
                  </div>

                  <div className="nc-item-info">
                    <div className="nc-item-title">{item.name}</div>
                    <div className="nc-item-unit">{item.unit}</div>
                    <div className="nc-item-pricing">
                      <span className="nc-item-price">₹{item.price}</span>
                      {item.mrp && item.mrp > item.price && (
                        <span className="nc-item-mrp">₹{item.mrp}</span>
                      )}
                    </div>
                  </div>

                  {/* Stepper */}
                  <div className="nc-item-actions">
                    <div className="nc-stepper">
                      <button
                        type="button"
                        className="nc-step-btn"
                        onClick={() => removeFromCart(item.id)}
                      >
                        −
                      </button>
                      <span className="nc-step-qty">{item.qty}</span>
                      <button
                        type="button"
                        className="nc-step-btn"
                        onClick={() => addToCart(item)}
                      >
                        +
                      </button>
                    </div>
                    <div className="nc-item-subtotal">₹{item.price * item.qty}</div>
                    <button
                      type="button"
                      className="nc-delete-btn"
                      onClick={() => deleteItem(item.id)}
                      title="Remove from cart"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Instructions */}
          <div className="nc-card nc-instructions-card">
            <div className="nc-card-title">Delivery Instructions</div>
            <div className="nc-instructions-grid">
              {instructionsList.map((inst) => {
                const isSelected = deliveryInstructions.includes(inst.label);
                return (
                  <button
                    key={inst.id}
                    type="button"
                    className={`nc-inst-chip ${isSelected ? 'active' : ''}`}
                    onClick={() => toggleDeliveryInstruction(inst.label)}
                  >
                    <span className="nc-inst-label">{inst.label}</span>
                    <span className="nc-inst-desc">{inst.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Delivery Partner Tip */}
          <div className="nc-card nc-tip-card">
            <div className="nc-card-title">
              <span>Tip your Delivery Partner</span>
              <span className="nc-tip-sub">100% of tips go directly to the rider</span>
            </div>
            <div className="nc-tip-chips">
              {[0, 10, 20, 30, 50].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`nc-tip-chip ${tipAmount === amt ? 'active' : ''}`}
                  onClick={() => setTipAmount(amt)}
                >
                  {amt === 0 ? 'No Tip' : `₹${amt}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Coupons, Bill Summary & Pay Button */}
        <div className="nc-cart-right-col">
          {/* Coupon Box */}
          <div className="nc-card nc-coupon-card">
            <div className="nc-card-title">Coupons & Offers</div>
            {appliedCoupon ? (
              <div className="nc-applied-coupon">
                <div className="nc-coupon-left">
                  <span className="nc-coupon-tag">🎉 {appliedCoupon.code}</span>
                  <div className="nc-coupon-desc">{appliedCoupon.description}</div>
                </div>
                <button type="button" className="nc-remove-coupon-btn" onClick={removeCoupon}>
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="nc-coupon-form">
                <input
                  type="text"
                  placeholder="Enter coupon code (e.g. QUICK100)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                />
                <button type="submit" className="nc-coupon-apply-btn">
                  Apply
                </button>
              </form>
            )}
            {couponMsg && <div className="nc-coupon-err">{couponMsg}</div>}

            {/* Quick Available Coupons Chips */}
            <div className="nc-available-coupons">
              <span className="nc-avail-title">Available for you:</span>
              <div className="nc-avail-chips">
                {AVAILABLE_COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    className="nc-avail-chip"
                    onClick={() => applyCoupon(c.code)}
                  >
                    <strong>{c.code}</strong> (₹{c.discount} off)
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bill Summary */}
          <div className="nc-card nc-bill-card">
            <div className="nc-card-title">Bill Details</div>

            <div className="nc-bill-row">
              <span>Item Total (MRP)</span>
              <span>₹{itemsSubtotal + totalSavings}</span>
            </div>

            {totalSavings > 0 && (
              <div className="nc-bill-row nc-discount-row">
                <span>Product Discounts</span>
                <span>-₹{totalSavings}</span>
              </div>
            )}

            <div className="nc-bill-row">
              <span>Items Subtotal</span>
              <span>₹{itemsSubtotal}</span>
            </div>

            <div className="nc-bill-row">
              <span>
                Delivery Partner Fee
                {itemsSubtotal < 199 && (
                  <span className="nc-free-hint"> (Free on ₹199+)</span>
                )}
              </span>
              <span className={deliveryFee === 0 ? 'nc-free-tag' : ''}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>

            <div className="nc-bill-row">
              <span>Handling & Packaging Fee</span>
              <span>₹{handlingFee}</span>
            </div>

            {tipAmount > 0 && (
              <div className="nc-bill-row">
                <span>Delivery Partner Tip</span>
                <span>₹{tipAmount}</span>
              </div>
            )}

            {couponDiscount > 0 && (
              <div className="nc-bill-row nc-discount-row">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span>-₹{couponDiscount}</span>
              </div>
            )}

            <div className="nc-bill-divider" />

            <div className="nc-bill-row nc-grand-total">
              <div>
                <div className="nc-grand-label">To Pay</div>
                <div className="nc-tax-label">Inclusive of all taxes</div>
              </div>
              <div className="nc-grand-val">₹{grandTotal}</div>
            </div>

            {/* Savings banner */}
            {totalSavings + couponDiscount > 0 && (
              <div className="nc-total-saved-banner">
                🎉 Congratulations! You saved ₹{totalSavings + couponDiscount} on this order
              </div>
            )}

            {/* Simple Proceed Button */}
            <button
              type="button"
              className="nc-proceed-pay-btn"
              onClick={onProceedToPayment}
            >
              <span>Proceed to Pay</span>
              <span className="nc-btn-price">₹{grandTotal} →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
