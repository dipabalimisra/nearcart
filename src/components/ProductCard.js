import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, removeFromCart, getQuantity } = useCart();
  const [imageError, setImageError] = useState(false);
  const qty = getQuantity(product.id);

  return (
    <div className="nc-product-card">
      {/* Top badges */}
      <div className="nc-product-top-row">
        <div className="nc-product-eta">
          <span>⚡</span> {product.deliveryTime || '10 mins'}
        </div>
        {product.discountPercent > 0 && (
          <div className="nc-product-discount">
            {product.discountPercent}% OFF
          </div>
        )}
      </div>

      {/* Image container */}
      <div className="nc-product-img-wrapper">
        {!imageError && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="nc-product-img"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="nc-product-emoji-fallback">
            {product.emoji || '📦'}
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="nc-product-body">
        <div className="nc-product-unit">{product.unit}</div>
        <h3 className="nc-product-name" title={product.name}>
          {product.name}
        </h3>
        {product.brand && (
          <div className="nc-product-brand">{product.brand}</div>
        )}

        {/* Price & Add to Cart button */}
        <div className="nc-product-footer">
          <div className="nc-price-col">
            <span className="nc-price-current">₹{product.price}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="nc-price-mrp">₹{product.mrp}</span>
            )}
          </div>

          <div className="nc-action-col">
            {qty === 0 ? (
              <button
                type="button"
                className="nc-add-btn"
                onClick={() => addToCart(product)}
              >
                ADD
              </button>
            ) : (
              <div className="nc-stepper">
                <button
                  type="button"
                  className="nc-step-btn"
                  onClick={() => removeFromCart(product.id)}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="nc-step-qty">{qty}</span>
                <button
                  type="button"
                  className="nc-step-btn"
                  onClick={() => addToCart(product)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
