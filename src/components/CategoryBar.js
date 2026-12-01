import React from 'react';
import { CATEGORIES } from '../data/mockData';

export default function CategoryBar({ activeCategory, onSelectCategory }) {
  return (
    <div className="nc-category-bar-wrapper">
      <div className="nc-category-scroll">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={`nc-cat-chip ${isActive ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
              style={{
                backgroundColor: isActive ? '#10893E' : '#FFFFFF',
                color: isActive ? '#FFFFFF' : '#1E293B',
                borderColor: isActive ? '#10893E' : '#E2E8F0',
              }}
            >
              <span className="nc-cat-icon">{cat.icon}</span>
              <span className="nc-cat-label">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
