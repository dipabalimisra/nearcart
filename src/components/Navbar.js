import React from 'react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';

export default function Navbar({
  searchTerm,
  setSearchTerm,
  onOpenAddressModal,
  activeTab,
  setActiveTab,
  onOpenSupportModal,
}) {
  const { totalItemCount, grandTotal, selectedAddress, deviceMode, setDeviceMode, currentAccount } = useCart();
  const { activeLiveOrder } = useOrders();

  return (
    <header className="nc-navbar">
      <div className="nc-nav-container">
        {/* Brand & Delivery ETA */}
        <div className="nc-brand-row">
          <div className="nc-brand" onClick={() => setActiveTab('home')} role="button" tabIndex={0}>
            <div className="nc-logo-icon">⚡</div>
            <div className="nc-logo-text">
              <span className="nc-logo-near">Near</span>
              <span className="nc-logo-cart">Cart</span>
            </div>
          </div>

          <div className="nc-eta-badge">
            <span className="nc-pulse-dot" />
            <span className="nc-eta-text">10 MINS</span>
          </div>

          {/* Location Picker */}
          <button
            type="button"
            className="nc-location-pill"
            onClick={onOpenAddressModal}
            title="Change Delivery Location"
          >
            <span className="nc-loc-icon">📍</span>
            <div className="nc-loc-content">
              <span className="nc-loc-type">{selectedAddress?.type || 'Home'}</span>
              <span className="nc-loc-detail">
                {selectedAddress?.label || selectedAddress?.details?.slice(0, 24)}...
              </span>
            </div>
            <span className="nc-loc-arrow">▾</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="nc-search-wrapper">
          <span className="nc-search-icon">🔍</span>
          <input
            type="text"
            className="nc-search-input"
            placeholder="Search 'milk', 'chips', 'detergent', 'crocin'..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="nc-search-clear"
              onClick={() => setSearchTerm('')}
            >
              ✕
            </button>
          )}
        </div>

        {/* Right navigation actions */}
        <div className="nc-nav-actions">
          {/* Device Switcher (Website / Mobile App view) */}
          <div className="nc-device-toggle" title="Switch between Full Website and Mobile App frame">
            <button
              type="button"
              className={`nc-device-btn ${deviceMode === 'responsive' ? 'active' : ''}`}
              onClick={() => setDeviceMode('responsive')}
            >
              🖥️ Web
            </button>
            <button
              type="button"
              className={`nc-device-btn ${deviceMode === 'mobile-sim' ? 'active' : ''}`}
              onClick={() => setDeviceMode('mobile-sim')}
            >
              📱 App
            </button>
          </div>

          {/* Customer Service / 24x7 Support Button */}
          <button
            type="button"
            className={`nc-nav-link-btn ${activeTab === 'support' ? 'active' : ''}`}
            onClick={onOpenSupportModal || (() => setActiveTab('support'))}
            title="24/7 Customer Support & Help"
          >
            <span className="nc-btn-icon">🎧</span>
            <span className="nc-btn-label">Support</span>
            <span className="nc-support-badge-dot" />
          </button>

          {/* Account / Profile Button */}
          <button
            type="button"
            className={`nc-nav-link-btn nc-account-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
            title="Manage Accounts & Profile"
          >
            <span className="nc-nav-acc-emoji">{currentAccount?.avatarEmoji || '👤'}</span>
            <span className="nc-btn-label">
              {currentAccount?.name?.split(' ')[0] || 'Account'}
            </span>
          </button>

          {/* Live Order Tracking pill if active */}
          {activeLiveOrder && (
            <button
              type="button"
              className="nc-live-tracking-pill"
              onClick={() => setActiveTab('tracking')}
            >
              <span className="nc-radar-anim" />
              <span>Tracking ({activeLiveOrder.etaMinutes}m)</span>
            </button>
          )}

          {/* Orders Button */}
          <button
            type="button"
            className={`nc-nav-link-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <span className="nc-btn-icon">📦</span>
            <span className="nc-btn-label">Orders</span>
          </button>

          {/* Cart Button */}
          <button
            type="button"
            className={`nc-cart-btn ${totalItemCount > 0 ? 'has-items' : ''}`}
            onClick={() => setActiveTab('cart')}
          >
            <span className="nc-cart-icon">🛒</span>
            {totalItemCount > 0 ? (
              <div className="nc-cart-info">
                <span className="nc-cart-count">{totalItemCount} items</span>
                <span className="nc-cart-total">₹{grandTotal}</span>
              </div>
            ) : (
              <span className="nc-cart-label">Cart</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
