import React, { useState, useEffect } from 'react';

export default function LiveTrackingMap({
  order,
  isOutForDelivery = true,
  onCallRider,
}) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [riderProgress, setRiderProgress] = useState(55); // 0 to 100% along the path
  const [mapStyle, setMapStyle] = useState('streets'); // 'streets' | 'satellite'

  // Animate rider along the route continuously while Out for Delivery
  useEffect(() => {
    if (!isOutForDelivery) return;

    const interval = setInterval(() => {
      setRiderProgress((prev) => {
        if (prev >= 96) return 96; // Stay near door until delivered
        return prev + 1.2;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOutForDelivery]);

  // Route path coordinates (SVG viewBox: 0 0 700 380)
  // Store: (80, 80) -> Turn 1: (260, 80) -> Turn 2: (260, 240) -> Turn 3: (480, 240) -> Customer: (600, 310)
  const routePoints = [
    { x: 80, y: 80, name: 'NearCart Dark Store #104' },
    { x: 260, y: 80, name: '100ft Road Junction' },
    { x: 260, y: 240, name: '12th Main Road' },
    { x: 480, y: 240, name: 'CMH Road Cross' },
    { x: 600, y: 310, name: 'Flat 402, Green Valley' },
  ];

  // Calculate current rider coordinates based on progress percentage
  const calculateRiderPos = (pct) => {
    // Total segments: 4
    const clamped = Math.max(0, Math.min(100, pct));
    const segmentCount = routePoints.length - 1;
    const totalFraction = clamped / 100;
    const currentSegmentIndex = Math.min(
      Math.floor(totalFraction * segmentCount),
      segmentCount - 1
    );
    const segmentFraction =
      (totalFraction * segmentCount) - currentSegmentIndex;

    const p1 = routePoints[currentSegmentIndex];
    const p2 = routePoints[currentSegmentIndex + 1];

    const currentX = p1.x + (p2.x - p1.x) * segmentFraction;
    const currentY = p1.y + (p2.y - p1.y) * segmentFraction;

    return { x: currentX, y: currentY, currentSegment: currentSegmentIndex };
  };

  const riderPos = calculateRiderPos(riderProgress);
  const remainingDistanceM = Math.max(
    30,
    Math.round((1 - riderProgress / 100) * 1200)
  );
  const remainingMins = Math.max(
    1,
    Math.ceil(remainingDistanceM / 220)
  );

  const currentStreet =
    riderPos.currentSegment === 0
      ? 'Speeding along 100ft Express Road'
      : riderPos.currentSegment === 1
      ? 'Navigating 12th Main Boulevard'
      : riderPos.currentSegment === 2
      ? 'Turning onto CMH Road Cross'
      : 'Entering 14th Cross Residential Lane';

  return (
    <div className={`nc-live-map-card ${mapStyle}`}>
      {/* Map Header with HUD Telemetry */}
      <div className="nc-map-hud-header">
        <div className="nc-hud-left">
          <div className="nc-hud-live-tag">
            <span className="nc-live-pulse-dot" />
            <span>LIVE GPS TRACKING</span>
          </div>
          <div className="nc-hud-eta">
            Rider is <strong>{remainingDistanceM}m</strong> away • Arriving in ~<strong>{remainingMins} mins</strong>
          </div>
          <div className="nc-hud-street">📍 {currentStreet}</div>
        </div>

        <div className="nc-hud-right">
          <div className="nc-map-style-toggle">
            <button
              type="button"
              className={`nc-map-btn-sm ${mapStyle === 'streets' ? 'active' : ''}`}
              onClick={() => setMapStyle('streets')}
            >
              Roads
            </button>
            <button
              type="button"
              className={`nc-map-btn-sm ${mapStyle === 'satellite' ? 'active' : ''}`}
              onClick={() => setMapStyle('satellite')}
            >
              Satellite
            </button>
          </div>

          <div className="nc-map-zoom-btns">
            <button
              type="button"
              className="nc-zoom-btn"
              onClick={() => setZoomLevel((z) => Math.min(1.4, z + 0.15))}
              title="Zoom In"
            >
              +
            </button>
            <button
              type="button"
              className="nc-zoom-btn"
              onClick={() => setZoomLevel((z) => Math.max(0.85, z - 0.15))}
              title="Zoom Out"
            >
              −
            </button>
            <button
              type="button"
              className="nc-zoom-btn"
              onClick={() => setZoomLevel(1)}
              title="Re-center on Delivery Rider"
            >
              🎯
            </button>
          </div>
        </div>
      </div>

      {/* SVG Map Canvas */}
      <div className="nc-map-canvas-container">
        <svg
          viewBox="0 0 700 380"
          className="nc-map-svg"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {/* Map City Grid & Background */}
          <rect width="700" height="380" fill={mapStyle === 'streets' ? '#F1F5F9' : '#1E293B'} />

          {/* City Blocks / Buildings */}
          <g opacity={mapStyle === 'streets' ? '0.65' : '0.4'}>
            <rect x="20" y="20" width="180" height="40" rx="4" fill="#E2E8F0" />
            <rect x="20" y="110" width="100" height="90" rx="4" fill="#E2E8F0" />
            <rect x="140" y="110" width="90" height="90" rx="4" fill="#E2E8F0" />
            <rect x="300" y="20" width="160" height="180" rx="6" fill="#DCFCE7" /> {/* Park */}
            <text x="330" y="110" fill="#15803D" fontSize="11" fontWeight="700">Indiranagar Park 🌳</text>
            <rect x="500" y="20" width="180" height="180" rx="4" fill="#E2E8F0" />
            <rect x="20" y="230" width="210" height="120" rx="4" fill="#E2E8F0" />
            <rect x="300" y="270" width="140" height="80" rx="4" fill="#E2E8F0" />
            <rect x="480" y="270" width="70" height="80" rx="4" fill="#E2E8F0" />
          </g>

          {/* Secondary Roads */}
          <g stroke={mapStyle === 'streets' ? '#FFFFFF' : '#334155'} strokeWidth="16" fill="none">
            <line x1="0" y1="80" x2="700" y2="80" />
            <line x1="260" y1="0" x2="260" y2="380" />
            <line x1="0" y1="240" x2="700" y2="240" />
            <line x1="480" y1="0" x2="480" y2="380" />
            <line x1="480" y1="240" x2="650" y2="340" />
          </g>

          {/* Road labels */}
          <g fill={mapStyle === 'streets' ? '#64748B' : '#94A3B8'} fontSize="10" fontWeight="700">
            <text x="110" y="74">100 FT MAIN ROAD</text>
            <text x="268" y="160" transform="rotate(90, 268, 160)">12TH MAIN AVENUE</text>
            <text x="310" y="234">CMH ROAD CORRIDOR</text>
            <text x="500" y="300">14TH CROSS LANE</text>
          </g>

          {/* Active Navigation Polyline (Delivery Path) */}
          <polyline
            points="80,80 260,80 260,240 480,240 600,310"
            fill="none"
            stroke="#10B981"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="nc-route-polyline"
          />

          {/* Pulse Traveled Path */}
          <polyline
            points="80,80 260,80 260,240 480,240 600,310"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeDasharray="8 8"
            className="nc-route-dash-anim"
          />

          {/* Dark Store Marker */}
          <g transform="translate(80, 80)">
            <circle r="18" fill="#064E3B" />
            <circle r="8" fill="#10B981" />
            <text x="0" y="5" textAnchor="middle" fontSize="14">🏬</text>
            <rect x="-65" y="-32" width="130" height="20" rx="4" fill="#0F172A" />
            <text x="0" y="-18" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800">
              Dark Store #104
            </text>
          </g>

          {/* Destination Customer Marker */}
          <g transform="translate(600, 310)">
            <circle r="22" fill="#DCFCE7" className="nc-pulse-ring" />
            <circle r="14" fill="#166534" />
            <text x="0" y="5" textAnchor="middle" fontSize="14">🏠</text>
            <rect x="-65" y="-32" width="130" height="20" rx="4" fill="#166534" />
            <text x="0" y="-18" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800">
              Your Door (Flat 402)
            </text>
          </g>

          {/* Animated Delivery Rider Pin */}
          <g transform={`translate(${riderPos.x}, ${riderPos.y})`}>
            {/* GPS Pulse Ring */}
            <circle r="20" fill="rgba(16, 185, 129, 0.35)" className="nc-pulse-ring" />
            <circle r="14" fill="#0F172A" stroke="#10B981" strokeWidth="2.5" />
            <text x="0" y="5" textAnchor="middle" fontSize="14">🛵</text>

            {/* Rider Info Tag above bike */}
            <rect x="-55" y="-34" width="110" height="22" rx="4" fill="#0F172A" stroke="#10B981" strokeWidth="1" />
            <text x="0" y="-20" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800">
              Rahul (4.9★) • 24 km/h
            </text>
          </g>
        </svg>
      </div>

      {/* Map Bottom Telemetry Card */}
      <div className="nc-map-telemetry-row">
        <div className="nc-telem-item">
          <span className="nc-telem-icon">⚡</span>
          <div>
            <div className="nc-telem-val">Activa EV (KA-03-HM-4102)</div>
            <div className="nc-telem-sub">82% Battery • Verified Eco Delivery</div>
          </div>
        </div>

        <div className="nc-telem-item">
          <span className="nc-telem-icon">🚦</span>
          <div>
            <div className="nc-telem-val">Traffic Condition: Clear</div>
            <div className="nc-telem-sub">Speed ~24 km/h • Zero Delays</div>
          </div>
        </div>

        <button
          type="button"
          className="nc-telem-call-btn"
          onClick={onCallRider}
        >
          📞 Call Rider Rahul
        </button>
      </div>
    </div>
  );
}
