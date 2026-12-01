import React, { useState, useEffect } from 'react';
import { PROMO_BANNERS } from '../data/mockData';
import { useCart } from '../context/CartContext';

export default function BannerSection({ onSelectCategory }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { applyCoupon } = useCart();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % PROMO_BANNERS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const banner = PROMO_BANNERS[currentSlide];

  return (
    <div className="nc-banner-container">
      <div
        className="nc-banner-card"
        style={{ background: banner.bgGradient }}
        onClick={() => {
          if (banner.actionCategory) onSelectCategory(banner.actionCategory);
          if (banner.code) applyCoupon(banner.code);
        }}
      >
        <div className="nc-banner-content">
          <div className="nc-banner-badge" style={{ backgroundColor: banner.badgeBg }}>
            {banner.tag}
          </div>
          <h2 className="nc-banner-title">{banner.title}</h2>
          <p className="nc-banner-subtitle">{banner.subtitle}</p>
          <div className="nc-banner-code-btn">
            <span>Use Code: <strong>{banner.code}</strong></span>
            <span className="nc-banner-arrow">→</span>
          </div>
        </div>
        <div className="nc-banner-dots">
          {PROMO_BANNERS.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              className={`nc-banner-dot ${idx === currentSlide ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide(idx);
              }}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
