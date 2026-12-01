import React, { createContext, useContext, useState, useEffect } from 'react';
import { SAVED_ADDRESSES, AVAILABLE_COUPONS, PRODUCTS } from '../data/mockData';
import { API_BASE } from '../config';

const CartContext = createContext(null);

const BACKEND_CATEGORY_MAP = {
  Dairy: 'dairy-eggs',
  Snacks: 'munchies-snacks',
  Cleaners: 'cleaning',
  'Instant Food': 'instant-food',
  Pantry: 'kitchen-home',
  Pharma: 'pharmacy',
  Drinks: 'beverages',
  Pets: 'baby-pet',
};

const normalizeBackendProduct = (p) => {
  const isUrl = typeof p.image === 'string' && (p.image.startsWith('http') || p.image.startsWith('/'));
  return {
    ...p,
    category: BACKEND_CATEGORY_MAP[p.category] || p.category || 'kitchen-home',
    discountPercent:
      p.discountPercent ??
      p.discount ??
      (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0),
    image: isUrl ? p.image : null,
    emoji: p.emoji || (!isUrl && p.image ? p.image : '📦'),
    rating: p.rating || 4.8,
    deliveryTime: p.deliveryTime || '10 mins',
    tag: p.tag || (p.bestseller ? 'Bestseller' : ''),
    storeId: p.storeId || 'HUB-104',
  };
};

