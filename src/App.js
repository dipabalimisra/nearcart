import React, { useState, useMemo } from 'react';
import './App.css';
import { CartProvider, useCart } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';
import { PRODUCTS, CATEGORIES } from './data/mockData';

// Components
import Navbar from './components/Navbar';
import CategoryBar from './components/CategoryBar';
import BannerSection from './components/BannerSection';
import ProductCard from './components/ProductCard';
import AddressModal from './components/AddressModal';
import CustomerServiceModal from './components/CustomerServiceModal';
import BottomNav from './components/BottomNav';
import DeviceSimulator from './components/DeviceSimulator';
import CartView from './components/CartView';
import SimplePayment from './components/SimplePayment';
import LiveOrderTracker from './components/LiveOrderTracker';
import OrdersView from './components/OrdersView';
import ProfileView from './components/ProfileView';

function MainApp() {
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'categories' | 'cart' | 'checkout' | 'tracking' | 'orders' | 'profile' | 'support'
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('all'); // 'all' | 'bestseller' | 'under50' | 'deals'
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  const { toastMessage, deviceMode, catalogProducts, stores, selectedStoreId, setSelectedStoreId } = useCart();

  const activeStores = useMemo(() => stores.filter((s) => s.active !== false), [stores]);

  // Filter products based on Store, Category, Search Term, and Filter Tag
  const filteredProducts = useMemo(() => {
    const sourceProducts = catalogProducts && catalogProducts.length > 0 ? catalogProducts : PRODUCTS;
    return sourceProducts.filter((item) => {
      // 0. Store Filter
      const matchesStore =
        selectedStoreId === 'all' || !item.storeId || item.storeId === selectedStoreId;

      // 1. Category Filter
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;

      // 2. Search Term Filter
      const matchesSearch =
        !searchTerm.trim() ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));

      // 3. Quick Tag Filter
      let matchesTag = true;
      if (filterTag === 'bestseller') {
        matchesTag = item.rating >= 4.8 || item.tag === 'Bestseller' || item.tag === 'Top Rated' || item.bestseller;
      } else if (filterTag === 'under50') {
        matchesTag = item.price <= 50;
      } else if (filterTag === 'deals') {
        matchesTag = (item.discountPercent || item.discount || 0) >= 15;
      }

      return matchesStore && matchesCategory && matchesSearch && matchesTag;
    });
  }, [catalogProducts, selectedStoreId, activeCategory, searchTerm, filterTag]);

  // Current category metadata
  const currentCatObj = CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <DeviceSimulator>
      <div className="nc-app-root">
        {/* Top Navigation Bar with Search, Support, Account & Cart */}
        <Navbar
          searchTerm={searchTerm}
          setSearchTerm={(term) => {
            setSearchTerm(term);
            if (term && activeTab !== 'home') setActiveTab('home');
          }}
          onOpenAddressModal={() => setIsAddressModalOpen(true)}
          onOpenSupportModal={() => setIsSupportModalOpen(true)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Global Toast Alert */}
        {toastMessage && (
          <div className="nc-toast">
            <span>⚡</span>
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Main Content Area based on Active Tab */}
        <main className="nc-main-viewport">
          {activeTab === 'home' && (
            <>
              {/* Category Horizontal Bar (Desktop/Tablet only; Mobile App uses single-fold 10-Min Categories hub) */}
              {deviceMode !== 'mobile-sim' && (
                <CategoryBar
                  activeCategory={activeCategory}
                  onSelectCategory={(catId) => {
                    setActiveCategory(catId);
                    setSearchTerm('');
                  }}
                />
              )}

              {/* Mobile All-Options Quick Hub (Visible on mobile/app view to keep all options on screen) */}
              {deviceMode === 'mobile-sim' && !searchTerm && (
                <div className="nc-mobile-all-options-hub">
                  <div className="nc-hub-headline">
                    <span>⚡ 10-Min Categories</span>
                    <button
                      type="button"
                      className="nc-hub-see-all-btn"
                      onClick={() => setActiveTab('categories')}
                    >
                      See all ➔
                    </button>
                  </div>
                  <div className="nc-mobile-categories-tight-grid">
                    {CATEGORIES.slice(0, 8).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`nc-mob-tile ${activeCategory === cat.id ? 'active' : ''}`}
                        onClick={() => {
                          setActiveCategory(cat.id);
                        }}
                      >
                        <span className="nc-mob-tile-icon">{cat.icon}</span>
                        <span className="nc-mob-tile-lbl">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Promotional Hero Banners */}
              {!searchTerm && (
                <BannerSection
                  onSelectCategory={(catId) => {
                    setActiveCategory(catId);
                    setActiveTab('home');
                  }}
                />
              )}

              {/* Products Section */}
              <section className="nc-home-main">
                <div className="nc-section-header">
                  <div>
                    <h2 className="nc-section-heading">
                      <span>{currentCatObj?.icon || '⚡'}</span>
                      <span>
                        {searchTerm
                          ? `Results for "${searchTerm}"`
                          : currentCatObj?.label || 'Household Essentials'}
                      </span>
                    </h2>
                    <p className="nc-section-sub">
                      {filteredProducts.length} items available for 10-minute delivery
                    </p>
                  </div>

                  {/* Filter chips */}
                  <div className="nc-filter-tags">
                    {[
                      { id: 'all', label: 'All Items' },
                      { id: 'bestseller', label: '🔥 Bestsellers' },
                      { id: 'under50', label: '🏷️ Under ₹50' },
                      { id: 'deals', label: '💰 Top Deals (15%+ OFF)' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`nc-cat-chip ${filterTag === t.id ? 'active' : ''}`}
                        onClick={() => setFilterTag(t.id)}
                        style={{
                          backgroundColor: filterTag === t.id ? '#0F172A' : '#FFFFFF',
                          color: filterTag === t.id ? '#FFFFFF' : '#475569',
                          borderColor: filterTag === t.id ? '#0F172A' : '#E2E8F0',
                          fontSize: '11px',
                          padding: '4px 10px',
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Dark Store Selector Bar (Synced from Backend) */}
                {activeStores.length > 0 && (
                  <div
                    className="nc-filter-tags"
                    style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>🏬 Dark Store:</span>
                    <button
                      type="button"
                      className={`nc-cat-chip ${selectedStoreId === 'all' ? 'active' : ''}`}
                      onClick={() => setSelectedStoreId('all')}
                      style={{
                        backgroundColor: selectedStoreId === 'all' ? '#10893E' : '#FFFFFF',
                        color: selectedStoreId === 'all' ? '#FFFFFF' : '#334155',
                        borderColor: selectedStoreId === 'all' ? '#10893E' : '#E2E8F0',
                        fontSize: '11px',
                        padding: '4px 10px',
                      }}
                    >
                      All Active Hubs ({activeStores.length})
                    </button>
                    {activeStores.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`nc-cat-chip ${selectedStoreId === st.id ? 'active' : ''}`}
                        onClick={() => setSelectedStoreId(st.id)}
                        style={{
                          backgroundColor: selectedStoreId === st.id ? '#10893E' : '#FFFFFF',
                          color: selectedStoreId === st.id ? '#FFFFFF' : '#334155',
                          borderColor: selectedStoreId === st.id ? '#10893E' : '#E2E8F0',
                          fontSize: '11px',
                          padding: '4px 10px',
                        }}
                      >
                        {st.name} ({st.sla || 10}m)
                      </button>
                    ))}
                  </div>
                )}

                {/* Grid */}
                {filteredProducts.length > 0 ? (
                  <div className="nc-products-grid">
                    {filteredProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="nc-cart-empty">
                    <div className="nc-empty-icon">🔍</div>
                    <h3 className="nc-empty-title">No matching household items found</h3>
                    <p className="nc-empty-sub">
                      Try searching for 'milk', 'eggs', 'chips', 'detergent', 'crocin' or reset your category filters.
                    </p>
                    <button
                      type="button"
                      className="nc-btn-secondary"
                      onClick={() => {
                        setSearchTerm('');
                        setActiveCategory('all');
                        setFilterTag('all');
                      }}
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'categories' && (
            <div className="nc-cat-explorer-container">
              <div className="nc-section-header">
                <div>
                  <h1 className="nc-section-heading">Browse All Categories</h1>
                  <p className="nc-section-sub">Everything for your home delivered in 10 minutes</p>
                </div>
              </div>

              {/* Big category tiles */}
              <div className="nc-cat-grid-screen">
                {CATEGORIES.map((cat) => (
                  <div
                    key={cat.id}
                    className={`nc-cat-big-tile ${activeCategory === cat.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setActiveTab('home');
                    }}
                  >
                    <span className="nc-tile-emoji">{cat.icon}</span>
                    <span className="nc-tile-label">{cat.label}</span>
                  </div>
                ))}
              </div>

              {/* Products in selected category */}
              <div className="nc-section-header">
                <h2 className="nc-section-heading">
                  {currentCatObj?.icon} {currentCatObj?.label} ({filteredProducts.length} items)
                </h2>
              </div>
              <div className="nc-products-grid">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'cart' && (
            <CartView
              onProceedToPayment={() => setActiveTab('checkout')}
              onContinueShopping={() => setActiveTab('home')}
              onOpenAddressModal={() => setIsAddressModalOpen(true)}
            />
          )}

          {activeTab === 'checkout' && (
            <SimplePayment
              onBackToCart={() => setActiveTab('cart')}
              onOrderSuccess={() => setActiveTab('tracking')}
            />
          )}

          {activeTab === 'tracking' && (
            <LiveOrderTracker
              onContinueShopping={() => setActiveTab('home')}
              onViewAllOrders={() => setActiveTab('orders')}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              onTrackLiveOrder={() => setActiveTab('tracking')}
              onStartShopping={() => setActiveTab('home')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView onOpenAddressModal={() => setIsAddressModalOpen(true)} />
          )}

          {activeTab === 'support' && (
            <div className="nc-support-page-view">
              <CustomerServiceModal
                isOpen={true}
                onClose={() => setActiveTab('home')}
                onTrackOrder={() => setActiveTab('tracking')}
              />
            </div>
          )}
        </main>

        {/* Floating Customer Service Action Button (Always available in 1 click) */}
        <button
          type="button"
          className="nc-floating-support-btn"
          onClick={() => setIsSupportModalOpen(true)}
          title="24/7 Priority Support & Customer Service"
        >
          <span className="nc-float-supp-icon">🎧</span>
          <span className="nc-float-supp-lbl">24/7 Help</span>
        </button>

        {/* Bottom Navigation for Mobile & Simulator */}
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Customer Service Hub Modal */}
        <CustomerServiceModal
          isOpen={isSupportModalOpen}
          onClose={() => setIsSupportModalOpen(false)}
          onTrackOrder={() => {
            setIsSupportModalOpen(false);
            setActiveTab('tracking');
          }}
        />

        {/* Address Switcher Modal */}
        <AddressModal
          isOpen={isAddressModalOpen}
          onClose={() => setIsAddressModalOpen(false)}
        />
      </div>
    </DeviceSimulator>
  );
}

export default function App() {
  return (
    <CartProvider>
      <OrderProvider>
        <MainApp />
      </OrderProvider>
    </CartProvider>
  );
}
