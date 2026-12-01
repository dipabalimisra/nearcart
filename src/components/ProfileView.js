import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { API_BASE } from '../config';

export default function ProfileView({ onOpenAddressModal }) {
  const {
    currentAccount,
    accounts,
    updateCurrentAccount,
    addNewAccount,
    switchAccount,
    deleteAccount,
    selectedAddress,
    savedAddresses,
    deviceMode,
    setDeviceMode,
    showToast,
    controls,
  } = useCart();

  const { orders } = useOrders();

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState(currentAccount.name);
  const [editEmail, setEditEmail] = useState(currentAccount.email);
  const [editPhone, setEditPhone] = useState(currentAccount.phone);
  const [editType, setEditType] = useState(currentAccount.type);
  const [editEmoji, setEditEmoji] = useState(currentAccount.avatarEmoji || '👤');

  // New account form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newType, setNewType] = useState('Personal');
  const [newEmoji, setNewEmoji] = useState('👤');

  // Support chat state
  const [supportMessage, setSupportMessage] = useState('');
  const [chatLog, setChatLog] = useState([
    {
      sender: 'bot',
      text: `Hi ${currentAccount.name.split(' ')[0]}! Welcome to NearCart 24/7 Support. How can we help you today with your 10-minute delivery?`,
    },
  ]);

  // Sync support chat from backend
  useEffect(() => {
    if (!currentAccount?.id) return;
    const loadChats = () => {
      fetch(`${API_BASE}/chat?userId=${encodeURIComponent(currentAccount.id)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((backendChats) => {
          if (!Array.isArray(backendChats) || backendChats.length === 0) return;
          const welcome = {
            sender: 'bot',
            text: `Hi ${currentAccount.name.split(' ')[0]}! Welcome to NearCart 24/7 Support. How can we help you today with your 10-minute delivery?`,
          };
          const synced = [];
          [...backendChats].reverse().forEach((c) => {
            synced.push({ sender: 'user', text: c.message });
            if (c.agentReply) {
              synced.push({ sender: 'bot', text: c.agentReply });
            }
          });
          setChatLog([welcome, ...synced]);
        })
        .catch(() => {});
    };
    loadChats();
    const interval = setInterval(loadChats, 5000);
    return () => clearInterval(interval);
  }, [currentAccount?.id, currentAccount?.name]);

  const handleOpenEdit = () => {
    setEditName(currentAccount.name);
    setEditEmail(currentAccount.email);
    setEditPhone(currentAccount.phone);
    setEditType(currentAccount.type);
    setEditEmoji(currentAccount.avatarEmoji || '👤');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editName.trim()) return;

    updateCurrentAccount({
      name: editName.trim(),
      email: editEmail.trim(),
      phone: editPhone.trim(),
      type: editType,
      avatarEmoji: editEmoji,
      avatar: editName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'NC',
    });

    setIsEditModalOpen(false);
  };

  const handleSaveNewAccount = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    addNewAccount({
      name: newName.trim(),
      email: newEmail.trim() || `${newName.toLowerCase().replace(/\s+/g, '')}@nearcart.app`,
      phone: newPhone.trim() || '+91 98765 00000',
      type: newType,
      avatarEmoji: newEmoji,
      isGold: newType === 'Personal' || newType === 'Family Household',
      walletBalance: 200,
    });

    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setIsAddAccountModalOpen(false);
  };

  const handleSendSupport = (e) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;

    const userText = supportMessage.trim();
    setChatLog((prev) => [...prev, { sender: 'user', text: userText }]);
    setSupportMessage('');

    // Sync to backend support inbox
    try {
      fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `CHAT-${Date.now()}`,
          userId: currentAccount.id,
          userName: currentAccount.name,
          orderId: orders[0]?.id || '',
          message: userText,
          sender: 'user',
        }),
      }).catch(() => {});
    } catch (err) {}

    setTimeout(() => {
      let reply = "Our dark store team and delivery fleet operate 24/7. Your order is backed by our 10-minute guarantee!";
      if (userText.toLowerCase().includes('refund') || userText.toLowerCase().includes('cancel')) {
        reply = "For refunds and cancellations, our instant auto-refund system credits your NearCart Wallet or original payment method immediately.";
      } else if (userText.toLowerCase().includes('payment') || userText.toLowerCase().includes('cod')) {
        reply = "We offer ultra-simple payments! You can pay cash/UPI on delivery without any card hassles, or pay via Google Pay/PhonePe in 1 tap.";
      } else if (userText.toLowerCase().includes('account') || userText.toLowerCase().includes('profile')) {
        reply = "You can add multiple accounts (Family, Personal, Work) and edit your name, phone or email anytime from this Account screen.";
      }
      setChatLog((prev) => [...prev, { sender: 'bot', text: reply }]);
    }, 800);
  };

  const avatarEmojis = ['👩', '👨', '🧑', '🏡', '🏢', '⚡', '🌟', '🛒'];

  return (
    <div className="nc-profile-container">
      {/* User Header Card */}
      <div className="nc-profile-card">
        <div className="nc-profile-user-row">
          <div className="nc-profile-avatar">
            <span className="nc-profile-avatar-emoji">{currentAccount.avatarEmoji || '👤'}</span>
            <span className="nc-profile-avatar-text">{currentAccount.avatar}</span>
          </div>

          <div className="nc-profile-user-info">
            <div className="nc-profile-name">
              <span>{currentAccount.name}</span>
              {currentAccount.isGold && (
                <span className="nc-gold-tag">★ Gold VIP</span>
              )}
              {currentAccount.suspended && (
                <span style={{ background: '#FEE2E2', color: '#B91C1C', padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, marginLeft: '6px' }}>
                  ⛔ Suspended
                </span>
              )}
            </div>
            <div className="nc-profile-contact">
              {currentAccount.phone} • {currentAccount.email}
            </div>
            <div className="nc-profile-type-badge">
              Profile Type: <strong>{currentAccount.type}</strong>
            </div>
          </div>

          {/* Edit Profile Button */}
          <button
            type="button"
            className="nc-edit-profile-btn"
            onClick={handleOpenEdit}
            title="Edit your account details"
          >
            ✏️ Edit Profile
          </button>
        </div>

        {/* Quick Stats */}
        <div className="nc-profile-stats">
          <div className="nc-stat-box">
            <span className="nc-stat-val">₹{currentAccount.walletBalance || 150}</span>
            <span className="nc-stat-lbl">NearCart Wallet</span>
          </div>
          <div className="nc-stat-box">
            <span className="nc-stat-val">{orders.length}</span>
            <span className="nc-stat-lbl">Total Orders</span>
          </div>
          <div className="nc-stat-box">
            <span className="nc-stat-val">₹{currentAccount.totalSavings || 640}</span>
            <span className="nc-stat-lbl">Total Savings</span>
          </div>
        </div>
      </div>

      <div className="nc-profile-sections-grid">
        {/* Switch / Add Multiple Accounts Section */}
        <div className="nc-card nc-accounts-management-card">
          <div className="nc-card-title">
            <span>👥 Switch / Add Profiles ({accounts.length})</span>
            <button
              type="button"
              className="nc-add-acc-btn-mini"
              onClick={() => {
                if (controls?.registration === false) {
                  showToast('New account registrations are currently paused by admin.');
                  return;
                }
                setIsAddAccountModalOpen(true);
              }}
            >
              + Add New Account
            </button>
          </div>
          <p className="nc-card-desc">
            Manage multiple accounts for family, roommates, or office pantry orders.
          </p>

          <div className="nc-accounts-list">
            {accounts.map((acc) => {
              const isCurrent = acc.id === currentAccount.id;
              return (
                <div
                  key={acc.id}
                  className={`nc-account-item ${isCurrent ? 'active' : ''}`}
                >
                  <div className="nc-acc-avatar">
                    <span>{acc.avatarEmoji || '👤'}</span>
                  </div>
                  <div className="nc-acc-details">
                    <div className="nc-acc-name-row">
                      <strong className="nc-acc-name">{acc.name}</strong>
                      <span className="nc-acc-type-pill">{acc.type}</span>
                      {isCurrent && (
                        <span className="nc-active-tag">Current Active</span>
                      )}
                    </div>
                    <div className="nc-acc-meta">
                      {acc.phone} • {acc.email}
                    </div>
                  </div>

                  <div className="nc-acc-actions">
                    {!isCurrent ? (
                      <button
                        type="button"
                        className="nc-switch-acc-btn"
                        onClick={() => switchAccount(acc.id)}
                      >
                        Switch ➔
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="nc-edit-acc-link"
                        onClick={handleOpenEdit}
                      >
                        Edit
                      </button>
                    )}

                    {accounts.length > 1 && !isCurrent && (
                      <button
                        type="button"
                        className="nc-del-acc-btn"
                        onClick={() => deleteAccount(acc.id)}
                        title="Remove profile"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Device Switcher Card */}
        <div className="nc-card nc-profile-device-card">
          <div className="nc-card-title">📱 App & Website Experience</div>
          <p className="nc-card-desc">
            You can experience NearCart either as a full responsive desktop website or as a native mobile app simulator!
          </p>
          <div className="nc-profile-mode-btns">
            <button
              type="button"
              className={`nc-mode-select-btn ${deviceMode === 'responsive' ? 'active' : ''}`}
              onClick={() => {
                setDeviceMode('responsive');
                showToast('Switched to Full Website View');
              }}
            >
              <span className="nc-mode-icon">🖥️</span>
              <div className="nc-mode-info">
                <strong>Full Responsive Website</strong>
                <span>Optimized for desktop, laptop & tablet browsers</span>
              </div>
            </button>
            <button
              type="button"
              className={`nc-mode-select-btn ${deviceMode === 'mobile-sim' ? 'active' : ''}`}
              onClick={() => {
                setDeviceMode('mobile-sim');
                showToast('Switched to Mobile App Simulator');
              }}
            >
              <span className="nc-mode-icon">📱</span>
              <div className="nc-mode-info">
                <strong>Mobile App Frame Simulator</strong>
                <span>Interactive native mobile device simulator with notch & touch UI</span>
              </div>
            </button>
          </div>
        </div>

        {/* Saved Addresses Card */}
        <div className="nc-card">
          <div className="nc-card-title">
            <span>Saved Delivery Addresses</span>
            <button
              type="button"
              className="nc-mini-link-btn"
              onClick={onOpenAddressModal}
            >
              + Add / Edit
            </button>
          </div>
          <div className="nc-saved-addr-list">
            {savedAddresses.map((addr) => (
              <div key={addr.id} className="nc-profile-addr-row">
                <span className="nc-profile-addr-icon">{addr.icon || '📍'}</span>
                <div className="nc-profile-addr-content">
                  <div className="nc-profile-addr-type">
                    {addr.type} — {addr.label}
                    {addr.id === selectedAddress?.id && (
                      <span className="nc-active-tag">Active</span>
                    )}
                  </div>
                  <div className="nc-profile-addr-desc">{addr.details}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 24x7 Help & Live Support Chat */}
        <div className="nc-card nc-support-card">
          <div className="nc-card-title">
            <span>24x7 Instant Customer Support</span>
            <span className="nc-online-badge">● Online</span>
          </div>
          <div className="nc-chat-box">
            {chatLog.map((msg, i) => (
              <div key={i} className={`nc-chat-bubble ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>
          <form className="nc-chat-input-row" onSubmit={handleSendSupport}>
            <input
              type="text"
              placeholder="Ask about 10-min delivery, payments, or items..."
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
            />
            <button type="submit" className="nc-send-btn">
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Edit Account Modal */}
      {isEditModalOpen && (
        <div className="nc-modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="nc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="nc-modal-header">
              <div>
                <h2 className="nc-modal-title">Edit Account Profile</h2>
                <p className="nc-modal-sub">Update your personal contact details and avatar</p>
              </div>
              <button
                type="button"
                className="nc-modal-close"
                onClick={() => setIsEditModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="nc-new-addr-form">
              <div className="nc-input-group">
                <label>Choose Avatar Emoji</label>
                <div className="nc-emoji-selector-row">
                  {avatarEmojis.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className={`nc-emoji-chip ${editEmoji === em ? 'active' : ''}`}
                      onClick={() => setEditEmoji(em)}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="nc-input-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Ananya Sharma"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div className="nc-input-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  required
                />
              </div>

              <div className="nc-input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. ananya@nearcart.app"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                />
              </div>

              <div className="nc-input-group">
                <label>Profile Type</label>
                <select
                  value={editType}
                  onChange={(e) => setEditType(e.target.value)}
                  className="nc-select-box"
                >
                  <option value="Personal">Personal Account</option>
                  <option value="Family Household">Family Household</option>
                  <option value="Work & Office">Work & Office</option>
                  <option value="Shared Flat">Shared Flat / Roommates</option>
                </select>
              </div>

              <div className="nc-form-actions">
                <button
                  type="button"
                  className="nc-btn-secondary"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="nc-btn-primary">
                  Save Changes ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Account Modal */}
      {isAddAccountModalOpen && (
        <div className="nc-modal-overlay" onClick={() => setIsAddAccountModalOpen(false)}>
          <div className="nc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="nc-modal-header">
              <div>
                <h2 className="nc-modal-title">Add New Profile Account</h2>
                <p className="nc-modal-sub">Create a separate profile for family, work or roommates</p>
              </div>
              <button
                type="button"
                className="nc-modal-close"
                onClick={() => setIsAddAccountModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewAccount} className="nc-new-addr-form">
              <div className="nc-input-group">
                <label>Profile Avatar</label>
                <div className="nc-emoji-selector-row">
                  {avatarEmojis.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className={`nc-emoji-chip ${newEmoji === em ? 'active' : ''}`}
                      onClick={() => setNewEmoji(em)}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="nc-input-group">
                <label>Profile Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sharma Family, Indiranagar Roommates, Office Pantry"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </div>

              <div className="nc-input-group">
                <label>Profile Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="nc-select-box"
                >
                  <option value="Personal">Personal Account</option>
                  <option value="Family Household">Family Household</option>
                  <option value="Work & Office">Work & Office</option>
                  <option value="Shared Flat">Shared Flat</option>
                </select>
              </div>

              <div className="nc-input-group">
                <label>Contact Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 11223"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                />
              </div>

              <div className="nc-input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. family@sharma.in"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                />
              </div>

              <div className="nc-form-actions">
                <button
                  type="button"
                  className="nc-btn-secondary"
                  onClick={() => setIsAddAccountModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="nc-btn-primary">
                  Create Profile & Switch ➔
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
