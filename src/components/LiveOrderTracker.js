import React, { useState } from 'react';
import { useOrders } from '../context/OrderContext';
import LiveTrackingMap from './LiveTrackingMap';

export default function LiveOrderTracker({ onContinueShopping, onViewAllOrders }) {
  const { activeLiveOrder, cancelActiveOrder, setOrderStage } = useOrders();
  const [showCallToast, setShowCallToast] = useState(false);
  const [activeTrackingView, setActiveTrackingView] = useState('map'); // 'map' | 'timeline'

  if (!activeLiveOrder) {
    return (
      <div className="nc-no-active-order">
        <div className="nc-empty-icon">🛵</div>
        <h2>No Active Delivery In Progress</h2>
        <p>All your household essentials will be tracked here live in 10 minutes.</p>
        <button type="button" className="nc-btn-primary" onClick={onContinueShopping}>
          Order Essentials Now
        </button>
      </div>
    );
  }

  const stages = [
    { num: 1, title: 'Order Confirmed', sub: 'Dark store accepted your order' },
    { num: 2, title: 'Packed at Dark Store', sub: 'Quality checked & packed safely' },
    { num: 3, title: 'Delivery Partner Assigned', sub: `${activeLiveOrder.riderName} (${activeLiveOrder.riderRating}★)` },
    { num: 4, title: 'Out for Delivery', sub: 'Rider speeding on GPS map towards your doorstep' },
    { num: 5, title: 'Delivered', sub: 'Enjoy your fresh household items!' },
  ];

  const currentStage = activeLiveOrder.stage || 1;
  const isDelivered = activeLiveOrder.status === 'Delivered';
  const isOutForDelivery = currentStage === 4;

  const handleCallRider = () => {
    setShowCallToast(true);
    setTimeout(() => setShowCallToast(false), 3200);
  };

  const storePrompts = activeLiveOrder.storePrompts || [];
  const latestPrompt = activeLiveOrder.currentPrompt || storePrompts[0];

  return (
    <div className="nc-tracker-container">
      {/* Top Hero Status Banner */}
      <div className={`nc-tracker-hero ${isDelivered ? 'delivered' : ''}`}>
        <div className="nc-tracker-hero-top">
          <div className="nc-tracker-eta-badge">
            {isDelivered ? '🎉 ORDER DELIVERED' : `⚡ ARRIVING IN ${activeLiveOrder.etaMinutes} MINS`}
          </div>

          <div className="nc-view-toggle-chips">
            <button
              type="button"
              className={`nc-view-chip ${activeTrackingView === 'map' ? 'active' : ''}`}
              onClick={() => setActiveTrackingView('map')}
            >
              🗺️ Live Map Track
            </button>
            <button
              type="button"
              className={`nc-view-chip ${activeTrackingView === 'timeline' ? 'active' : ''}`}
              onClick={() => setActiveTrackingView('timeline')}
            >
              📋 Step Timeline
            </button>
          </div>
        </div>

        <h1 className="nc-tracker-headline">
          {isDelivered
            ? 'Your essentials have been delivered!'
            : isOutForDelivery
            ? 'Rider is OUT FOR DELIVERY on live map!'
            : 'Order is being prepared at Indiranagar Dark Store'}
        </h1>
        <p className="nc-tracker-sub">
          Order ID: <strong>{activeLiveOrder.id}</strong> • Dispatched from {activeLiveOrder.darkStore}
        </p>

        {/* Live Store Prompt Banner Alert */}
        {latestPrompt && (
          <div className="nc-store-prompt-alert-banner">
            <div className="nc-prompt-icon-col">
              <span className="nc-prompt-pulse-halo" />
              <span className="nc-prompt-icon">{latestPrompt.icon || '🏬'}</span>
            </div>
            <div className="nc-prompt-content-col">
              <div className="nc-prompt-header-row">
                <span className="nc-prompt-tag">{latestPrompt.tag || 'STORE PROMPT'}</span>
                <span className="nc-prompt-sender">From: {latestPrompt.sender}</span>
              </div>
              <div className="nc-prompt-message">"{latestPrompt.message}"</div>
            </div>
          </div>
        )}
      </div>

      {/* Main Tracking View: Interactive Map OR Timeline View */}
      {activeTrackingView === 'map' ? (
        <div className="nc-live-map-section-wrapper">
          <div className="nc-section-title-row">
            <div>
              <h2 className="nc-section-title-text">
                {isOutForDelivery
                  ? '🛵 Live GPS Rider Tracking on Street Map'
                  : '📍 Live Delivery Route Preview'}
              </h2>
              <p className="nc-section-title-sub">
                {isOutForDelivery
                  ? 'Real-time telemetry updated every second. Track delivery scooter moving to your door.'
                  : 'Rider will depart Indiranagar Dark Store #104 once packed.'}
              </p>
            </div>
          </div>

          {/* Interactive Live SVG Map */}
          <LiveTrackingMap
            order={activeLiveOrder}
            isOutForDelivery={isOutForDelivery}
            onCallRider={handleCallRider}
          />
        </div>
      ) : null}

      <div className="nc-tracker-grid">
        {/* Left Column: Progress Timeline & Store Dispatch Feed */}
        <div className="nc-tracker-left">
          {/* Rider Details Card */}
          <div className="nc-card nc-rider-card">
            <div className="nc-rider-avatar">
              <span>👨‍🦱</span>
            </div>
            <div className="nc-rider-info">
              <div className="nc-rider-name">
                {activeLiveOrder.riderName}
                <span className="nc-rider-star">★ {activeLiveOrder.riderRating}</span>
              </div>
              <div className="nc-rider-vehicle">{activeLiveOrder.riderVehicle}</div>
              <div className="nc-rider-vaccinated">✓ 100% Vaccinated • Verified NearCart Partner</div>
            </div>
            <button
              type="button"
              className="nc-call-rider-btn"
              onClick={handleCallRider}
            >
              📞 Call Rider
            </button>
          </div>

          {showCallToast && (
            <div className="nc-call-toast">
              Connecting secure masked call to {activeLiveOrder.riderName} ({activeLiveOrder.riderPhone})...
            </div>
          )}

          {/* Stepper Timeline */}
          <div className="nc-card nc-stepper-card">
            <div className="nc-card-title">Live Status Updates</div>
            <div className="nc-timeline">
              {stages.map((st) => {
                const isPassed = currentStage > st.num;
                const isCurrent = currentStage === st.num;
                return (
                  <div
                    key={st.num}
                    className={`nc-timeline-item ${isPassed ? 'completed' : ''} ${isCurrent ? 'active' : ''}`}
                  >
                    <div className="nc-timeline-marker">
                      {isPassed ? '✓' : st.num}
                    </div>
                    <div className="nc-timeline-content">
                      <div className="nc-timeline-title">{st.title}</div>
                      <div className="nc-timeline-sub">{st.sub}</div>
                    </div>
                    {isCurrent && !isDelivered && (
                      <span className="nc-pulsing-badge">In Progress</span>
                    )}
                  </div>
                );
              })}
            </div>

            {currentStage <= 2 && (
              <div className="nc-cancel-section">
                <button
                  type="button"
                  className="nc-cancel-order-btn"
                  onClick={cancelActiveOrder}
                >
                  Cancel Order
                </button>
              </div>
            )}
          </div>

          {/* Store Dispatch Logs & Manager Prompts */}
          <div className="nc-card nc-store-prompts-feed-card">
            <div className="nc-card-title">
              <span>📢 Store Manager Prompts & Dispatch Log</span>
              <span className="nc-online-badge">● Dark Store #104</span>
            </div>

            <div className="nc-prompts-feed-list">
              {storePrompts.map((p, idx) => (
                <div key={idx} className="nc-prompt-feed-item">
                  <div className="nc-prompt-feed-badge">
                    <span>{p.icon || '🏬'}</span>
                  </div>
                  <div className="nc-prompt-feed-content">
                    <div className="nc-prompt-feed-top">
                      <span className="nc-prompt-feed-tag">{p.tag}</span>
                      <span className="nc-prompt-feed-time">{p.time}</span>
                    </div>
                    <div className="nc-prompt-feed-text">"{p.message}"</div>
                    <div className="nc-prompt-feed-sender">— {p.sender}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Simulation Stage Switcher (for fast testing) */}
          <div className="nc-card nc-sim-stage-card">
            <div className="nc-card-title">⚡ Fast Test Simulator Controls</div>
            <p className="nc-card-desc">
              Jump directly to any delivery stage to test store prompts and live GPS tracking:
            </p>
            <div className="nc-stage-btns-row">
              <button
                type="button"
                className={`nc-stage-btn ${currentStage === 1 ? 'active' : ''}`}
                onClick={() => setOrderStage(1)}
              >
                1. Confirmed
              </button>
              <button
                type="button"
                className={`nc-stage-btn ${currentStage === 2 ? 'active' : ''}`}
                onClick={() => setOrderStage(2)}
              >
                2. Store Packing
              </button>
              <button
                type="button"
                className={`nc-stage-btn ${currentStage === 3 ? 'active' : ''}`}
                onClick={() => setOrderStage(3)}
              >
                3. Rider Handover
              </button>
              <button
                type="button"
                className={`nc-stage-btn ${currentStage === 4 ? 'active' : ''}`}
                onClick={() => {
                  setOrderStage(4);
                  setActiveTrackingView('map');
                }}
              >
                4. Out for Delivery (Live Map) 🛵
              </button>
              <button
                type="button"
                className={`nc-stage-btn ${currentStage === 5 ? 'active' : ''}`}
                onClick={() => setOrderStage(5)}
              >
                5. Delivered 🎉
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Order Items & Delivery Address Details */}
        <div className="nc-tracker-right">
          {/* Address Details */}
          <div className="nc-card nc-track-addr-card">
            <div className="nc-card-title">Delivering To</div>
            <div className="nc-track-addr-body">
              <div className="nc-track-addr-type">
                🏠 {activeLiveOrder.addressLabel || 'Home'}
              </div>
              <div className="nc-track-addr-text">{activeLiveOrder.address}</div>
              {activeLiveOrder.instructions && activeLiveOrder.instructions.length > 0 && (
                <div className="nc-track-instructions">
                  <strong>Instructions: </strong>
                  {activeLiveOrder.instructions.join(', ')}
                </div>
              )}
            </div>
          </div>

          {/* Items Summary */}
          <div className="nc-card nc-track-items-card">
            <div className="nc-card-title">
              <span>Items in this Order ({activeLiveOrder.itemCount})</span>
              <span className="nc-track-total">₹{activeLiveOrder.total}</span>
            </div>

            <div className="nc-track-items-list">
              {activeLiveOrder.items.map((item, idx) => (
                <div key={idx} className="nc-track-item-row">
                  <span className="nc-track-emoji">{item.emoji || '📦'}</span>
                  <div className="nc-track-name">
                    {item.name} <span className="nc-track-qty">× {item.qty}</span>
                  </div>
                  <div className="nc-track-price">₹{item.price * item.qty}</div>
                </div>
              ))}
            </div>

            <div className="nc-bill-divider" />

            <div className="nc-payment-mode-line">
              <span>Payment Mode:</span>
              <strong>{activeLiveOrder.paymentMethod}</strong>
            </div>
          </div>

          {/* Action buttons */}
          <div className="nc-tracker-actions">
            <button
              type="button"
              className="nc-btn-primary"
              onClick={onContinueShopping}
            >
              Order More Essentials ⚡
            </button>
            <button
              type="button"
              className="nc-btn-secondary"
              onClick={onViewAllOrders}
            >
              View Order History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
