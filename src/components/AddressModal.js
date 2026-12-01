import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function AddressModal({ isOpen, onClose }) {
  const { savedAddresses, selectedAddress, setSelectedAddress, addNewAddress } = useCart();
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newDetails, setNewDetails] = useState('');
  const [newLandmark, setNewLandmark] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newType, setNewType] = useState('Home');
  const [isLocating, setIsLocating] = useState(false);

  if (!isOpen) return null;

  const handleSimulateGPS = () => {
    setIsLocating(true);
    setTimeout(() => {
      setIsLocating(false);
      setNewDetails('Tower C-801, Prestige Tech Vista, Kadubeesanahalli, Bengaluru - 560103');
      setNewLandmark('Near JP Morgan Tower');
      setNewLabel('Detected GPS Location');
      setIsAddingNew(true);
    }, 900);
  };

  const handleSaveNew = (e) => {
    e.preventDefault();
    if (!newDetails.trim()) return;

    addNewAddress({
      type: newType,
      icon: newType === 'Home' ? '🏠' : newType === 'Work' ? '🏢' : '📍',
      label: newLabel.trim() || `${newType} Address`,
      details: newDetails.trim(),
      landmark: newLandmark.trim(),
      phone: newPhone.trim() || '+91 98765 43210',
    });

    setIsAddingNew(false);
    onClose();
  };

  return (
    <div className="nc-modal-overlay" onClick={onClose}>
      <div className="nc-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="nc-modal-header">
          <div>
            <h2 className="nc-modal-title">Select Delivery Address</h2>
            <p className="nc-modal-sub">Delivering in 10-12 minutes to your exact door</p>
          </div>
          <button type="button" className="nc-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* GPS quick locate */}
        <button
          type="button"
          className="nc-gps-locate-btn"
          onClick={handleSimulateGPS}
          disabled={isLocating}
        >
          <span className="nc-gps-icon">🎯</span>
          <div>
            <div className="nc-gps-title">
              {isLocating ? 'Detecting your GPS pin...' : 'Use Current Live Location'}
            </div>
            <div className="nc-gps-sub">Auto-detect dark store & fastest delivery route</div>
          </div>
        </button>

        {!isAddingNew ? (
          <div className="nc-address-list">
            <div className="nc-section-label">SAVED ADDRESSES</div>
            {savedAddresses.map((addr) => {
              const isSelected = selectedAddress?.id === addr.id;
              return (
                <div
                  key={addr.id}
                  className={`nc-address-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedAddress(addr);
                    onClose();
                  }}
                >
                  <div className="nc-addr-icon">{addr.icon || '📍'}</div>
                  <div className="nc-addr-info">
                    <div className="nc-addr-row">
                      <span className="nc-addr-type">{addr.type}</span>
                      {isSelected && <span className="nc-active-badge">Active</span>}
                    </div>
                    <div className="nc-addr-label">{addr.label}</div>
                    <div className="nc-addr-details">{addr.details}</div>
                    {addr.landmark && (
                      <div className="nc-addr-landmark">Landmark: {addr.landmark}</div>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              className="nc-add-addr-btn"
              onClick={() => setIsAddingNew(true)}
            >
              + Add New Address
            </button>
          </div>
        ) : (
          <form className="nc-new-addr-form" onSubmit={handleSaveNew}>
            <div className="nc-type-chips">
              {['Home', 'Work', 'Other'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`nc-type-chip ${newType === t ? 'active' : ''}`}
                  onClick={() => setNewType(t)}
                >
                  {t === 'Home' ? '🏠 Home' : t === 'Work' ? '🏢 Work' : '📍 Other'}
                </button>
              ))}
            </div>

            <div className="nc-input-group">
              <label>House / Flat / Floor / Building No. *</label>
              <input
                type="text"
                placeholder="e.g. Flat 302, Block B, Palm Residency"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                required
              />
            </div>

            <div className="nc-input-group">
              <label>Complete Street Address & Area *</label>
              <textarea
                rows={2}
                placeholder="e.g. 100ft Road, Near Sony Signal, Indiranagar"
                value={newDetails}
                onChange={(e) => setNewDetails(e.target.value)}
                required
              />
            </div>

            <div className="nc-input-group">
              <label>Nearby Landmark (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Behind Starbucks / Opposite Metro station"
                value={newLandmark}
                onChange={(e) => setNewLandmark(e.target.value)}
              />
            </div>

            <div className="nc-input-group">
              <label>Contact Phone Number for Delivery</label>
              <input
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
              />
            </div>

            <div className="nc-form-actions">
              <button
                type="button"
                className="nc-btn-secondary"
                onClick={() => setIsAddingNew(false)}
              >
                Back
              </button>
              <button type="submit" className="nc-btn-primary">
                Save & Deliver Here
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
