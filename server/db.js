const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const DEFAULT_DATA = {
  stores: [
    {
      id: 'HUB-104',
      name: 'Indiranagar Hub #104',
      city: 'Bengaluru',
      area: 'Indiranagar',
      active: true,
      manager: 'Vikram Sharma',
      phone: '+91 98451 00104',
      address: '12th Main, 100ft Road, Indiranagar, Bengaluru',
      sla: 10,
      riders: 5,
      latitude: 12.9716,
      longitude: 77.6412,
      commissionPercent: 5,
      platformFee: 5,
      ownerPin: '1040',
    },
    {
      id: 'HUB-201',
      name: 'Koramangala Hub #201',
      city: 'Bengaluru',
      area: 'Koramangala',
      active: true,
      manager: 'Priya Nair',
      phone: '+91 98451 00201',
      address: '5th Block, 80ft Road, Koramangala, Bengaluru',
      sla: 10,
      riders: 4,
      latitude: 12.9279,
      longitude: 77.6271,
      commissionPercent: 5,
      platformFee: 5,
      ownerPin: '2010',
    },
    {
      id: 'HUB-305',
      name: 'HSR Layout Hub #305',
      city: 'Bengaluru',
      area: 'HSR Layout',
      active: false,
      manager: 'Arun Kumar',
      phone: '+91 98451 00305',
      address: 'Sector 4, 27th Main, HSR Layout, Bengaluru',
      sla: 12,
      riders: 3,
      latitude: 12.9116,
      longitude: 77.6389,
      commissionPercent: 5,
      platformFee: 5,
      ownerPin: '3050',
    },
  ],
  products: [
    { id: 'P001', name: 'Amul Taaza Homogenised Toned Milk', category: 'Dairy', price: 66, mrp: 66, stock: 120, unit: '1 L', brand: 'Amul', storeId: 'HUB-104', active: true, image: '🥛', discount: 0, bestseller: true },
    { id: 'P002', name: 'Farm Fresh White Eggs (12)', category: 'Dairy', price: 94, mrp: 99, stock: 60, unit: '12 pcs', brand: 'Farm Fresh', storeId: 'HUB-104', active: true, image: '🥚', discount: 5, bestseller: true },
    { id: 'P003', name: 'Surf Excel Matic Liquid Detergent', category: 'Cleaners', price: 219, mrp: 269, stock: 35, unit: '1 kg', brand: 'Surf Excel', storeId: 'HUB-104', active: true, image: '🧴', discount: 19, bestseller: false },
    { id: 'P004', name: 'Lays Classic Salted Chips', category: 'Snacks', price: 20, mrp: 20, stock: 200, unit: '26g', brand: "Lay's", storeId: 'HUB-104', active: true, image: '🍟', discount: 0, bestseller: true },
    { id: 'P005', name: 'Vim Lemon Dishwash Gel', category: 'Cleaners', price: 155, mrp: 185, stock: 48, unit: '500 ml', brand: 'Vim', storeId: 'HUB-104', active: true, image: '🫧', discount: 16, bestseller: false },
    { id: 'P006', name: 'Parle-G Original Glucose Biscuits', category: 'Snacks', price: 10, mrp: 10, stock: 400, unit: '100g', brand: 'Parle', storeId: 'HUB-104', active: true, image: '🍪', discount: 0, bestseller: true },
    { id: 'P007', name: 'Kissan Mixed Fruit Jam', category: 'Pantry', price: 105, mrp: 125, stock: 30, unit: '500g', brand: 'Kissan', storeId: 'HUB-104', active: true, image: '🍯', discount: 16, bestseller: false },
    { id: 'P008', name: 'Maggi 2-Minute Noodles (Pack of 6)', category: 'Instant Food', price: 108, mrp: 120, stock: 55, unit: '6 × 70g', brand: 'Maggi', storeId: 'HUB-104', active: true, image: '🍜', discount: 10, bestseller: true },
    { id: 'P009', name: 'Britannia Milk Bikis', category: 'Snacks', price: 10, mrp: 10, stock: 300, unit: '75g', brand: 'Britannia', storeId: 'HUB-201', active: true, image: '🍪', discount: 0, bestseller: false },
    { id: 'P010', name: 'Dettol Original Soap', category: 'Pharma', price: 44, mrp: 48, stock: 70, unit: '75g', brand: 'Dettol', storeId: 'HUB-104', active: true, image: '🧼', discount: 8, bestseller: false },
  ],
  users: [
    { id: 'USR-001', name: 'Rohit Mehta', email: 'rohit@email.com', phone: '+91 98765 43210', joinedDate: Date.now() - 86400000 * 60, totalOrders: 18, totalSpend: 4320, address: 'Flat 402, Green Valley Heights, Indiranagar', active: true, type: 'Personal', suspended: false },
    { id: 'USR-002', name: 'Priya Sharma', email: 'priya@email.com', phone: '+91 91234 56789', joinedDate: Date.now() - 86400000 * 30, totalOrders: 7, totalSpend: 1890, address: 'Block B, Prestige Shantiniketan, Whitefield', active: true, type: 'Family Household', suspended: false },
    { id: 'USR-003', name: 'Innov8 Tech Hub', email: 'office@innov8.in', phone: '+91 80123 00456', joinedDate: Date.now() - 86400000 * 90, totalOrders: 42, totalSpend: 18750, address: 'Level 3, Innov8 Coworking, MG Road', active: true, type: 'Work & Office', suspended: false },
    { id: 'USR-004', name: 'Ananya Krishnan', email: 'ananya@email.com', phone: '+91 99887 65432', joinedDate: Date.now() - 86400000 * 10, totalOrders: 2, totalSpend: 450, address: 'Apt 12, Sobha Iris, HSR Layout', active: true, type: 'Personal', suspended: false },
  ],
  orders: [
    { id: 'NC-8924', timestamp: Date.now() - 3600000, status: 'Delivered', items: [{ name: 'Amul Taaza Homogenised Toned Milk', qty: 2, price: 66 }, { name: 'Farm Fresh White Eggs (12)', qty: 1, price: 94 }], itemsTotal: 226, total: 295, paymentMethod: 'UPI (Google Pay)', address: 'Flat 402, Green Valley Heights, Indiranagar', userId: 'USR-001', userName: 'Rohit Mehta', storeId: 'HUB-104', rider: { name: 'Rahul Verma', rating: 4.9, phone: '+91 98451 90234' } },
    { id: 'NC-8742', timestamp: Date.now() - 86400000, status: 'Delivered', items: [{ name: 'Surf Excel Matic Liquid Detergent', qty: 1, price: 219 }, { name: 'Vim Lemon Dishwash Gel', qty: 1, price: 155 }], itemsTotal: 374, total: 508, paymentMethod: 'Cash on Delivery', address: 'Block B, Prestige Shantiniketan, Whitefield', userId: 'USR-002', userName: 'Priya Sharma', storeId: 'HUB-104', rider: { name: 'Deepak Rawat', rating: 4.8, phone: '+91 98450 67890' } },
    { id: 'NC-8601', timestamp: Date.now() - 86400000 * 2, status: 'Delivered', items: [{ name: 'Maggi 2-Minute Noodles (Pack of 6)', qty: 3, price: 108 }, { name: 'Lays Classic Salted Chips', qty: 5, price: 20 }], itemsTotal: 424, total: 724, paymentMethod: 'UPI (PhonePe)', address: 'Level 3, Innov8 Coworking, MG Road', userId: 'USR-003', userName: 'Innov8 Tech Hub', storeId: 'HUB-104', rider: { name: 'Ravi Kumar', rating: 4.7, phone: '+91 98451 11223' } },
  ],
  chatMessages: [
    { id: 'CHAT-001', userId: 'USR-001', userName: 'Rohit Mehta', orderId: 'NC-8924', message: 'Where is my order?', timestamp: Date.now() - 7200000, sender: 'user', status: 'resolved', agentReply: 'Your order was delivered at 3:45 PM. Hope you enjoyed it!' },
    { id: 'CHAT-002', userId: 'USR-002', userName: 'Priya Sharma', orderId: 'NC-8742', message: 'I received damaged eggs, need a refund', timestamp: Date.now() - 3600000, sender: 'user', status: 'open', agentReply: '' },
    { id: 'CHAT-003', userId: 'USR-003', userName: 'Innov8 Tech Hub', orderId: 'NC-8601', message: 'Can I get a GST invoice for my office?', timestamp: Date.now() - 1800000, sender: 'user', status: 'open', agentReply: '' },
  ],
  ledger: [
    { id: 'LDG-8924', orderId: 'NC-8924', storeId: 'HUB-104', storeName: 'Indiranagar Hub #104', paymentType: 'online_split', paymentMethod: 'UPI (Google Pay)', orderTotal: 295, commissionPercent: 5, commissionAmount: 11, platformFee: 5, platformEarning: 16, storePayout: 279, status: 'settled', timestamp: Date.now() - 3600000 },
    { id: 'LDG-8742', orderId: 'NC-8742', storeId: 'HUB-104', storeName: 'Indiranagar Hub #104', paymentType: 'cod_due', paymentMethod: 'Cash on Delivery', orderTotal: 508, commissionPercent: 5, commissionAmount: 19, platformFee: 5, platformEarning: 24, storePayout: 0, status: 'due_from_store', timestamp: Date.now() - 86400000 },
    { id: 'LDG-8601', orderId: 'NC-8601', storeId: 'HUB-104', storeName: 'Indiranagar Hub #104', paymentType: 'online_split', paymentMethod: 'UPI (PhonePe)', orderTotal: 724, commissionPercent: 5, commissionAmount: 21, platformFee: 5, platformEarning: 26, storePayout: 698, status: 'settled_pending', timestamp: Date.now() - 86400000 * 2 },
  ],
  controls: {
    orders: true,
    cod: true,
    registration: true,
  },
};

function loadDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf8');
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      stores: parsed.stores || DEFAULT_DATA.stores,
      products: parsed.products || DEFAULT_DATA.products,
      users: parsed.users || DEFAULT_DATA.users,
      orders: parsed.orders || DEFAULT_DATA.orders,
      chatMessages: parsed.chatMessages || DEFAULT_DATA.chatMessages,
      ledger: parsed.ledger || DEFAULT_DATA.ledger,
      controls: parsed.controls || DEFAULT_DATA.controls,
    };
  } catch (err) {
    console.error('Failed to read db.json, falling back to defaults:', err.message);
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function saveDB(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

module.exports = { loadDB, saveDB };
