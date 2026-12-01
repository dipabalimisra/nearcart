import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { INITIAL_MOCK_ORDERS } from '../data/mockData';
import { API_BASE } from '../config';

const OrderContext = createContext(null);

const syncOrderStatusToBackend = (orderId, status, stage, etaMinutes) => {
  try {
    fetch(`${API_BASE}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, stage, etaMinutes }),
    }).catch(() => {});
  } catch (e) {}
};

const normalizeBackendOrder = (o) => {
  const ts = o.timestamp || Date.now();
  const d = new Date(ts);
  const dateStr = o.date || `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  return {
    ...o,
    date: dateStr,
    itemCount: o.itemCount || (o.items ? o.items.reduce((acc, it) => acc + (it.qty || 1), 0) : 0),
    riderName: o.riderName || o.rider?.name || 'Rahul Verma',
    riderPhone: o.riderPhone || o.rider?.phone || '+91 98451 90234',
    riderRating: o.riderRating || o.rider?.rating || 4.9,
  };
};

const STORE_PROMPT_TEMPLATES = {
  1: {
    title: 'Store Alert: Order Received & Assigned',
    message: 'Indiranagar Hub #104 Manager Vikram has accepted your order. Order assigned to picker Rajesh.',
    sender: 'Store Manager Vikram',
    icon: '🏬',
    tag: 'STORE ACCEPTED',
  },
  2: {
    title: 'Store Alert: Packing & Quality Check Completed',
    message: 'All items picked, quality-checked and packed in sealed tamper-proof bag #B-409 at Counter 3.',
    sender: 'Quality Associate Priya',
    icon: '📦',
    tag: 'PACKED & SEALED',
  },
  3: {
    title: 'Store Alert: Handed Over to Delivery Partner',
    message: 'Rider Rahul Verma (4.9★) has arrived at Dispatch Bay 2, verified OTP, and collected your bag.',
    sender: 'Dispatch Desk Bay 2',
    icon: '🤝',
    tag: 'RIDER ASSIGNED',
  },
  4: {
    title: 'Store Alert: Dispatched & OUT FOR DELIVERY',
    message: 'Rider Rahul has departed Indiranagar Hub. Live GPS tracking active on the map below.',
    sender: 'Dark Store Dispatch Hub',
    icon: '🚀',
    tag: 'OUT FOR DELIVERY',
  },
  5: {
    title: 'Store Alert: Order Successfully Delivered',
    message: 'Package handed over at your doorstep. Verified with contact-free delivery.',
    sender: 'NearCart Automated Dispatch',
    icon: '🎉',
    tag: 'DELIVERED',
  },
};

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('nearcart_orders');
      return saved ? JSON.parse(saved) : INITIAL_MOCK_ORDERS;
    } catch (e) {
      return INITIAL_MOCK_ORDERS;
    }
  });

  const [activeLiveOrder, setActiveLiveOrder] = useState(() => {
    try {
      const saved = localStorage.getItem('nearcart_active_live_order');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const timerRef = useRef(null);

  // Sync orders from backend on mount & poll every 5s for admin updates
  useEffect(() => {
    let cancelled = false;
    const fetchOrders = () => {
      fetch(`${API_BASE}/orders`)
        .then(res => (res.ok ? res.json() : null))
        .then(backendOrders => {
          if (cancelled || !Array.isArray(backendOrders)) return;
          setOrders(prev => {
            const map = new Map();
            prev.forEach(o => map.set(o.id, o));
            backendOrders.forEach(bo => {
              const existing = map.get(bo.id);
              map.set(bo.id, normalizeBackendOrder(existing ? { ...existing, ...bo } : bo));
            });
            return Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          });
          setActiveLiveOrder(prev => {
            if (!prev) return null;
            const updated = backendOrders.find(bo => bo.id === prev.id);
            if (!updated) return prev;
            if (updated.status === 'Cancelled') return null;
            if (updated.status !== prev.status) {
              return { ...prev, status: updated.status, stage: updated.stage ?? prev.stage, etaMinutes: updated.etaMinutes ?? prev.etaMinutes };
            }
            return prev;
          });
        })
        .catch(() => {});
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('nearcart_orders', JSON.stringify(orders));
    } catch (e) {}
  }, [orders]);

  useEffect(() => {
    try {
      if (activeLiveOrder) {
        localStorage.setItem('nearcart_active_live_order', JSON.stringify(activeLiveOrder));
      } else {
        localStorage.removeItem('nearcart_active_live_order');
      }
    } catch (e) {}
  }, [activeLiveOrder]);

  // Real-time progress simulator for live order
  useEffect(() => {
    if (!activeLiveOrder || activeLiveOrder.status === 'Delivered') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setActiveLiveOrder(prev => {
        if (!prev) return null;
        const elapsedSec = Math.floor((Date.now() - prev.timestamp) / 1000);

        let nextStage = prev.stage;
        let nextStatus = prev.status;
        let nextEtaMins = Math.max(1, 10 - Math.floor(elapsedSec / 8));

        if (elapsedSec < 12) {
          nextStage = 1; // Order Confirmed
          nextStatus = 'Order Confirmed';
        } else if (elapsedSec < 26) {
          nextStage = 2; // Dark Store Packing
          nextStatus = 'Items Packed at Dark Store';
        } else if (elapsedSec < 42) {
          nextStage = 3; // Rider Handed Over
          nextStatus = 'Delivery Partner Assigned';
        } else if (elapsedSec < 75) {
          nextStage = 4; // Out for Delivery (Live Map Tracking!)
          nextStatus = 'Out for Delivery';
          nextEtaMins = Math.max(2, 6 - Math.floor((elapsedSec - 42) / 8));
        } else {
          nextStage = 5; // Delivered
          nextStatus = 'Delivered';
          nextEtaMins = 0;
        }

        // Add prompt if stage advanced
        const prompts = prev.storePrompts || [];
        const template = STORE_PROMPT_TEMPLATES[nextStage];
        const hasPromptForStage = prompts.some(p => p.stage === nextStage);
        let updatedPrompts = prompts;

        if (!hasPromptForStage && template) {
          const now = new Date();
          const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          updatedPrompts = [
            {
              stage: nextStage,
              time: timeStr,
              ...template,
            },
            ...prompts,
          ];
        }

        const updated = {
          ...prev,
          stage: nextStage,
          status: nextStatus,
          etaMinutes: nextEtaMins,
          storePrompts: updatedPrompts,
          currentPrompt: template,
        };

        // Sync status change to backend and orders list
        if (nextStatus !== prev.status) {
          syncOrderStatusToBackend(prev.id, nextStatus, nextStage, nextEtaMins);
          setOrders(current =>
            current.map(o =>
              o.id === prev.id
                ? { ...o, status: nextStatus, stage: nextStage, etaMinutes: nextEtaMins }
                : o
            )
          );
        }

        return updated;
      });
    }, 3000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLiveOrder?.id]);

  // Jump stage immediately (for user testing or fast preview)
  const setOrderStage = (targetStage) => {
    setActiveLiveOrder(prev => {
      if (!prev) return null;
      let nextStatus = 'Order Confirmed';
      let nextEta = 10;
      if (targetStage === 1) { nextStatus = 'Order Confirmed'; nextEta = 10; }
      else if (targetStage === 2) { nextStatus = 'Items Packed at Dark Store'; nextEta = 8; }
      else if (targetStage === 3) { nextStatus = 'Delivery Partner Assigned'; nextEta = 6; }
      else if (targetStage === 4) { nextStatus = 'Out for Delivery'; nextEta = 4; }
      else if (targetStage === 5) { nextStatus = 'Delivered'; nextEta = 0; }

      const prompts = prev.storePrompts || [];
      const template = STORE_PROMPT_TEMPLATES[targetStage];
      const hasPrompt = prompts.some(p => p.stage === targetStage);
      let updatedPrompts = prompts;
      if (!hasPrompt && template) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        updatedPrompts = [{ stage: targetStage, time: timeStr, ...template }, ...prompts];
      }

      const updated = {
        ...prev,
        stage: targetStage,
        status: nextStatus,
        etaMinutes: nextEta,
        storePrompts: updatedPrompts,
        currentPrompt: template,
      };

      syncOrderStatusToBackend(prev.id, nextStatus, targetStage, nextEta);
      setOrders(curr =>
        curr.map(o =>
          o.id === prev.id
            ? { ...o, status: nextStatus, stage: targetStage, etaMinutes: nextEta }
            : o
        )
      );

      return updated;
    });
  };

  const placeOrder = ({
    cartItems,
    itemsSubtotal,
    deliveryFee,
    handlingFee,
    discount,
    tip,
    grandTotal,
    paymentMethod,
    address,
    instructions,
    userId,
    userName,
    storeId,
  }) => {
    const newOrderId = `NC-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const timeString = `Today, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const timeSecStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const initialPrompt = {
      stage: 1,
      time: timeSecStr,
      ...STORE_PROMPT_TEMPLATES[1],
    };

    const newOrder = {
      id: newOrderId,
      date: timeString,
      timestamp: Date.now(),
      status: 'Order Confirmed',
      stage: 1, // 1: Confirmed, 2: Packing, 3: Rider Assigned, 4: Out for Delivery (Live Map), 5: Delivered
      etaMinutes: 10,
      riderName: 'Rahul Verma',
      riderPhone: '+91 98451 90234',
      riderRating: 4.9,
      riderVehicle: 'Honda Activa EV (KA-03-HM-4102)',
      darkStore: 'NearCart Dark Store #104 — Indiranagar Hub',
      darkStoreAddress: '100ft Road, Stage 1, Indiranagar',
      items: cartItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        qty: item.qty,
        unit: item.unit,
        emoji: item.emoji,
        image: item.image,
      })),
      itemCount: cartItems.reduce((acc, it) => acc + it.qty, 0),
      itemsTotal: itemsSubtotal,
      deliveryFee,
      handlingFee,
      discount,
      tip,
      total: grandTotal,
      paymentMethod,
      address: address?.details || 'Saved Address',
      addressLabel: address?.label || 'Home',
      instructions: instructions || [],
      userId: userId || 'USR-001',
      userName: userName || 'Guest',
      storeId: storeId || 'HUB-104',
      storePrompts: [initialPrompt],
      currentPrompt: STORE_PROMPT_TEMPLATES[1],
    };

    setActiveLiveOrder(newOrder);
    setOrders(prev => [newOrder, ...prev]);

    // Sync with backend API — send SAME order ID and user details so admin sees real orders
    try {
      fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newOrderId,
          userId: newOrder.userId,
          userName: newOrder.userName,
          cartItems: newOrder.items,
          itemsTotal: newOrder.itemsTotal,
          deliveryFee: newOrder.deliveryFee,
          handlingFee: newOrder.handlingFee,
          discount: newOrder.discount,
          tip: newOrder.tip,
          total: newOrder.total,
          paymentMethod: newOrder.paymentMethod,
          address: newOrder.address,
          addressLabel: newOrder.addressLabel,
          instructions: newOrder.instructions,
          storeId: newOrder.storeId,
          timestamp: newOrder.timestamp,
          status: 'Order Confirmed',
          stage: 1,
          etaMinutes: 10,
          rider: {
            name: newOrder.riderName,
            rating: newOrder.riderRating,
            phone: newOrder.riderPhone,
          },
        }),
      }).catch(() => {
        // Backend optional — works offline too
      });
    } catch (e) {}

    return newOrder;
  };

  const cancelActiveOrder = () => {
    if (!activeLiveOrder) return;
    const cancelled = { ...activeLiveOrder, status: 'Cancelled', stage: 0 };
    syncOrderStatusToBackend(cancelled.id, 'Cancelled', 0, 0);
    setActiveLiveOrder(null);
    setOrders(prev =>
      prev.map(o => (o.id === cancelled.id ? cancelled : o))
    );
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        activeLiveOrder,
        setActiveLiveOrder,
        placeOrder,
        cancelActiveOrder,
        setOrderStage,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be used within OrderProvider');
  return ctx;
}
