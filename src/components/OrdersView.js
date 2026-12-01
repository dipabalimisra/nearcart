import React from 'react';
import { useOrders } from '../context/OrderContext';
import { useCart } from '../context/CartContext';
import { PRODUCTS } from '../data/mockData';

export default function OrdersView({ onTrackLiveOrder, onStartShopping }) {
  const { orders } = useOrders();
  const { addToCart, showToast, catalogProducts } = useCart();

  const handleReorder = (order) => {
    const productPool = catalogProducts && catalogProducts.length > 0 ? catalogProducts : PRODUCTS;
    let readdedCount = 0;
    order.items.forEach((orderItem) => {
      const match = productPool.find((p) => p.name === orderItem.name || p.id === orderItem.id);
      if (match) {
        for (let i = 0; i < (orderItem.qty || 1); i++) {
          addToCart(match);
        }
        readdedCount++;
      }
    });

    if (readdedCount > 0) {
      showToast(`Added ${readdedCount} items to cart from ${order.id}!`);
    } else {
      showToast('Items added to cart!');
    }
  };

  if (orders.length === 0) {
    return (
      <div className="nc-orders-empty">
        <div className="nc-empty-icon">📦</div>
        <h2>No Past Orders Yet</h2>
        <p>Order fresh household essentials, milk, snacks & drinks delivered in 10 minutes!</p>
        <button type="button" className="nc-btn-primary" onClick={onStartShopping}>
          Browse Household Items
        </button>
      </div>
    );
  }

  return (
    <div className="nc-orders-view-container">
      <div className="nc-orders-header">
        <h1 className="nc-orders-title">Your Orders</h1>
        <p className="nc-orders-sub">Track active deliveries or reorder your favorite items in 1 click</p>
      </div>

      <div className="nc-orders-list">
        {orders.map((order) => {
          const isLive = order.status !== 'Delivered' && order.status !== 'Cancelled';
          return (
            <div key={order.id} className="nc-order-card">
              <div className="nc-order-top">
                <div className="nc-order-meta">
                  <div className="nc-order-id-row">
                    <span className="nc-order-id">{order.id}</span>
                    <span className={`nc-status-badge ${order.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="nc-order-date">{order.date}</div>
                </div>

                <div className="nc-order-amount">
                  <span className="nc-amount-val">₹{order.total}</span>
                  <span className="nc-pay-mode">{order.paymentMethod}</span>
                </div>
              </div>

              {/* Items summary */}
              <div className="nc-order-items-preview">
                {order.items.map((item, idx) => (
                  <div key={idx} className="nc-order-item-pill">
                    <span>{item.emoji || '📦'}</span>
                    <span>{item.name} × {item.qty}</span>
                  </div>
                ))}
              </div>

              {/* Bottom Actions */}
              <div className="nc-order-actions-row">
                <div className="nc-order-delivery-address">
                  <span>📍 {order.address}</span>
                </div>

                <div className="nc-order-btns">
                  {isLive ? (
                    <button
                      type="button"
                      className="nc-track-now-btn"
                      onClick={() => onTrackLiveOrder(order)}
                    >
                      ⚡ Track Live Delivery ({order.etaMinutes}m)
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="nc-reorder-btn"
                      onClick={() => handleReorder(order)}
                    >
                      🔄 Reorder Items
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
