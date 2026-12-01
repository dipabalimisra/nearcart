import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { API_BASE } from '../config';

export default function CustomerServiceModal({ isOpen, onClose, onTrackOrder }) {
  const { currentAccount, showToast } = useCart();
  const { activeLiveOrder } = useOrders();

  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'agent',
      text: `Hello ${currentAccount.name.split(' ')[0]}! Welcome to NearCart 24/7 Priority Support. How can we help you right now?`,
      time: 'Just now',
    },
  ]);

  // Sync support chat history & admin replies from backend
  useEffect(() => {
    if (!isOpen || !currentAccount?.id) return;

    const fetchChats = () => {
      fetch(`${API_BASE}/chat?userId=${encodeURIComponent(currentAccount.id)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((backendChats) => {
          if (!Array.isArray(backendChats)) return;
          const welcome = {
            id: 'welcome',
            sender: 'agent',
            text: `Hello ${currentAccount.name.split(' ')[0]}! Welcome to NearCart 24/7 Priority Support. How can we help you right now?`,
            time: '24/7 Live',
          };
          const syncedMsgs = [];
          // backendChats are newest-first; reverse to show chronological order
          [...backendChats].reverse().forEach((c) => {
            const t = new Date(c.timestamp || Date.now()).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            syncedMsgs.push({
              id: `${c.id}-u`,
              sender: 'user',
              text: c.message,
              time: t,
            });
            if (c.agentReply) {
              syncedMsgs.push({
                id: `${c.id}-a`,
                sender: 'agent',
                text: c.agentReply,
                time: 'Support Agent',
              });
            }
          });
          if (syncedMsgs.length > 0) {
            setMessages([welcome, ...syncedMsgs]);
          }
        })
        .catch(() => {});
    };

    fetchChats();
    const interval = setInterval(fetchChats, 5000);
    return () => clearInterval(interval);
  }, [isOpen, currentAccount?.id, currentAccount?.name]);

  if (!isOpen) return null;

  const handleSend = (textToSend) => {
    const query = textToSend || inputMsg;
    if (!query.trim()) return;

    const trimmed = query.trim();
    const chatId = `CHAT-${Date.now()}`;
    const userMsg = {
      id: `${chatId}-u`,
      sender: 'user',
      text: trimmed,
      time: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMsg('');

    // Sync message to backend support inbox
    try {
      fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: chatId,
          userId: currentAccount.id,
          userName: currentAccount.name,
          orderId: activeLiveOrder?.id || '',
          message: trimmed,
          sender: 'user',
        }),
      }).catch(() => {});
    } catch (e) {}

    // Automated smart assistant response
    setTimeout(() => {
      let reply = "Our dark store manager and delivery team are on standby to assist you 24/7.";
      const q = query.toLowerCase();

      if (q.includes('where') || q.includes('track') || q.includes('status')) {
        if (activeLiveOrder) {
          reply = `Your active order (${activeLiveOrder.id}) is currently in status: "${activeLiveOrder.status}" with rider ${activeLiveOrder.riderName}. Estimated arrival in ~${activeLiveOrder.etaMinutes} mins!`;
        } else {
          reply = "You don't have an active delivery right now. Your last order was delivered safely!";
        }
      } else if (q.includes('refund') || q.includes('cancel') || q.includes('money')) {
        reply = "Instant Auto-Refund Policy: Any cancelled or returned item is refunded within 60 seconds directly to your NearCart Wallet or original UPI/Card account!";
      } else if (q.includes('missing') || q.includes('damaged') || q.includes('wrong')) {
        reply = "We apologize for the inconvenience! We have issued a ₹100 apology credit to your NearCart Wallet and can dispatch a replacement from Hub #104 immediately.";
      } else if (q.includes('payment') || q.includes('cod') || q.includes('upi')) {
        reply = "You can pay via Cash on Delivery or UPI QR code directly to the rider at your door, or via Google Pay/PhonePe in 1 tap.";
      } else if (q.includes('manager') || q.includes('human') || q.includes('call')) {
        reply = "Connecting you to Dark Store #104 Duty Manager Vikram. Dialing toll-free hotline: 1800-NEAR-CART...";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'agent',
          text: reply,
          time: 'Just now',
        },
      ]);
    }, 700);
  };

  const quickPills = [
    '🛵 Where is my order?',
    '💰 Request Instant Refund',
    '📦 Missing or damaged items',
    '💳 Payment & COD Help',
    '👨‍💼 Contact Store Manager',
  ];

  return (
    <div className="nc-modal-overlay" onClick={onClose}>
      <div className="nc-modal-card nc-support-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="nc-support-modal-header">
          <div className="nc-support-header-info">
            <div className="nc-support-icon">🎧</div>
            <div>
              <div className="nc-support-title">
                24/7 Priority Customer Care
                <span className="nc-online-badge">● Online</span>
              </div>
              <div className="nc-support-sub">
                Instant resolution for 10-minute household deliveries
              </div>
            </div>
          </div>
          <button type="button" className="nc-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Quick Hotline Banner */}
        <div className="nc-support-hotline-bar">
          <div className="nc-hotline-left">
            <span>📞</span>
            <div>
              <strong>Toll-Free Helpline: 1800-NEAR-CART</strong>
              <div style={{ fontSize: '11px', opacity: 0.85 }}>Available 24 hours • Average wait: 0 mins</div>
            </div>
          </div>
          <button
            type="button"
            className="nc-call-now-btn"
            onClick={() => showToast('Connecting call to Customer Care: 1800-632-72278...')}
          >
            Call Now
          </button>
        </div>

        {/* Active Order Context Pill if any */}
        {activeLiveOrder && (
          <div className="nc-support-active-order-pill">
            <span className="nc-pulse-dot" />
            <div className="nc-supp-ord-text">
              Active Order: <strong>{activeLiveOrder.id}</strong> • {activeLiveOrder.status} ({activeLiveOrder.etaMinutes}m)
            </div>
            <button
              type="button"
              className="nc-track-from-supp-btn"
              onClick={() => {
                onClose();
                if (onTrackOrder) onTrackOrder();
              }}
            >
              Track ➔
            </button>
          </div>
        )}

        {/* Chat Messages Body */}
        <div className="nc-support-chat-body">
          {messages.map((m) => (
            <div key={m.id} className={`nc-supp-msg-row ${m.sender}`}>
              {m.sender === 'agent' && <div className="nc-supp-avatar">🎧</div>}
              <div className="nc-supp-bubble">
                <div className="nc-supp-text">{m.text}</div>
                <div className="nc-supp-time">{m.time}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Resolution Pills */}
        <div className="nc-support-quick-pills">
          <span className="nc-quick-lbl">Frequent Questions:</span>
          <div className="nc-quick-pills-row">
            {quickPills.map((p, i) => (
              <button
                key={i}
                type="button"
                className="nc-quick-pill-btn"
                onClick={() => handleSend(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Input */}
        <form
          className="nc-support-input-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input
            type="text"
            placeholder="Type your question or issue here..."
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
          />
          <button type="submit" className="nc-support-send-btn">
            Send ➔
          </button>
        </form>
      </div>
    </div>
  );
}