const normalizeBackendUser = (u) => ({
  ...u,
  type: u.type || 'Personal',
  avatar:
    u.avatar ||
    (u.name || 'NC')
      .split(' ')
      .map(p => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  avatarEmoji: u.avatarEmoji || (u.type === 'Work & Office' ? '🏢' : u.type === 'Family Household' ? '🏡' : '👤'),
  isGold: u.isGold !== undefined ? u.isGold : true,
  walletBalance: u.walletBalance !== undefined ? u.walletBalance : 150,
  totalOrders: u.totalOrders || 0,
  totalSavings: u.totalSavings || 0,
});

const DEFAULT_ACCOUNTS = [
  {
    id: 'acc_1',
    name: 'Ananya Sharma',
    email: 'ananya@nearcart.app',
    phone: '+91 98765 43210',
    type: 'Personal',
    avatar: 'AS',
    avatarEmoji: '👩',
    isGold: true,
    walletBalance: 150,
    totalOrders: 14,
    totalSavings: 640,
  },
  {
    id: 'acc_2',
    name: 'Sharma Family (Home)',
    email: 'family.sharma@gmail.com',
    phone: '+91 98765 11223',
    type: 'Family Household',
    avatar: 'SF',
    avatarEmoji: '🏡',
    isGold: true,
    walletBalance: 280,
    totalOrders: 28,
    totalSavings: 1240,
  },
  {
    id: 'acc_3',
    name: 'Innov8 Tech Hub Pantry',
    email: 'pantry@innov8hub.in',
    phone: '+91 98450 99887',
    type: 'Work & Office',
    avatar: 'IH',
    avatarEmoji: '🏢',
    isGold: false,
    walletBalance: 520,
    totalOrders: 9,
    totalSavings: 380,
  },
];

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('nearcart_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem('nearcart_accounts');
      return saved ? JSON.parse(saved) : DEFAULT_ACCOUNTS;
    } catch (e) {
      return DEFAULT_ACCOUNTS;
    }
  });

  const [currentAccount, setCurrentAccount] = useState(() => {
    try {
      const saved = localStorage.getItem('nearcart_current_account');
      return saved ? JSON.parse(saved) : DEFAULT_ACCOUNTS[0];
    } catch (e) {
      return DEFAULT_ACCOUNTS[0];
    }
  });

  const [selectedAddress, setSelectedAddress] = useState(SAVED_ADDRESSES[0]);
  const [savedAddresses, setSavedAddresses] = useState(SAVED_ADDRESSES);
  const [tipAmount, setTipAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [deliveryInstructions, setDeliveryInstructions] = useState([]);
  const [deviceMode, setDeviceMode] = useState('responsive'); // 'responsive' | 'mobile-sim'
  const [toastMessage, setToastMessage] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState(PRODUCTS);
  const [stores, setStores] = useState([
    { id: 'HUB-104', name: 'Indiranagar Hub #104', area: 'Indiranagar', city: 'Bengaluru', active: true, sla: 10 },
  ]);
  const [selectedStoreId, setSelectedStoreId] = useState('all');
  const [controls, setControls] = useState({ orders: true, cod: true, registration: true });

  useEffect(() => {
    try {
      localStorage.setItem('nearcart_cart', JSON.stringify(cartItems));
    } catch (e) {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('nearcart_accounts', JSON.stringify(accounts));
    } catch (e) {}
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem('nearcart_current_account', JSON.stringify(currentAccount));
    } catch (e) {}
  }, [currentAccount]);

  // Sync accounts, products, stores, and controls from backend on mount & poll every 5s
  useEffect(() => {
    let cancelled = false;

    const syncFromBackend = async () => {
      try {
        const [usersRes, prodsRes, storesRes, ctrlsRes] = await Promise.all([
          fetch(`${API_BASE}/users`).then(r => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_BASE}/products`).then(r => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_BASE}/stores`).then(r => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_BASE}/controls`).then(r => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        if (cancelled) return;

        if (Array.isArray(usersRes) && usersRes.length > 0) {
          const normalized = usersRes.map(normalizeBackendUser);
          setAccounts(normalized);
          setCurrentAccount(prev => {
            const match = normalized.find(u => u.id === prev?.id);
            return match || normalized[0];
          });
        }

        if (Array.isArray(prodsRes)) {
          const activeBackend = prodsRes
            .filter(p => p.active !== false)
            .map(normalizeBackendProduct);
          const backendIds = new Set(activeBackend.map(p => p.id));
          const merged = [
            ...activeBackend,
            ...PRODUCTS.filter(p => !backendIds.has(p.id)).map(p => ({ ...p, storeId: p.storeId || 'HUB-104' })),
          ];
          setCatalogProducts(merged);
        }

        if (Array.isArray(storesRes) && storesRes.length > 0) {
          setStores(storesRes);
          setSelectedStoreId(prev => {
            if (prev === 'all') return 'all';
            const found = storesRes.find(s => s.id === prev && s.active !== false);
            return found ? prev : 'all';
          });
        }

        if (ctrlsRes && typeof ctrlsRes === 'object') {
          setControls(ctrlsRes);
        }
      } catch (e) {}
    };

    syncFromBackend();
    const interval = setInterval(syncFromBackend, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const showToast = (text) => {
    setToastMessage(text);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Account management functions
  const updateCurrentAccount = (updatedFields) => {
    const updated = { ...currentAccount, ...updatedFields };
    setCurrentAccount(updated);
    setAccounts(prev => prev.map(acc => (acc.id === updated.id ? updated : acc)));
    try {
      fetch(`${API_BASE}/users/${updated.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      }).catch(() => {});
    } catch (e) {}
    showToast(`Account profile for ${updated.name} updated!`);
  };

  const addNewAccount = (newAccData) => {
    const newId = `USR-${Date.now()}`;
    const initials = newAccData.name
      .split(' ')
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'NC';

    const createdAccount = {
      id: newId,
      name: newAccData.name.trim(),
      email: newAccData.email.trim(),
      phone: newAccData.phone.trim() || '+91 98765 43210',
      type: newAccData.type || 'Personal',
      avatar: initials,
      avatarEmoji: newAccData.avatarEmoji || '👤',
      isGold: newAccData.isGold || false,
      walletBalance: newAccData.walletBalance || 100,
      totalOrders: 0,
      totalSavings: 0,
      address: selectedAddress?.details || 'Indiranagar, Bengaluru',
    };

    setAccounts(prev => [createdAccount, ...prev]);
    setCurrentAccount(createdAccount);
    try {
      fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createdAccount),
      }).catch(() => {});
    } catch (e) {}
    showToast(`Account "${createdAccount.name}" created and switched!`);
  };

  const switchAccount = (accountId) => {
    const found = accounts.find(a => a.id === accountId);
    if (found) {
      setCurrentAccount(found);
      showToast(`Switched to account: ${found.name} (${found.type})`);
    }
  };

  const deleteAccount = (accountId) => {
    if (accounts.length <= 1) {
      showToast('Cannot delete the only remaining account');
      return;
    }
    const remaining = accounts.filter(a => a.id !== accountId);
    setAccounts(remaining);
    if (currentAccount.id === accountId) {
      setCurrentAccount(remaining[0]);
    }
    try {
      fetch(`${API_BASE}/users/${accountId}`, {
        method: 'DELETE',
      }).catch(() => {});
    } catch (e) {}
    showToast('Account removed');
  };

  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`Added ${product.name.slice(0, 24)}... to cart`);
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === productId);
      if (!existing) return prev;
      if (existing.qty <= 1) {
        return prev.filter(item => item.id !== productId);
      }
      return prev.map(item =>
        item.id === productId ? { ...item, qty: item.qty - 1 } : item
      );
    });
  };

  const deleteItem = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    setTipAmount(0);
  };

  const getQuantity = (productId) => {
    const item = cartItems.find(i => i.id === productId);
    return item ? item.qty : 0;
  };

  const toggleDeliveryInstruction = (tag) => {
    setDeliveryInstructions(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const addNewAddress = (addr) => {
    const newAddr = {
      id: `addr_${Date.now()}`,
      ...addr,
    };
    setSavedAddresses(prev => [newAddr, ...prev]);
    setSelectedAddress(newAddr);
    showToast('New address saved!');
  };

  // Calculations
  const itemsSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const mrpTotal = cartItems.reduce((sum, item) => sum + (item.mrp || item.price) * item.qty, 0);
  const totalSavings = Math.max(0, mrpTotal - itemsSubtotal);
  const totalItemCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  // Delivery fee logic: Free delivery threshold is ₹199 or if coupon FREEDEL is active
  let deliveryFee = itemsSubtotal >= 199 || itemsSubtotal === 0 ? 0 : 15;
  if (appliedCoupon?.code === 'FREEDEL') {
    deliveryFee = 0;
  }

  // Small cart handling fee
  const handlingFee = cartItems.length > 0 ? 4 : 0;

  // Coupon discount calculation
  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.code === 'QUICK100') {
      couponDiscount = itemsSubtotal >= 499 ? 100 : 0;
    } else if (appliedCoupon.code === 'NEARCART50') {
      couponDiscount = itemsSubtotal >= 249 ? 50 : 0;
    } else if (appliedCoupon.code === 'CLEAN20') {
      couponDiscount = itemsSubtotal >= 299 ? 40 : 0;
    }
  }

  const grandTotal = Math.max(
    0,
    itemsSubtotal + deliveryFee + handlingFee + tipAmount - couponDiscount
  );

  const applyCoupon = (code) => {
    const found = AVAILABLE_COUPONS.find(c => c.code.toUpperCase() === code.toUpperCase());
    if (!found) {
      showToast('Invalid coupon code');
      return { success: false, message: 'Invalid coupon code' };
    }
    if (itemsSubtotal < found.minOrder) {
      const msg = `Add items worth ₹${found.minOrder - itemsSubtotal} more to apply ${found.code}`;
      showToast(msg);
      return { success: false, message: msg };
    }
    setAppliedCoupon(found);
    showToast(`Coupon ${found.code} applied successfully!`);
    return { success: true };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        deleteItem,
        clearCart,
        getQuantity,
        itemsSubtotal,
        mrpTotal,
        totalSavings,
        totalItemCount,
        deliveryFee,
        handlingFee,
        tipAmount,
        setTipAmount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        couponDiscount,
        grandTotal,
        selectedAddress,
        setSelectedAddress,
        savedAddresses,
        addNewAddress,
        deliveryInstructions,
        toggleDeliveryInstruction,
        deviceMode,
        setDeviceMode,
        toastMessage,
        showToast,
        // Accounts
        accounts,
        currentAccount,
        updateCurrentAccount,
        addNewAccount,
        switchAccount,
        deleteAccount,
        // Catalog, Stores & Controls
        catalogProducts,
        stores,
        selectedStoreId,
        setSelectedStoreId,
        controls,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
