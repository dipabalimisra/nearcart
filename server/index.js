const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { loadDB, saveDB } = require('./db');

// Lightweight zero-dependency .env loader
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) return;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (key && process.env[key] === undefined) {
        process.env[key] = val;
      }
    });
}

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(s => s.trim())
  : '*';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────────
//  PERSISTENT DATA STORE (JSON file DB; swap to PostgreSQL/Prisma in production)
// ─────────────────────────────────────────────
const db = loadDB();
const persist = () => saveDB(db);

// Admin credentials & token signing secret
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'nearcart-master-2024';
const TOKEN_SECRET = process.env.TOKEN_SECRET || `${ADMIN_SECRET}-hmac-key`;
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch (e) {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized. Please log in to Admin Panel.' });
  }
  req.adminUser = decoded;
  next();
}

function requireSuperAdmin(req, res, next) {
  requireAdmin(req, res, () => {
    if (req.adminUser.role !== 'super_admin') {
      return res.status(403).json({ error: 'Forbidden. Master Admin access required.' });
    }
    next();
  });
}

// ─────────────────────────────────────────────
//  ADMIN PORTAL (Human-friendly UI)
// ─────────────────────────────────────────────
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// ─────────────────────────────────────────────
//  DEVELOPER API CONSOLE
// ─────────────────────────────────────────────
const renderDevConsole = (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>NearCart — Developer API Console</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Plus Jakarta Sans',sans-serif;background:#0B1120;color:#F8FAFC;padding:32px 20px;line-height:1.6}
    .container{max-width:980px;margin:0 auto}
    .header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1E293B;padding-bottom:20px;margin-bottom:24px;flex-wrap:wrap;gap:16px}
    .brand{display:flex;align-items:center;gap:10px}
    .logo{width:38px;height:38px;background:#10893E;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px}
    .title{font-size:22px;font-weight:800}
    .pill{padding:4px 14px;border-radius:999px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px}
    .pill-green{background:#064E3B;color:#34D399;border:1px solid #059669}
    .pulse{width:8px;height:8px;background:#34D399;border-radius:50%;animation:pulse 1.2s infinite}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
    .btn{background:#10893E;color:#fff;text-decoration:none;padding:8px 18px;border-radius:999px;font-size:13px;font-weight:700;border:none;cursor:pointer}
    .btn:hover{background:#0B6B2F}
    .btn-admin{background:#7C3AED}
    .btn-admin:hover{background:#6D28D9}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-bottom:24px}
    .stat-card{background:#1E293B;border:1px solid #334155;border-radius:12px;padding:18px}
    .stat-val{font-size:24px;font-weight:800;color:#38BDF8}
    .stat-lbl{font-size:12px;color:#94A3B8}
    .card{background:#1E293B;border:1px solid #334155;border-radius:12px;padding:22px;margin-bottom:24px}
    .card h2{font-size:16px;font-weight:800;margin-bottom:12px;display:flex;align-items:center;gap:8px}
    .order-item{background:#0F172A;border:1px solid #334155;border-radius:8px;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:13px}
    .order-id{font-weight:700;color:#38BDF8;font-family:'JetBrains Mono',monospace}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">
        <div class="logo">⚡</div>
        <div>
          <div class="title">NearCart — Developer API Console</div>
          <div style="font-size:12px;color:#94A3B8">Persistent Store Engine · Port ${PORT}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span class="pill pill-green"><span class="pulse"></span> ONLINE</span>
        <a href="/admin" class="btn btn-admin">🔑 Admin Control Panel ➔</a>
        <a href="/" class="btn">Open App ➔</a>
      </div>
    </div>
    <div class="grid">
      <div class="stat-card"><div class="stat-val">${PORT}</div><div class="stat-lbl">Server Port</div></div>
      <div class="stat-card"><div class="stat-val">${db.orders.length}</div><div class="stat-lbl">Total Orders</div></div>
      <div class="stat-card"><div class="stat-val">${db.stores.length}</div><div class="stat-lbl">Dark Stores</div></div>
      <div class="stat-card"><div class="stat-val">${db.products.length}</div><div class="stat-lbl">Products in Catalog</div></div>
    </div>
    <div class="card">
      <h2>📦 Recent Orders</h2>
      ${db.orders.slice(0, 10).map(o => `
        <div class="order-item">
          <div>
            <span class="order-id">${o.id}</span> • <strong>${(o.items || []).length} items</strong>
            <div style="font-size:11px;color:#94A3B8;margin-top:2px">📍 ${o.address} • Customer: ${o.userName || '-'} • Store: ${o.storeId || 'HUB-104'}</div>
          </div>
          <div style="text-align:right">
            <strong style="color:#34D399;font-size:15px">₹${o.total}</strong>
            <div style="font-size:10px;color:#94A3B8">${o.paymentMethod} • ${o.status}</div>
          </div>
        </div>`).join('')}
    </div>
  </div>
</body>
</html>`);
};
app.get('/dev', renderDevConsole);

// ─────────────────────────────────────────────
//  AUTH ROUTES (Master Admin & Store Owner)
// ─────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { role, secret, storeId, pin } = req.body;

  if (role === 'store_owner') {
    const store = db.stores.find(s => s.id === storeId);
    if (!store) return res.status(404).json({ error: 'Store not found' });
    const expectedPin = store.ownerPin || '1234';
    if (String(pin) !== String(expectedPin)) {
      return res.status(401).json({ error: 'Invalid Store Owner PIN' });
    }
    const token = signToken({ role: 'store_owner', storeId: store.id, name: store.manager || store.name });
    return res.json({ success: true, token, user: { role: 'store_owner', storeId: store.id, name: store.manager || store.name, storeName: store.name } });
  }

  if (secret !== ADMIN_SECRET) {
    return res.status(401).json({ error: 'Invalid Master Admin secret key' });
  }
  const token = signToken({ role: 'super_admin', name: 'Master Admin' });
  res.json({ success: true, token, user: { role: 'super_admin', name: 'Master Admin' } });
});

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ success: true, user: req.adminUser });
});

// ─────────────────────────────────────────────
//  REST API ROUTES
// ─────────────────────────────────────────────

// Health
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'NearCart 10-Minute Dark Store API Engine',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: Date.now(),
    totalOrdersLogged: db.orders.length,
    persistentDb: true,
    razorpayConfigured: !!(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET),
  });
});

// Admin stats
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const isOwner = req.adminUser.role === 'store_owner';
  const scopeOrders = isOwner ? db.orders.filter(o => o.storeId === req.adminUser.storeId) : db.orders;
  const scopeProducts = isOwner ? db.products.filter(p => p.storeId === req.adminUser.storeId) : db.products;
  const scopeLedger = isOwner ? db.ledger.filter(l => l.storeId === req.adminUser.storeId) : db.ledger;

  const totalRevenue = scopeOrders.reduce((s, o) => s + (o.total || 0), 0);
  const platformEarnings = scopeLedger.reduce((s, l) => s + (l.platformEarning || 0), 0);
  const activeStores = db.stores.filter(s => s.active).length;
  const openChats = db.chatMessages.filter(c => c.status === 'open').length;

  res.json({
    totalOrders: scopeOrders.length,
    totalRevenue,
    platformEarnings,
    totalUsers: db.users.length,
    totalProducts: scopeProducts.length,
    totalStores: db.stores.length,
    activeStores,
    openSupportChats: openChats,
  });
});

// Master controls (public GET for customer app, super_admin PUT)
app.get('/api/controls', (req, res) => res.json(db.controls));
app.put('/api/controls', requireSuperAdmin, (req, res) => {
  db.controls = { ...db.controls, ...req.body };
  persist();
  res.json({ success: true, controls: db.controls });
});

// Commission & Payout Ledger
app.get('/api/ledger', requireAdmin, (req, res) => {
  if (req.adminUser.role === 'store_owner') {
    return res.json(db.ledger.filter(l => l.storeId === req.adminUser.storeId));
  }
  res.json(db.ledger);
});

app.post('/api/ledger/:id/settle', requireSuperAdmin, (req, res) => {
  const entry = db.ledger.find(l => l.id === req.params.id);
  if (!entry) return res.status(404).json({ error: 'Ledger entry not found' });
  entry.status = 'settled';
  entry.settledAt = Date.now();
  persist();
  res.json({ success: true, entry });
});

// Orders
app.get('/api/orders', (req, res) => {
  if (req.query.storeId) {
    return res.json(db.orders.filter(o => o.storeId === req.query.storeId));
  }
  res.json(db.orders);
});

app.get('/api/orders/:id', (req, res) => {
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.post('/api/orders', (req, res) => {
  const {
    id,
    cartItems,
    items,
    itemsTotal,
    deliveryFee,
    handlingFee,
    discount,
    tip,
    total,
    paymentMethod,
    address,
    addressLabel,
    instructions,
    storeId,
    timestamp,
    status,
    stage,
    etaMinutes,
    rider,
    userId,
    userName,
  } = req.body;

  const targetStoreId = storeId || 'HUB-104';
  const store = db.stores.find(s => s.id === targetStoreId) || db.stores[0];
  const orderTotal = total || 100;
  const baseItemsTotal = itemsTotal || orderTotal;
  const commPct = store?.commissionPercent ?? 5;
  const platFee = store?.platformFee ?? 5;
  const commAmt = Math.round((baseItemsTotal * commPct) / 100);
  const platformEarning = commAmt + platFee;
  const isCOD = String(paymentMethod || '').toLowerCase().includes('cash');

  const newOrder = {
    id: id || `NC-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: timestamp || Date.now(),
    status: status || 'Order Confirmed',
    stage: stage || 1,
    etaMinutes: etaMinutes !== undefined ? etaMinutes : 10,
    items: cartItems || items || [],
    itemsTotal: baseItemsTotal,
    deliveryFee: deliveryFee || 0,
    handlingFee: handlingFee || 0,
    discount: discount || 0,
    tip: tip || 0,
    total: orderTotal,
    paymentMethod: paymentMethod || 'Cash on Delivery',
    address: address || 'Indiranagar, Bengaluru',
    addressLabel: addressLabel || 'Home',
    instructions: instructions || [],
    storeId: targetStoreId,
    userId: userId || 'USR-001',
    userName: userName || 'Guest',
    rider: rider || { name: 'Rahul Verma', rating: 4.9, phone: '+91 98451 90234' },
    commissionAmount: commAmt,
    platformFee: platFee,
  };

  const existingIdx = db.orders.findIndex(o => o.id === newOrder.id);
  if (existingIdx !== -1) {
    db.orders[existingIdx] = { ...db.orders[existingIdx], ...newOrder };
  } else {
    db.orders.unshift(newOrder);
    if (userId) {
      const user = db.users.find(u => u.id === userId);
      if (user) {
        user.totalOrders = (user.totalOrders || 0) + 1;
        user.totalSpend = (user.totalSpend || 0) + orderTotal;
      }
    }

    // Record commission & payout ledger entry
    db.ledger.unshift({
      id: `LDG-${newOrder.id.replace('NC-', '')}`,
      orderId: newOrder.id,
      storeId: targetStoreId,
      storeName: store?.name || targetStoreId,
      paymentType: isCOD ? 'cod_due' : 'online_split',
      paymentMethod: newOrder.paymentMethod,
      orderTotal,
      commissionPercent: commPct,
      commissionAmount: commAmt,
      platformFee: platFee,
      platformEarning,
      storePayout: isCOD ? 0 : Math.max(0, orderTotal - platformEarning),
      status: isCOD ? 'due_from_store' : 'settled_pending',
      timestamp: newOrder.timestamp,
    });
  }

  persist();
  res.status(201).json({ success: true, order: newOrder });
});

app.put('/api/orders/:id/status', (req, res) => {
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.status = req.body.status || order.status;
  if (req.body.stage !== undefined) order.stage = req.body.stage;
  if (req.body.etaMinutes !== undefined) order.etaMinutes = req.body.etaMinutes;
  persist();
  res.json({ success: true, order });
});

// Products
app.get('/api/products', (req, res) => res.json(db.products));
app.get('/api/products/:id', (req, res) => {
  const p = db.products.find(p => p.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  res.json(p);
});
app.post('/api/products', requireAdmin, (req, res) => {
  const p = {
    id: `P${String(Date.now()).slice(-5)}`,
    active: true,
    storeId: req.adminUser.role === 'store_owner' ? req.adminUser.storeId : (req.body.storeId || 'HUB-104'),
    ...req.body,
  };
  db.products.push(p);
  persist();
  res.status(201).json({ success: true, product: p });
});
app.put('/api/products/:id', requireAdmin, (req, res) => {
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  db.products[idx] = { ...db.products[idx], ...req.body };
  persist();
  res.json({ success: true, product: db.products[idx] });
});
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  db.products.splice(idx, 1);
  persist();
  res.json({ success: true, message: 'Product deleted' });
});

// Users
app.get('/api/users', (req, res) => res.json(db.users));
app.get('/api/users/:id', (req, res) => {
  const u = db.users.find(u => u.id === req.params.id);
  if (!u) return res.status(404).json({ error: 'User not found' });
  res.json(u);
});
app.post('/api/users', (req, res) => {
  const { id, name, email, phone, type, avatar, avatarEmoji, isGold, walletBalance, address } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const newUser = {
    id: id || `USR-${Date.now()}`,
    name,
    email: email || `${name.toLowerCase().replace(/\s+/g, '')}@nearcart.app`,
    phone: phone || '+91 98765 00000',
    joinedDate: Date.now(),
    totalOrders: 0,
    totalSpend: 0,
    totalSavings: 0,
    walletBalance: walletBalance !== undefined ? walletBalance : 100,
    address: address || 'Indiranagar, Bengaluru',
    active: true,
    type: type || 'Personal',
    avatar: avatar || name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'NC',
    avatarEmoji: avatarEmoji || '👤',
    isGold: !!isGold,
    suspended: false,
  };
  const existingIdx = db.users.findIndex(u => u.id === newUser.id);
  if (existingIdx !== -1) {
    db.users[existingIdx] = { ...db.users[existingIdx], ...newUser };
    persist();
    return res.status(200).json({ success: true, user: db.users[existingIdx] });
  }
  db.users.unshift(newUser);
  persist();
  res.status(201).json({ success: true, user: newUser });
});
app.put('/api/users/:id', (req, res) => {
  const idx = db.users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  db.users[idx] = { ...db.users[idx], ...req.body };
  persist();
  res.json({ success: true, user: db.users[idx] });
});
app.put('/api/users/:id/suspend', requireAdmin, (req, res) => {
  const u = db.users.find(u => u.id === req.params.id);
  if (!u) return res.status(404).json({ error: 'User not found' });
  u.suspended = req.body.suspended;
  persist();
  res.json({ success: true, user: u });
});
app.delete('/api/users/:id', (req, res) => {
  const idx = db.users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  db.users.splice(idx, 1);
  persist();
  res.json({ success: true, message: 'User deleted' });
});

// Stores
app.get('/api/stores', (req, res) => {
  // Strip ownerPin from public store list
  res.json(db.stores.map(({ ownerPin, ...rest }) => rest));
});
app.post('/api/stores', requireSuperAdmin, (req, res) => {
  const s = {
    id: `HUB-${Math.floor(100 + Math.random() * 900)}`,
    active: true,
    riders: 0,
    commissionPercent: 5,
    platformFee: 5,
    ownerPin: String(Math.floor(1000 + Math.random() * 9000)),
    ...req.body,
  };
  db.stores.push(s);
  persist();
  res.status(201).json({ success: true, store: s });
});
app.put('/api/stores/:id', requireAdmin, (req, res) => {
  const idx = db.stores.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Store not found' });
  db.stores[idx] = { ...db.stores[idx], ...req.body };
  persist();
  res.json({ success: true, store: db.stores[idx] });
});
app.delete('/api/stores/:id', requireSuperAdmin, (req, res) => {
  const idx = db.stores.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Store not found' });
  db.stores.splice(idx, 1);
  persist();
  res.json({ success: true });
});

// Chat / Support
app.get('/api/chat', (req, res) => {
  if (req.query.userId) {
    return res.json(db.chatMessages.filter(c => c.userId === req.query.userId));
  }
  res.json(db.chatMessages);
});
app.post('/api/chat', (req, res) => {
  const msg = {
    id: req.body.id || `CHAT-${Date.now()}`,
    timestamp: Date.now(),
    status: 'open',
    agentReply: '',
    ...req.body,
  };
  db.chatMessages.unshift(msg);
  persist();
  res.status(201).json({ success: true, chat: msg });
});
app.post('/api/chat/:id/reply', requireAdmin, (req, res) => {
  const chat = db.chatMessages.find(c => c.id === req.params.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  chat.agentReply = req.body.reply;
  chat.status = 'resolved';
  persist();
  res.json({ success: true, chat });
});

// Payment (Razorpay-ready + Signature Verification)
app.post('/api/payment/create-order', (req, res) => {
  const { amount, currency = 'INR', receipt } = req.body;
  if (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET) {
    return res.json({
      success: true,
      mode: 'razorpay_live_ready',
      keyId: RAZORPAY_KEY_ID,
      razorpayOrderId: `order_${Date.now()}`,
      amount: Math.round((amount || 100) * 100),
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
    });
  }
  res.json({
    success: true,
    mode: 'test_simulation',
    razorpayOrderId: `order_sim_${Date.now()}`,
    amount: Math.round((amount || 100) * 100),
    currency,
  });
});

app.post('/api/payment/verify', (req, res) => {
  const { orderId, paymentMethod, amount, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (RAZORPAY_KEY_SECRET && razorpay_order_id && razorpay_payment_id && razorpay_signature) {
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto.createHmac('sha256', RAZORPAY_KEY_SECRET).update(body).digest('hex');
    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Invalid Razorpay payment signature' });
    }
    return res.json({
      success: true,
      verified: true,
      mode: 'razorpay',
      transactionId: razorpay_payment_id,
      orderId,
      amount,
      paymentMethod,
    });
  }

  res.json({
    success: true,
    verified: true,
    mode: 'test_simulation',
    message: 'Payment verified and confirmed',
    transactionId: `TXN-${Date.now()}`,
    orderId: orderId || `NC-${Math.floor(1000 + Math.random() * 9000)}`,
    amount,
    paymentMethod: paymentMethod || 'Cash on Delivery',
  });
});

// ─────────────────────────────────────────────
//  SERVE REACT PRODUCTION BUILD AT '/' IF PRESENT (Single-Server Deploy)
// ─────────────────────────────────────────────
const buildDir = path.join(__dirname, '..', 'build');
if (fs.existsSync(buildDir)) {
  app.use(express.static(buildDir));
  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/api') &&
      !req.path.startsWith('/admin') &&
      !req.path.startsWith('/dev')
    ) {
      return res.sendFile(path.join(buildDir, 'index.html'));
    }
    next();
  });
} else {
  app.get('/', renderDevConsole);
}

app.listen(PORT, () => {
  console.log(`\n⚡ NearCart Backend running on http://localhost:${PORT}`);
  console.log(`🔧 Developer API Console:  http://localhost:${PORT}/dev`);
  console.log(`🔑 Admin Control Panel:    http://localhost:${PORT}/admin`);
  console.log(`📱 Customer App:           ${fs.existsSync(buildDir) ? `http://localhost:${PORT}/` : 'http://localhost:3000'}\n`);
});
