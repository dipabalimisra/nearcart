import React from 'react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';

export default function BottomNav({ activeTab, setActiveTab }) {
  const { totalItemCount, grandTotal } = useCart();
  const { activeLiveOrder } = useOrders();

  const showFloatingCart = totalItemCount > 0 && activeTab !== 'cart' && activeTab !== 'checkout';

  return (
    <>
      {/* Floating Bottom Mini Cart (Zepto / Blinkit style) */}
      {showFloatingCart && (
        <div className="nc-floating-cart-bar">
          <div className="nc-floating-cart-inner" onClick={() => setActiveTab('cart')}>
            <div className="nc-float-left">
              <div className="nc-float-badge">{totalItemCount} items</div>
              <div className="nc-float-total">₹{grandTotal}</div>
            </div>
            <div className="nc-float-right">
              <span>View Cart</span>
              <span className="nc-float-arrow">→</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="nc-bottom-nav">
        <button
          type="button"
          className={`nc-nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <span className="nc-nav-icon">🏠</span>
          <span className="nc-nav-text">Home</span>
        </button>

        <button
          type="button"
          className={`nc-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <span className="nc-nav-icon">🗂️</span>
          <span className="nc-nav-text">Categories</span>
        </button>

        {/* Customer Service Tab */}
        <button
          type="button"
          className={`nc-nav-item ${activeTab === 'support' ? 'active' : ''}`}
          onClick={() => setActiveTab('support')}
        >
          <span className="nc-nav-icon">🎧</span>
          <span className="nc-nav-text">Support</span>
        </button>

        {/* Orders or Live Tracking Tab */}
        {activeLiveOrder ? (
          <button
            type="button"
            className={`nc-nav-item ${activeTab === 'tracking' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracking')}
          >
            <span className="nc-nav-icon nc-pulse-icon">🛵</span>
            <span className="nc-nav-text">Track ({activeLiveOrder.etaMinutes}m)</span>
          </button>
        ) : (
          <button
            type="button"
            className={`nc-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <span className="nc-nav-icon">📦</span>
            <span className="nc-nav-text">Orders</span>
          </button>
        )}

        {/* Account Tab */}
        <button
          type="button"
          className={`nc-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <span className="nc-nav-icon">👤</span>
          <span className="nc-nav-text">Account</span>
        </button>
      </nav>
    </>
  );
}
