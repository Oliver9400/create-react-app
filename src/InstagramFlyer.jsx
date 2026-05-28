import React from 'react';
import './InstagramFlyer.css';

/* SVG car silhouettes — modern compact sedan (facing right) */
const SedanSVG = () => (
  <svg viewBox="0 0 220 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <defs>
      <linearGradient id="sedBodyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dde8f4" />
        <stop offset="45%" stopColor="#c0cede" />
        <stop offset="100%" stopColor="#7888a0" />
      </linearGradient>
      <linearGradient id="sedRoofGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e8f0f8" />
        <stop offset="100%" stopColor="#b8c8d8" />
      </linearGradient>
      <linearGradient id="sedGlassGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#a8ccec" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#6898c0" stopOpacity="0.8" />
      </linearGradient>
      <radialGradient id="sedWheelGrad" cx="50%" cy="30%" r="60%">
        <stop offset="0%" stopColor="#606878" />
        <stop offset="100%" stopColor="#1a1e28" />
      </radialGradient>
    </defs>
    {/* Main body */}
    <path d="M18 62 L18 48 Q22 38 36 34 L68 30 Q82 26 100 26 L136 28 Q158 30 170 40 L180 48 L183 62 Q185 66 183 68 L16 68 Q14 66 18 62Z" fill="url(#sedBodyGrad)" />
    {/* Roof cabin */}
    <path d="M56 34 Q64 20 80 18 L130 18 Q144 18 150 30 L154 34Z" fill="url(#sedRoofGrad)" />
    {/* Windshield */}
    <path d="M58 34 L68 20 L90 18 L92 34Z" fill="url(#sedGlassGrad)" />
    {/* Rear window */}
    <path d="M152 34 L144 20 L120 18 L118 34Z" fill="url(#sedGlassGrad)" />
    {/* Center side window */}
    <path d="M94 34 L94 18 L118 18 L118 34Z" fill="url(#sedGlassGrad)" />
    {/* Window frames */}
    <path d="M58 34 L68 20 L90 18 L92 34" stroke="rgba(80,100,130,0.4)" strokeWidth="0.8" fill="none" />
    <path d="M94 34 L94 18 L118 18 L118 34" stroke="rgba(80,100,130,0.4)" strokeWidth="0.8" fill="none" />
    <path d="M152 34 L144 20 L120 18 L118 34" stroke="rgba(80,100,130,0.4)" strokeWidth="0.8" fill="none" />
    {/* Body accent line */}
    <path d="M22 52 Q80 48 183 52" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
    {/* Front bumper */}
    <path d="M174 48 Q185 52 186 60 L186 66 L174 66Z" fill="#8898b0" />
    <rect x="184" y="56" width="9" height="5" rx="2" fill="#fffaaa" opacity="0.9" />
    {/* Rear bumper */}
    <path d="M24 48 Q14 52 14 60 L14 66 L24 66Z" fill="#8898b0" />
    <rect x="8" y="56" width="9" height="5" rx="2" fill="#ff5555" opacity="0.85" />
    {/* Undercarriage / sill */}
    <rect x="16" y="66" width="168" height="5" rx="2" fill="#505868" />
    {/* Front wheel */}
    <circle cx="148" cy="74" r="16" fill="url(#sedWheelGrad)" />
    <circle cx="148" cy="74" r="11" fill="#252830" />
    <circle cx="148" cy="74" r="6" fill="#606878" />
    <circle cx="148" cy="74" r="2.5" fill="#9098a8" />
    {/* Rear wheel */}
    <circle cx="52" cy="74" r="16" fill="url(#sedWheelGrad)" />
    <circle cx="52" cy="74" r="11" fill="#252830" />
    <circle cx="52" cy="74" r="6" fill="#606878" />
    <circle cx="52" cy="74" r="2.5" fill="#9098a8" />
    {/* Ground reflection */}
    <ellipse cx="100" cy="92" rx="90" ry="5" fill="rgba(0,0,0,0.2)" />
  </svg>
);

const SuvSVG = () => (
  <svg viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <defs>
      <linearGradient id="suvBodyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dde5ee" />
        <stop offset="50%" stopColor="#bcc8d8" />
        <stop offset="100%" stopColor="#8090a8" />
      </linearGradient>
      <linearGradient id="suvGlassGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#a0c8e8" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#6090b8" stopOpacity="0.8" />
      </linearGradient>
    </defs>
    {/* Main body - boxy SUV shape */}
    <path d="M10 60 L10 30 Q12 22 22 20 L168 20 Q182 20 188 30 L190 60 Q192 64 192 68 L8 68 Q8 64 10 60Z" fill="url(#suvBodyGrad)" />
    {/* Roof rack line */}
    <rect x="22" y="18" width="156" height="3" rx="1.5" fill="#9098a8" />
    {/* Windshield */}
    <path d="M28 20 L36 10 L82 8 L82 20Z" fill="url(#suvGlassGrad)" />
    {/* Rear window */}
    <path d="M172 20 L164 10 L118 8 L118 20Z" fill="url(#suvGlassGrad)" />
    {/* Side windows */}
    <path d="M84 20 L84 8 L116 8 L116 20Z" fill="url(#suvGlassGrad)" />
    {/* Side trim line */}
    <path d="M10 48 L190 48" stroke="#a0a8b8" strokeWidth="1.5" />
    {/* Undercarriage */}
    <rect x="8" y="68" width="184" height="5" rx="2" fill="#4a5060" />
    {/* Front light */}
    <rect x="186" y="38" width="10" height="6" rx="2" fill="#fff5c0" opacity="0.9" />
    {/* Rear light */}
    <rect x="4" y="38" width="10" height="6" rx="2" fill="#ff3333" opacity="0.9" />
    {/* Front wheel */}
    <circle cx="155" cy="72" r="16" fill="#1a1a2a" />
    <circle cx="155" cy="72" r="11" fill="#2a2a3a" />
    <circle cx="155" cy="72" r="5" fill="#6a6a7a" />
    {/* Rear wheel */}
    <circle cx="45" cy="72" r="16" fill="#1a1a2a" />
    <circle cx="45" cy="72" r="11" fill="#2a2a3a" />
    <circle cx="45" cy="72" r="5" fill="#6a6a7a" />
    {/* Ground shadow */}
    <ellipse cx="100" cy="88" rx="90" ry="4" fill="rgba(0,0,0,0.3)" />
  </svg>
);

