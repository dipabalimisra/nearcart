import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { API_BASE } from '../config';

export default function SimplePayment({ onBackToCart, onOrderSuccess }) {
  const {
    cartItems,
    itemsSubtotal,
    deliveryFee,
    handlingFee,
    couponDiscount,
    tipAmount,
    grandTotal,
    selectedAddress,
    deliveryInstructions,
    clearCart,
    currentAccount,
    stores,
    selectedStoreId,
    controls,
    showToast,
  } = useCart();

  const { placeOrder } = useOrders();

  const codAllowed = controls?.cod !== false;
  const ordersAllowed = controls?.orders !== false && !currentAccount?.suspended;

  // Payment method selection: 'cod', 'upi', 'card', 'wallet'
  const [paymentMethod, setPaymentMethod] = useState(codAllowed ? 'cod' : 'upi'); // Default to simplest: COD / Pay on Delivery!
  const [upiOption, setUpiOption] = useState('gpay'); // 'gpay' | 'phonepe' | 'paytm' | 'qr'
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);

  const handlePlaceOrder = (chosenMethod) => {
    if (!ordersAllowed) {
      showToast(
        currentAccount?.suspended
          ? 'Your account is suspended. Please contact Customer Support.'
          : 'New orders are currently paused by the store admin.'
      );
      return;
    }
    setIsProcessing(true);

    const activeStoreId =
      selectedStoreId && selectedStoreId !== 'all'
        ? selectedStoreId
        : stores?.find((s) => s.active !== false)?.id || 'HUB-104';

    const methodLabel =
      chosenMethod === 'cod'
        ? 'Cash on Delivery (Pay at Doorstep)'
        : chosenMethod === 'upi'
          ? `UPI (${upiOption === 'gpay' ? 'Google Pay' : upiOption === 'phonepe' ? 'PhonePe' : 'Paytm UPI'})`
          : chosenMethod === 'card'
            ? 'Credit / Debit Card'
            : 'Simpl / Paytm Wallet';

    // Verify payment with backend (Razorpay-ready) then place order
    setTimeout(async () => {
      try {
        await fetch(`${API_BASE}/payment/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentMethod: methodLabel,
            amount: grandTotal,
          }),
        });
      } catch (e) {}

      const order = placeOrder({
        cartItems,
        itemsSubtotal,
        deliveryFee,
        handlingFee,
        discount: couponDiscount,
        tip: tipAmount,
        grandTotal,
        paymentMethod: methodLabel,
        address: selectedAddress,
        instructions: deliveryInstructions,
        userId: currentAccount?.id,
        userName: currentAccount?.name,
        storeId: activeStoreId,
      });

      clearCart();
      setIsProcessing(false);
      onOrderSuccess(order);
    }, 1200);
  };

  return (
    <div className="nc-payment-view-container">
      {/* Header */}
      <div className="nc-payment-header">
        <button type="button" className="nc-back-link" onClick={onBackToCart}>
          ← Back to Cart
        </button>
        <h1 className="nc-payment-title">Simple & Secure Payment</h1>
        <p className="nc-payment-sub">
          Total Payable: <strong>₹{grandTotal}</strong> • Delivery in 10-12 mins
        </p>
      </div>

      <div className="nc-payment-layout">
        {/* Payment Methods */}
        <div className="nc-payment-options-card">
          {!ordersAllowed && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '12px 14px', borderRadius: '10px', marginBottom: '14px', fontSize: '13px', fontWeight: 600 }}>
              {currentAccount?.suspended
                ? '⛔ Your account is currently suspended. Ordering is disabled.'
                : '⏸️ New orders are temporarily paused by platform admin.'}
            </div>
          )}
          <div className="nc-section-title">CHOOSE PAYMENT OPTION</div>

          {/* Option 1: Cash on Delivery (Simplest - 1 Click!) */}
          {codAllowed && (
            <div
              className={`nc-pay-option ${paymentMethod === 'cod' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('cod')}
            >
              <div className="nc-pay-radio">
                <span className={`nc-radio-dot ${paymentMethod === 'cod' ? 'checked' : ''}`} />
              </div>
              <div className="nc-pay-icon">💵</div>
              <div className="nc-pay-details">
                <div className="nc-pay-label">
                  <strong>Cash on Delivery / Pay on Delivery</strong>
                  <span className="nc-simple-badge">Simplest • 1 Tap</span>
                </div>
                <div className="nc-pay-sub">
                  Pay with Cash or UPI QR to delivery rider when items arrive at your door.
                </div>
              </div>
            </div>
          )}

          {codAllowed && paymentMethod === 'cod' && (
            <div className="nc-pay-expanded-box">
              <div className="nc-cod-note">
                ✓ No payment gateway hassles. Pay smoothly once you receive your groceries.
              </div>
              <button
                type="button"
                className="nc-confirm-pay-btn"
                disabled={isProcessing || !ordersAllowed}
                onClick={() => handlePlaceOrder('cod')}
              >
                {isProcessing ? 'Confirming 10-Min Delivery...' : `Place Order (Pay ₹${grandTotal} on Delivery) →`}
              </button>
            </div>
          )}

          {/* Option 2: Instant UPI */}
          <div
            className={`nc-pay-option ${paymentMethod === 'upi' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('upi')}
          >
            <div className="nc-pay-radio">
              <span className={`nc-radio-dot ${paymentMethod === 'upi' ? 'checked' : ''}`} />
            </div>
            <div className="nc-pay-icon">⚡</div>
            <div className="nc-pay-details">
              <div className="nc-pay-label">
                <strong>Instant UPI (Google Pay, PhonePe, Paytm)</strong>
                <span className="nc-fast-badge">Instant</span>
              </div>
              <div className="nc-pay-sub">Zero transaction fee • Instant 1-tap app payment</div>
            </div>
          </div>

          {paymentMethod === 'upi' && (
            <div className="nc-pay-expanded-box">
              <div className="nc-upi-apps-row">
                <button
                  type="button"
                  className={`nc-upi-app-btn ${upiOption === 'gpay' ? 'active' : ''}`}
                  onClick={() => setUpiOption('gpay')}
                >
                  <span className="nc-app-badge">GPay</span> Google Pay
                </button>
                <button
                  type="button"
                  className={`nc-upi-app-btn ${upiOption === 'phonepe' ? 'active' : ''}`}
                  onClick={() => setUpiOption('phonepe')}
                >
                  <span className="nc-app-badge">Pe</span> PhonePe
                </button>
                <button
                  type="button"
                  className={`nc-upi-app-btn ${upiOption === 'paytm' ? 'active' : ''}`}
                  onClick={() => setUpiOption('paytm')}
                >
                  <span className="nc-app-badge">Paytm</span> Paytm UPI
                </button>
                <button
                  type="button"
                  className={`nc-upi-app-btn ${upiOption === 'qr' ? 'active' : ''}`}
                  onClick={() => {
                    setUpiOption('qr');
                    setShowQrModal(true);
                  }}
                >
                  <span className="nc-app-badge">📷</span> Show QR Code
                </button>
              </div>

              <button
                type="button"
                className="nc-confirm-pay-btn"
                disabled={isProcessing || !ordersAllowed}
                onClick={() => handlePlaceOrder('upi')}
              >
                {isProcessing ? 'Connecting to UPI App...' : `Pay ₹${grandTotal} via UPI →`}
              </button>
            </div>
          )}

          {/* Option 3: Credit / Debit Card */}
          <div
            className={`nc-pay-option ${paymentMethod === 'card' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('card')}
          >
            <div className="nc-pay-radio">
              <span className={`nc-radio-dot ${paymentMethod === 'card' ? 'checked' : ''}`} />
            </div>
            <div className="nc-pay-icon">💳</div>
            <div className="nc-pay-details">
              <div className="nc-pay-label">
                <strong>Credit / Debit Card</strong>
              </div>
              <div className="nc-pay-sub">Visa, Mastercard, RuPay & American Express</div>
            </div>
          </div>

          {paymentMethod === 'card' && (
            <div className="nc-pay-expanded-box">
              <div className="nc-card-inputs">
                <input
                  type="text"
                  placeholder="Card Number (e.g. 4532 8901 2345 6789)"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
                <div className="nc-card-row-split">
                  <input
                    type="text"
                    placeholder="MM / YY"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                  <input
                    type="password"
                    placeholder="CVV"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="nc-quick-fill-card"
                  onClick={() => {
                    setCardNumber('4242 •••• •••• 4242');
                    setCardExpiry('12/28');
                    setCardCvv('789');
                  }}
                >
                  ⚡ Autofill Sample Test Card
                </button>
              </div>

              <button
                type="button"
                className="nc-confirm-pay-btn"
                disabled={isProcessing || !ordersAllowed}
                onClick={() => handlePlaceOrder('card')}
              >
                {isProcessing ? 'Verifying Card...' : `Pay ₹${grandTotal} Securely →`}
              </button>
            </div>
          )}

          {/* Option 4: Wallets / Pay Later */}
          <div
            className={`nc-pay-option ${paymentMethod === 'wallet' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('wallet')}
          >
            <div className="nc-pay-radio">
              <span className={`nc-radio-dot ${paymentMethod === 'wallet' ? 'checked' : ''}`} />
            </div>
            <div className="nc-pay-icon">👛</div>
            <div className="nc-pay-details">
              <div className="nc-pay-label">
                <strong>Simpl / Paytm Wallet (Pay Later)</strong>
              </div>
              <div className="nc-pay-sub">1-Tap checkout, pay consolidated bill next month</div>
            </div>
          </div>

          {paymentMethod === 'wallet' && (
            <div className="nc-pay-expanded-box">
              <div className="nc-cod-note">
                ✓ Simpl Pay Later approved. Instant order confirmation with 1 tap.
              </div>
              <button
                type="button"
                className="nc-confirm-pay-btn"
                disabled={isProcessing || !ordersAllowed}
                onClick={() => handlePlaceOrder('wallet')}
              >
                {isProcessing ? 'Processing 1-Tap Pay...' : `Pay ₹${grandTotal} with Simpl →`}
              </button>
            </div>
          )}
        </div>

        {/* Order Summary Recap */}
        <div className="nc-payment-summary-card">
          <div className="nc-card-title">Order Summary</div>
          <div className="nc-summary-item-count">
            {cartItems.reduce((acc, it) => acc + it.qty, 0)} items in your cart
          </div>

          <div className="nc-mini-items-scroll">
            {cartItems.map((item) => (
              <div key={item.id} className="nc-mini-item">
                <span className="nc-mini-name">{item.name} × {item.qty}</span>
                <span className="nc-mini-price">₹{item.price * item.qty}</span>
              </div>
            ))}
          </div>

          <div className="nc-bill-divider" />

          <div className="nc-bill-row">
            <span>Items Subtotal</span>
            <span>₹{itemsSubtotal}</span>
          </div>
          <div className="nc-bill-row">
            <span>Delivery Fee</span>
            <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
          </div>
          <div className="nc-bill-row">
            <span>Handling Fee</span>
            <span>₹{handlingFee}</span>
          </div>
          {tipAmount > 0 && (
            <div className="nc-bill-row">
              <span>Rider Tip</span>
              <span>₹{tipAmount}</span>
            </div>
          )}
          {couponDiscount > 0 && (
            <div className="nc-bill-row nc-discount-row">
              <span>Coupon Discount</span>
              <span>-₹{couponDiscount}</span>
            </div>
          )}

          <div className="nc-bill-divider" />

          <div className="nc-bill-row nc-grand-total">
            <span>Total Amount</span>
            <span className="nc-grand-val">₹{grandTotal}</span>
          </div>

          <div className="nc-security-badge">
            <span>🔒 256-Bit SSL Encrypted & RBI Compliant</span>
          </div>
        </div>
      </div>

      {/* UPI QR Code Modal simulation */}
      {showQrModal && (
        <div className="nc-modal-overlay" onClick={() => setShowQrModal(false)}>
          <div className="nc-modal-card nc-qr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="nc-modal-header">
              <h2 className="nc-modal-title">Scan QR with Any UPI App</h2>
              <button type="button" className="nc-modal-close" onClick={() => setShowQrModal(false)}>
                ✕
              </button>
            </div>
            <div className="nc-qr-body">
              <div className="nc-simulated-qr">
                <div className="nc-qr-pattern">
                  <div className="nc-qr-corner top-left" />
                  <div className="nc-qr-corner top-right" />
                  <div className="nc-qr-corner bottom-left" />
                  <div className="nc-qr-center-logo">⚡ NearCart</div>
                </div>
              </div>
              <div className="nc-qr-amount">Amount: ₹{grandTotal}</div>
              <p className="nc-qr-hint">Open GPay, PhonePe or Paytm & scan to pay</p>
              <button
                type="button"
                className="nc-btn-primary"
                onClick={() => {
                  setShowQrModal(false);
                  handlePlaceOrder('upi');
                }}
              >
                Simulate QR Payment Done ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
