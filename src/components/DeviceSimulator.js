import React from 'react';
import { useCart } from '../context/CartContext';

export default function DeviceSimulator({ children }) {
  const { deviceMode, setDeviceMode } = useCart();

  if (deviceMode !== 'mobile-sim') {
    return <div className="nc-responsive-wrapper">{children}</div>;
  }

  // Realistic Mobile App Frame fitting comfortably on screen with no outer page scroll
  return (
    <div className="nc-sim-backdrop">
      {/* Top Banner to switch back or inform user */}
      <div className="nc-sim-control-bar">
        <div className="nc-sim-badge">📱 Mobile App Mode</div>
        <div className="nc-sim-desc">
          1:1 Mobile App view with all options on screen
        </div>
        <button
          type="button"
          className="nc-sim-switch-btn"
          onClick={() => setDeviceMode('responsive')}
        >
          🖥️ Switch to Full Desktop Website
        </button>
      </div>

      {/* Phone Hardware Mockup Frame */}
      <div className="nc-phone-frame">
        {/* Notch / Dynamic Island */}
        <div className="nc-phone-speaker">
          <div className="nc-phone-island">
            <span className="nc-island-dot" />
            <span className="nc-island-cam" />
          </div>
        </div>

        {/* Mobile Status Bar */}
        <div className="nc-phone-status-bar">
          <span className="nc-phone-time">9:41</span>
          <div className="nc-phone-status-icons">
            <span className="nc-phone-signal">●●●●</span>
            <span className="nc-phone-wifi">📶 5G</span>
            <span className="nc-phone-battery">🔋 100%</span>
          </div>
        </div>

        {/* Mobile App Screen Container */}
        <div className="nc-phone-screen" id="nc-phone-screen">
          {children}
        </div>

        {/* Home Indicator Bar */}
        <div className="nc-phone-home-indicator">
          <div className="nc-home-bar" />
        </div>
      </div>
    </div>
  );
}