/* WhatsApp icon */
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 22, height: 22 }}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 16, height: 16 }}>
    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 16, height: 16 }}>
    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 16, height: 16 }}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

const AirportIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 20, height: 20 }}>
    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
  </svg>
);

const CardIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 20, height: 20 }}>
    <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>
  </svg>
);

const MapPinIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 20, height: 20 }}>
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
  </svg>
);

export default function InstagramFlyer() {
  return (
    <div className="flyer-page">
      <div className="flyer-canvas">

        {/* Animated background particles */}
        <div className="bg-particles">
          {[...Array(6)].map((_, i) => (
            <div key={i} className={`particle particle-${i + 1}`} />
          ))}
        </div>

        {/* Top geometric accent */}
        <div className="top-slash-1" />
        <div className="top-slash-2" />

        {/* HEADER */}
        <header className="flyer-header">
          <div className="logo-lockup">
            <div className="logo-badge">
              <span className="logo-cgo">CGO</span>
              <span className="logo-amp">&amp;</span>
              <span className="logo-dv">DV</span>
            </div>
            <div className="logo-text">
              <span className="brand-name">CAR RENTALS</span>
              <span className="brand-ltd">LTD — Jamaica</span>
            </div>
          </div>
          <div className="header-divider" />
        </header>

        {/* HERO HEADLINE */}
        <section className="hero-section">
          <p className="hero-eyebrow">YOUR RIDE AWAITS</p>
          <h1 className="hero-headline">
            <span className="headline-cars">CARS</span>
            <span className="headline-for">FOR</span>
          </h1>
          <div className="headline-rent-wrap">
            <span className="headline-rent">RENT</span>
            <div className="rent-underline" />
          </div>
        </section>

        {/* DIAGONAL DIVIDER */}
        <div className="diagonal-divider">
          <div className="diag-line" />
        </div>

        {/* CARS SHOWCASE */}
        <section className="cars-section">
          <div className="car-glow car-glow-left" />
          <div className="car-glow car-glow-right" />

          <div className="car-suv">
            <SuvSVG />
          </div>
          <div className="car-sedan">
            <SedanSVG />
          </div>
        </section>

        {/* SERVICE BADGES */}
        <section className="badges-section">
          <div className="badge">
            <AirportIcon />
            <div className="badge-text">
              <span className="badge-title">AIRPORT</span>
              <span className="badge-sub">Pick-Up &amp; Drop Off</span>
            </div>
          </div>
          <div className="badge-divider" />
          <div className="badge">
            <MapPinIcon />
            <div className="badge-text">
              <span className="badge-title">ISLAND</span>
              <span className="badge-sub">Wide Service</span>
            </div>
          </div>
          <div className="badge-divider" />
          <div className="badge">
            <CardIcon />
            <div className="badge-text">
              <span className="badge-title">CARDS</span>
              <span className="badge-sub">Accepted</span>
            </div>
          </div>
        </section>

        {/* CONTACT CARD */}
        <section className="contact-section">
          {/* Primary CTA — WhatsApp */}
          <a className="whatsapp-cta" href="https://wa.me/18768619955">
            <div className="whatsapp-icon-wrap">
              <WhatsAppIcon />
            </div>
            <div className="whatsapp-text">
              <span className="wa-label">WhatsApp Us</span>
              <span className="wa-number">(876) 861-9955</span>
            </div>
            <span className="wa-arrow">→</span>
          </a>

          {/* Secondary numbers */}
          <div className="phone-row">
            <div className="phone-item">
              <PhoneIcon />
              <span>(876) 440-8691</span>
            </div>
            <div className="phone-divider" />
            <div className="phone-item">
              <PhoneIcon />
              <span>(876) 335-6681</span>
            </div>
          </div>

          {/* Digital contacts */}
          <div className="digital-row">
            <div className="digital-item">
              <MailIcon />
              <span>cg0876carhire@gmail.com</span>
            </div>
            <div className="digital-item">
              <InstagramIcon />
              <span>@cgorentals</span>
            </div>
          </div>
        </section>

        {/* Bottom accent */}
        <div className="bottom-accent">
          <div className="bottom-line" />
          <span className="bottom-tag">BOOK TODAY</span>
          <div className="bottom-line" />
        </div>

      </div>
    </div>
  );
}
