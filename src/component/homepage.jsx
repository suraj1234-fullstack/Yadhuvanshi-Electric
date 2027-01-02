import React, { useState, useEffect, useRef } from 'react';

import Admin from './Admin';
import yelogo from '../assets/logo.jpeg';
import heroBanner from '../assets/hero.PNG'; 
import Product from './products';

const API_BASE_URL = 'https://yaduvanshi-elec-api.onrender.com';


const SEARCH_ROTATING_ITEMS = [
  'AVR',
  'Battery Chargers',
  'Panel',
  'Relay',
  'AMF Controller'
];

const normalizeProduct = (p) => ({
  id: p._id || p.id,
  name: p.name || '',
  category: p.category || 'Control Panels',
  brand: p.brand || 'Yaduvanshi Electronics',
  price:
    p.price !== undefined && p.price !== null && String(p.price).trim() !== ''
      ? String(p.price).includes('₹') || String(p.price).toLowerCase().includes('rs')
        ? String(p.price).trim()
        : `₹${String(p.price).trim()}`
      : '',
  specs: Array.isArray(p.specs)
    ? p.specs.map((s) => `${s.label}: ${s.value}`).join(' | ')
    : p.specs || '',
  rawSpecs: Array.isArray(p.specs) ? p.specs : [],
  images: Array.from(
    new Set(
      [
        ...(Array.isArray(p.images) ? p.images : []),
        ...(Array.isArray(p.imageUrls) ? p.imageUrls : []),
        p.imageUrl,
        p.image
      ]
        .map((item) => (typeof item === 'string' ? item : item?.url || item?.imageUrl || ''))
        .map((u) => String(u || '').trim())
        .filter(Boolean)
    )
  ),
  imageUrl: p.imageUrl || (Array.isArray(p.images) ? p.images[0] : '') || p.image || '',
  image:
    p.imageUrl ||
    (Array.isArray(p.images) ? p.images[0] : '') ||
    p.image ||
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80',
  
  
  
  description: p.description || ''
});

const Homepage = () => {
  const companyInfo = {
    name: 'YADUVANSHI',
    subName: 'ELECTRONICS',
    tagline: 'COMPLETE SOLUTIONS FOR DIESEL GENERATOR CONTROL SYSTEM',
    slogan: 'Powering Solutions. Enabling Innovation.',
    phone: '+91 8298504735',
    email: 'saurabhyadav1621101@gmail.com',
    gst: '06ASVPY3647G1ZY',
    ceo: 'Saurabh Yadav (CEO)',
    addressLine1: 'Ground Floor, Main Market Road,',
    addressLine2: 'Faridabad - 121001, Haryana, India',
    gstRegDate: '30-10-2017',
    legalStatus: 'Proprietorship',
    businessNature: 'Trader - Wholesaler',
    adminPassword: 'admin123'
  };

  const [products, setProducts] = useState(() => {
    try {
      const cached = localStorage.getItem('ye_products_cache_v1');
      const parsed = cached ? JSON.parse(cached) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [inquiryList, setInquiryList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTick, setSearchTick] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('catalog');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProductModal, setSelectedProductModal] = useState(null);
  const [selectedProductPage, setSelectedProductPage] = useState(null);

  const [toastMessage, setToastMessage] = useState('');
  const [showSplash, setShowSplash] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);

  // Dark/Light mode saved in localStorage
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('ye_dark_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [themeRipple, setThemeRipple] = useState(null);
  const rippleTimerRef = useRef(null);
  const loginTimerRef = useRef(null);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();
      const normalized = Array.isArray(data) ? data.map(normalizeProduct) : [];
      setProducts(normalized);
      try {
        localStorage.setItem('ye_products_cache_v1', JSON.stringify(normalized));
      } catch {}
    } catch (err) {
      showToast('API se products load nahi ho paye.');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const ticker = setInterval(() => {
      setSearchTick((prev) => (prev + 1) % SEARCH_ROTATING_ITEMS.length);
    }, 2100);
    return () => clearInterval(ticker);
  }, []);

  useEffect(() => {
    const exitTimer = setTimeout(() => setSplashExiting(true), 1550);
    const hideTimer = setTimeout(() => setShowSplash(false), 2050);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
      if (loginTimerRef.current) clearTimeout(loginTimerRef.current);
    };
  }, []);

  const handleToggleDarkMode = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const nextDark = !darkMode;

    if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
    setThemeRipple({
      x,
      y,
      color: nextDark ? '#0b1120' : '#f1f5f9',
      key: Date.now()
    });

    setDarkMode(nextDark);
    try {
      localStorage.setItem('ye_dark_mode', String(nextDark));
    } catch {}

    rippleTimerRef.current = setTimeout(() => {
      setThemeRipple(null);
    }, 1350);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (selectedProductPage) setSelectedProductPage(null);
    if (activeTab !== 'catalog') setActiveTab('catalog');
  };

  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [adminIdInput, setAdminIdInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordDropping, setPasswordDropping] = useState(false);
  const [fallingDots, setFallingDots] = useState([]);
  const [loginStatus, setLoginStatus] = useState('idle');

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return sessionStorage.getItem('ye_admin_auth') === 'true';
  });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginError, setLoginError] = useState('');

  const triggerPasswordDotsFall = (passVal) => {
    const len = Math.max(passVal.length, 1);
    const count = Math.min(len, 18);
    const dots = Array.from({ length: count }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      offsetPx: i * 9,
      delayMs: i * 22,
      driftX: (i - count / 2) * 1.4
    }));
    setFallingDots(dots);
    setPasswordDropping(false);
    requestAnimationFrame(() => {
      setPasswordDropping(true);
    });
  };

  const handleAdminAuthSubmit = (e) => {
    e.preventDefault();
    if (loginStatus !== 'idle') return;

    const isIdCorrect = adminIdInput.trim().toLowerCase() === 'suraj';
    const isPassCorrect = adminPasswordInput.trim().length >= 6;

    if (isIdCorrect && isPassCorrect) {
      setLoginError('');
      setPasswordDropping(false);
      setFallingDots([]);
      setLoginStatus('loading');

      if (loginTimerRef.current) clearTimeout(loginTimerRef.current);
      loginTimerRef.current = setTimeout(() => {
        setLoginStatus('success');
        loginTimerRef.current = setTimeout(() => {
          setShowLoginModal(false);
          setAdminMenuOpen(false);
          setIsAdminLoggedIn(true);
          sessionStorage.setItem('ye_admin_auth', 'true');
          setActiveTab('admin');
          setAdminIdInput('');
          setAdminPasswordInput('');
          setShowPassword(false);
          setLoginStatus('idle');
          showToast('Welcome Suraj! Opening Admin Panel...');
        }, 650);
      }, 650);
    } else {
      triggerPasswordDotsFall(adminPasswordInput);
      setAdminPasswordInput('');
      setLoginError('');
    }
  };

  const [customerForm, setCustomerForm] = useState({
    customerName: '',
    companyName: '',
    customerEmail: '',
    customerPhone: '',
    notes: ''
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const categories = ['All', ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.specs.toLowerCase().includes(q);
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToInquiry = (product) => {
    const exists = inquiryList.find((item) => item.id === product.id);
    if (exists) {
      setInquiryList(
        inquiryList.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      );
      showToast(`Quantity updated: ${product.name}`);
    } else {
      setInquiryList([...inquiryList, { ...product, qty: 1 }]);
      showToast(`Added to Inquiry: ${product.name}`);
    }
  };

  const updateInquiryQty = (id, delta) => {
    setInquiryList((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleSendInquiryEmail = (e) => {
    e.preventDefault();
    if (inquiryList.length === 0) {
      showToast('Please add at least one product to your inquiry list!');
      return;
    }

    const itemsText = inquiryList
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.brand}) - Specs: ${item.specs} | Qty: ${item.qty}`
      )
      .join('\n');

    const subject = encodeURIComponent(
      `Product Inquiry from ${customerForm.customerName || 'Customer'} - Yaduvanshi Electronics`
    );

    const body = encodeURIComponent(
      `Hello Yaduvanshi Electronics Team,\n\n` +
        `I would like to request quotation and availability for the following products:\n\n` +
        `${itemsText}\n\n` +
        `--- Buyer Details ---\n` +
        `Name: ${customerForm.customerName}\n` +
        `Company/Firm: ${customerForm.companyName || 'N/A'}\n` +
        `Phone/WhatsApp: ${customerForm.customerPhone}\n` +
        `Email: ${customerForm.customerEmail}\n` +
        `Notes: ${customerForm.notes || 'None'}\n\n` +
        `Sent via Yaduvanshi Electronics Online Catalog`
    );

    window.location.href = `mailto:${companyInfo.email}?subject=${subject}&body=${body}`;
    showToast('Opening your Email app with complete inquiry list...');
  };

  const handleDirectSingleEmail = (product) => {
    const subject = encodeURIComponent(`Product Inquiry: ${product.name} - Yaduvanshi Electronics`);
    const body = encodeURIComponent(
      `Hello Yaduvanshi Electronics,\n\nI am interested in buying:\nProduct: ${product.name}\nBrand: ${product.brand}\nSpecs: ${product.specs}\n\nPlease share best price and delivery details.`
    );
    window.location.href = `mailto:${companyInfo.email}?subject=${subject}&body=${body}`;
  };

  const handleDeleteProduct = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Delete failed');
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Product deleted from catalog.');
    } catch (err) {
      showToast('Delete mein error aaya.');
    }
  };

  const YaduvanshiLogo = () => (
    <img
      src={yelogo}
      alt="Yaduvanshi Electronics Logo"
      style={{
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        objectFit: 'cover',
        flexShrink: 0,
        border: '2px solid #d97706',
        backgroundColor: '#ffffff'
      }}
    />
  );

  const handleAdminLogout = () => {
    sessionStorage.removeItem('ye_admin_auth');
    setIsAdminLoggedIn(false);
    setActiveTab('catalog');
    showToast('Logged out successfully.');
  };

  const totalInquiryQty = inquiryList.reduce((acc, item) => acc + item.qty, 0);
  const isAdminView = activeTab === 'admin';

  return (
    <div
      className={darkMode ? 'ye-home-dark' : 'ye-home-light'}
      style={{
        fontFamily: "'Plus Jakarta Sans', 'DM Sans', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        backgroundColor: darkMode ? '#0b1120' : '#f1f5f9',
        color: darkMode ? '#f8fafc' : '#0f172a',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        margin: 0,
        padding: 0,
        position: 'relative',
        overflowX: 'clip',
        transition: 'background-color 0.65s cubic-bezier(0.22, 1, 0.36, 1), color 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
      }}
    >
      {/* Slow Circular Ripple Spread Overlay */}
      {themeRipple && (
        <div
          key={themeRipple.key}
          aria-hidden="true"
          className="ye-theme-ripple"
          style={{
            '--ripple-x': `${themeRipple.x}px`,
            '--ripple-y': `${themeRipple.y}px`,
            backgroundColor: themeRipple.color
          }}
        />
      )}

      {/* Intro Splash Screen */}
      {showSplash && (
        <div
          onClick={() => {
            setSplashExiting(true);
            setTimeout(() => setShowSplash(false), 420);
          }}
          className={`ye-splash-screen ${splashExiting ? 'is-exiting' : ''}`}
          role="dialog"
          aria-label="Yaduvanshi Electronics Intro"
        >
          <div className="ye-splash-top-label">POWER CONTROLS</div>

          <div className="ye-splash-center">
            <div className="ye-splash-brand">Yaduvanshi</div>
            <div className="ye-splash-subbrand">ELECTRONICS</div>
            <div className="ye-splash-divider" />
            <div className="ye-splash-tagline">
              Complete Solutions for Diesel
              <br />
              Generator Controllers
            </div>
          </div>

          <div className="ye-splash-bar-wrap">
            <div className="ye-splash-bar-fill" />
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800&family=Plus+Jakarta Sans:wght@500;600;700;800&display=swap');

        input::-ms-reveal, input::-ms-clear { display: none !important; }
        input::-webkit-contacts-auto-fill-button, input::-webkit-credentials-auto-fill-button { display: none !important; }

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
        body { margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }

        .ye-home-light input,
        .ye-home-dark input,
        .ye-home-light textarea,
        .ye-home-dark textarea,
        .ye-home-light button,
        .ye-home-dark button {
          font-family: 'Plus Jakarta Sans', 'DM Sans', sans-serif;
        }

        /* Slower Circular Ripple Spread Animation */
        @keyframes yeCircleSpread {
          0% {
            clip-path: circle(0px at var(--ripple-x) var(--ripple-y));
            opacity: 0.96;
          }
          65% {
            opacity: 0.72;
          }
          100% {
            clip-path: circle(175vmax at var(--ripple-x) var(--ripple-y));
            opacity: 0;
          }
        }
        .ye-theme-ripple {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 9500;
          will-change: clip-path, opacity;
          animation: yeCircleSpread 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        /* Homepage-only Dark Mode Overrides */
        .ye-home-dark .ye-header-main {
          background-color: #0f172a !important;
          border-bottom-color: #1e293b !important;
        }
        .ye-home-dark .ye-brand-title-text { color: #f8fafc !important; }
        .ye-home-dark .ye-brand-tagline-text { color: #94a3b8 !important; }
        .ye-home-dark .ye-search-box {
          background-color: #1e293b !important;
          color: #f8fafc !important;
          border-color: #334155 !important;
        }
        .ye-home-dark .ye-search-input { color: #f8fafc !important; }
        .ye-home-dark .ye-search-fixed,
        .ye-home-dark .ye-search-roll-item { color: #94a3b8 !important; }
        .ye-home-dark .ye-desktop-nav { border-top-color: #1e293b !important; }
        .ye-home-dark .ye-desktop-nav-btn { color: #e2e8f0 !important; }
        .ye-home-dark .ye-hero-banner {
          border-color: #1f2937 !important;
          background-color: #111827 !important;
          box-shadow: 0 12px 28px rgba(2, 6, 23, 0.45) !important;
        }
        .ye-home-dark .ye-surface-card,
        .ye-home-dark .ye-product-card {
          background-color: #111827 !important;
          border-color: #1f2937 !important;
          color: #f8fafc !important;
        }
        .ye-home-dark .ye-product-img-wrap,
        .ye-home-dark .ye-inquiry-row {
          background-color: #1e293b !important;
          border-color: #334155 !important;
        }
        .ye-home-dark .ye-category-heading {
          color: #f8fafc !important;
          border-bottom-color: #d97706 !important;
        }
        .ye-home-dark .ye-cat-pill {
          background-color: #1e293b !important;
          color: #e2e8f0 !important;
          border-color: #334155 !important;
        }
        .ye-home-dark .ye-cat-pill.is-active {
          background-color: #d97706 !important;
          color: #ffffff !important;
          border-color: #d97706 !important;
        }
        .ye-home-dark .ye-muted-text { color: #94a3b8 !important; }
        .ye-home-dark .ye-product-title { color: #f8fafc !important; }
        .ye-home-dark .ye-skeleton-block {
          background: linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%) !important;
          background-size: 200% 100% !important;
        }
        .ye-home-dark .ye-info-section {
          background-color: #0b1324 !important;
          border-top-color: #1e293b !important;
        }
        .ye-home-dark .ye-info-card {
          background-color: #111827 !important;
          border-color: #1f2937 !important;
          color: #f8fafc !important;
        }
        .ye-home-dark .ye-timeline-line {
          background-color: #475569 !important;
        }
        .ye-home-dark .ye-timeline-badge {
          background-color: #1e293b !important;
          border-color: #334155 !important;
          color: #fbbf24 !important;
        }
        .ye-home-dark .ye-contact-icon {
          background-color: #1e293b !important;
          color: #e2e8f0 !important;
        }
        .ye-home-dark .ye-contact-link {
          color: #38bdf8 !important;
        }

        /* About Us & Contact Sections Above Footer */
        .ye-info-section {
          background-color: #f8fafc;
          border-top: 1px solid #cbd5e1;
          padding: 32px 0;
          width: 100%;
        }
        .ye-info-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          align-items: stretch;
        }
        .ye-info-card {
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 24px 22px;
          box-shadow: 0 2px 10px rgba(15, 41, 66, 0.04);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .ye-info-title {
          margin: 0 0 14px;
          font-size: 17px;
          font-weight: 800;
          color: #0f2942;
          padding-bottom: 6px;
          border-bottom: 2px solid #d97706;
          display: inline-block;
        }
        .ye-home-dark .ye-info-title {
          color: #f8fafc;
        }
        .ye-about-summary {
          margin: 0 0 18px;
          font-size: 14px;
          line-height: 1.65;
          max-width: 520px;
          color: #334155;
        }
        .ye-home-dark .ye-about-summary {
          color: #cbd5e1;
        }
        .ye-timeline-list {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
        }
        .ye-timeline-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .ye-timeline-badge {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background-color: #ecfdf5;
          border: 1.5px solid #10b981;
          color: #047857;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          margin-bottom: 6px;
        }
        .ye-timeline-label {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
        }
        .ye-home-dark .ye-timeline-label {
          color: #94a3b8;
        }
        .ye-timeline-value {
          font-size: 14px;
          font-weight: 800;
          color: #0f172a;
          margin-top: 2px;
        }
        .ye-home-dark .ye-timeline-value {
          color: #f8fafc;
        }
        .ye-timeline-line {
          width: 1.5px;
          height: 22px;
          background-color: #cbd5e1;
          margin: 6px 0;
        }
        .ye-contact-rows {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          max-width: 460px;
          margin-top: 6px;
        }
        .ye-contact-row {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          text-align: center;
        }
        .ye-contact-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background-color: #e2e8f0;
          color: #334155;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          flex-shrink: 0;
        }
        .ye-contact-link {
          color: #0f766e;
          font-weight: 800;
          font-size: 15px;
          text-decoration: none;
        }
        .ye-contact-link:hover {
          text-decoration: underline;
        }

        /* Clean Professional Static Hero Banner */
        .ye-hero-banner-wrap {
          padding-top: 14px;
          margin-bottom: 16px;
        }
        .ye-hero-banner {
          position: relative;
          width: 100%;
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid #cbd5e1;
          background-color: #0f172a;
          box-shadow: 0 8px 24px rgba(15, 41, 66, 0.08);
          transform: translateZ(0);
        }
        .ye-hero-banner img {
          display: block;
          width: 100%;
          height: auto;
          object-fit: contain;
          object-position: center;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ye-hero-banner:hover img {
          transform: scale(1.012);
        }

        /* Animated Search Bar */
        .ye-search-box {
          position: relative;
          width: 100%;
          height: 38px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          background-color: #f8fafc;
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .ye-search-input {
          position: relative;
          z-index: 2;
          width: 100%;
          height: 100%;
          border: none;
          outline: none;
          background: transparent;
          padding: 0 12px;
          font-size: 13.5px;
          color: #0f172a;
        }
        .ye-search-overlay {
          position: absolute;
          left: 12px;
          right: 10px;
          top: 0;
          bottom: 0;
          z-index: 1;
          pointer-events: none;
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          white-space: nowrap;
          overflow: hidden;
        }
        .ye-search-fixed { color: #64748b; flex-shrink: 0; }
        .ye-search-roll-window {
          position: relative;
          height: 20px;
          min-width: 112px;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
        }
        @keyframes yeSearchRollUp {
          0% { opacity: 0; transform: translateY(100%); }
          18% { opacity: 1; transform: translateY(0%); }
          82% { opacity: 1; transform: translateY(0%); }
          100% { opacity: 0; transform: translateY(-100%); }
        }
        .ye-search-roll-item {
          position: absolute;
          left: 0;
          color: #475569;
          font-weight: 600;
          white-space: nowrap;
          animation: yeSearchRollUp 2.1s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        /* Splash Screen */
        .ye-splash-screen {
          position: fixed;
          inset: 0;
          background-color: #f8f8f7;
          z-index: 99999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 44px 24px 34px;
          cursor: pointer;
          transition: opacity 0.45s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ye-splash-screen.is-exiting {
          opacity: 0;
          transform: scale(1.08);
          pointer-events: none;
        }
        .ye-splash-top-label {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.34em;
          color: #7c8591;
          text-transform: uppercase;
          animation: yeSplashRise 0.6s ease-out both;
        }
        .ye-splash-center { display: flex; flex-direction: column; align-items: center; text-align: center; }
        .ye-splash-brand {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(42px, 11vw, 58px);
          font-weight: 800;
          color: #0b1b33;
          line-height: 1.08;
          animation: yeSplashRise 0.72s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
        }
        .ye-splash-subbrand {
          font-family: 'DM Sans', sans-serif;
          font-size: clamp(13px, 3.6vw, 17px);
          font-weight: 500;
          letter-spacing: 0.38em;
          color: #cf8a2e;
          margin-top: 8px;
          animation: yeSplashRise 0.72s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both;
        }
        .ye-splash-divider {
          width: 44px;
          height: 1px;
          background-color: #d6d9df;
          margin: 22px 0;
          animation: yeSplashRise 0.72s ease-out 0.22s both;
        }
        .ye-splash-tagline {
          font-family: 'DM Sans', sans-serif;
          font-size: clamp(14px, 3.8vw, 17px);
          color: #5b6573;
          line-height: 1.55;
          max-width: 320px;
          animation: yeSplashRise 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.28s both;
        }
        .ye-splash-bar-wrap {
          width: min(170px, 46vw);
          height: 3px;
          background-color: #e2e5ea;
          border-radius: 999px;
          overflow: hidden;
        }
        .ye-splash-bar-fill {
          width: 100%;
          height: 100%;
          background-color: #0b1b33;
          transform-origin: left center;
          animation: yeSplashBar 1.6s linear forwards;
        }
        @keyframes yeSplashRise {
          0% { opacity: 0; transform: translateY(18px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes yeSplashBar {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }

        /* Skeleton Shimmer */
        @keyframes yeSkeletonShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .ye-skeleton-block {
          background: linear-gradient(90deg, #e2e8f0 25%, #f8fafc 50%, #e2e8f0 75%);
          background-size: 200% 100%;
          animation: yeSkeletonShimmer 1.35s ease-in-out infinite;
          border-radius: 3px;
        }

        /* Admin Password Blink + Falling Red Dots */
        .ye-falling-dots-layer {
          position: relative;
          height: 5px;
          overflow: visible;
          pointer-events: none;
        }
        @keyframes yeRedDotBlinkDrop {
          0% { opacity: 1; transform: translateY(0) translateX(0) scale(1.05); }
          28% { opacity: 0.25; transform: translateY(3px) translateX(0) scale(0.95); }
          50% { opacity: 1; transform: translateY(6px) translateX(0) scale(1); }
          100% { opacity: 0; transform: translateY(34px) translateX(var(--dot-drift, 0px)) scale(0.5); }
        }
        .ye-falling-dot {
          position: absolute;
          top: 3px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: #ef4444;
          box-shadow: 0 0 5px rgba(239, 68, 68, 0.7);
          animation: yeRedDotBlinkDrop 0.8s cubic-bezier(0.4, 0, 0.85, 0.6) forwards;
        }

        /* Login Button Round Spinner -> Tick */
        @keyframes yeLoginSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .ye-login-spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(8, 47, 73, 0.25);
          border-top-color: #082f49;
          border-radius: 50%;
          animation: yeLoginSpin 0.65s linear infinite;
          display: inline-block;
        }
        .ye-login-btn {
          width: 100%;
          height: 42px;
          background-color: #38bdf8;
          color: #082f49;
          border: none;
          border-radius: 5px;
          font-weight: 800;
          font-size: 14px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: width 0.3s ease, border-radius 0.3s ease, background-color 0.3s ease, transform 0.25s ease;
        }
        .ye-login-btn.is-loading {
          width: 42px;
          border-radius: 999px;
          padding: 0;
          align-self: center;
        }
        .ye-login-btn.is-success {
          width: 42px;
          height: 42px;
          border-radius: 999px;
          padding: 0;
          align-self: center;
          background-color: rgba(16, 185, 129, 0.14);
          border: 1.5px solid #10b981;
          color: #34d399;
          box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.12);
          transform: none;
        }
        @keyframes yeTickDraw {
          0% { stroke-dashoffset: 24; opacity: 0.4; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        .ye-check-svg { width: 18px; height: 18px; }
        .ye-check-svg path {
          stroke-dasharray: 24;
          stroke-dashoffset: 0;
          animation: yeTickDraw 0.35s ease-out forwards;
        }

        /* Two Bold Lines Menu Icon */
        .ye-two-line-icon {
          display: inline-flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 4.5px;
          width: 18px;
          height: 14px;
          flex-shrink: 0;
        }
        .ye-two-line-icon span {
          display: block;
          width: 100%;
          height: 2.5px;
          border-radius: 2px;
          background-color: #0f2942;
        }

        /* Round Dark/Light Toggle */
        .ye-round-theme-toggle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1.5px solid #cbd5e1;
          background-color: #f1f5f9;
          color: #0f2942;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 14px;
          line-height: 1;
          padding: 0;
          flex-shrink: 0;
          transition: transform 0.22s ease, background-color 0.35s ease, color 0.35s ease, border-color 0.35s ease;
        }
        .ye-round-theme-toggle:hover { transform: scale(1.08); }
        .ye-round-theme-toggle.is-dark {
          background-color: #1e293b;
          color: #fbbf24;
          border-color: #fbbf24;
        }

        @keyframes yeNavSlideIn {
          0% { transform: translateY(-10px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes yeCardRiseUp {
          0% { transform: translateY(18px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .ye-nav-entrance { animation: yeNavSlideIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ye-card-entrance {
          animation: yeCardRiseUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .ye-card-entrance:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 22px rgba(15, 41, 66, 0.1);
        }
        .ye-card-entrance:nth-child(2) { animation-delay: 0.06s; }
        .ye-card-entrance:nth-child(3) { animation-delay: 0.12s; }
        .ye-card-entrance:nth-child(4) { animation-delay: 0.18s; }
        .ye-card-entrance:nth-child(n+5) { animation-delay: 0.24s; }

        .responsive-container {
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .desktop-only { display: flex; }
        .mobile-only { display: none; }
        .header-main-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 12px 0;
        }
        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
          gap: 22px;
        }
        .inquiry-layout {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 24px;
        }

        /* Left Slide-Out Drawer (Mobile) */
        .ye-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(8, 22, 36, 0.62);
          backdrop-filter: blur(2px);
          z-index: 4500;
          display: flex;
        }
        .ye-left-drawer {
          width: 82%;
          max-width: 320px;
          height: 100%;
          background: #ffffff;
          font-family: 'Plus Jakarta Sans', 'DM Sans', sans-serif;
          box-shadow: 8px 0 30px rgba(8, 22, 36, 0.35);
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          animation: yeDrawerSlideRight 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .ye-drawer-nav-btn {
          font-family: 'Plus Jakarta Sans', 'DM Sans', sans-serif;
          text-align: left;
          padding: 11px 12px;
          background-color: transparent;
          border: none;
          border-radius: 5px;
          font-weight: 700;
          font-size: 13.5px;
          color: #0f172a;
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
          text-decoration: none;
        }
        .ye-drawer-nav-btn.active {
          background-color: #0f172a;
          color: #ffffff;
        }
        @keyframes yeDrawerSlideRight {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(0); }
        }

        @media (max-width: 900px) {
          .desktop-only { display: none !important; }
          .mobile-only { display: flex !important; }

          /* Prevent mobile Safari/Chrome input auto-zoom on tap */
          input,
          textarea,
          .ye-search-input {
            font-size: 16px !important;
          }

          .ye-info-section { padding: 20px 0; }
          .ye-info-grid { grid-template-columns: 1fr; gap: 14px; }
          .ye-info-card { padding: 18px 16px; }
          .ye-about-summary { font-size: 13px; }

          .ye-hero-banner-wrap { padding-top: 10px; margin-bottom: 12px; }
          .ye-hero-banner {
            aspect-ratio: 16 / 8.5;
            min-height: 156px;
            border-radius: 5px;
          }

          .product-grid {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            gap: 10px !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding: 2px 10px 10px !important;
          }
          .product-grid::-webkit-scrollbar { display: none; }
          .product-grid > .ye-card-entrance {
            flex: 0 0 calc(50% - 6px) !important;
            max-width: calc(50% - 6px);
            scroll-snap-align: start;
          }
          .ye-card-img-wrap { height: 122px !important; padding: 8px !important; }
          .ye-card-body { padding: 8px !important; }
          .ye-card-title { font-size: 12px !important; }
          .ye-card-actions { padding: 0 8px 8px !important; }
          .ye-card-actions button { padding: 7px 6px !important; font-size: 11px !important; }

          .ye-mobile-top-strip { display: none !important; }
          .responsive-container { padding: 0 11px; }
          .header-main-row { padding: 9px 0; gap: 8px; }
          .ye-mobile-main { padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px)) !important; }

          /* Glass footer bar matching header Menu & Dark Mode pill style */
          .ye-mobile-bottom-nav {
            position: fixed;
            left: 12px;
            right: 12px;
            bottom: calc(10px + env(safe-area-inset-bottom, 0px));
            z-index: 4200;
            display: grid !important;
            grid-template-columns: repeat(4, 1fr);
            gap: 6px;
            background: rgba(241, 245, 249, 0.78);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border: 1px solid rgba(15, 41, 66, 0.16);
            border-radius: 18px;
            padding: 6px;
            box-shadow: 0 8px 24px rgba(15, 41, 66, 0.14);
          }
          .ye-home-dark .ye-mobile-bottom-nav {
            background: rgba(15, 23, 42, 0.76);
            border-color: rgba(251, 191, 36, 0.25);
            box-shadow: 0 10px 28px rgba(2, 6, 23, 0.45);
          }
          .ye-mobile-bottom-btn span:first-child { font-size: 20px; line-height: 1; }
          .ye-mobile-bottom-btn {
            background: transparent;
            border: none;
            color: #0f2942;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            font-size: 10px;
            font-weight: 700;
            padding: 8px 4px;
            border-radius: 13px;
            cursor: pointer;
            text-decoration: none;
            transition: transform 0.18s ease, background-color 0.22s ease, color 0.22s ease;
          }
          .ye-home-dark .ye-mobile-bottom-btn {
            color: #e2e8f0;
          }
          .ye-mobile-bottom-btn:active {
            transform: scale(0.94);
            background: rgba(15, 23, 42, 0.28);
            color: #ffffff;
          }
          .ye-mobile-bottom-btn.active {
            color: #ffffff;
            background: rgba(15, 23, 42, 0.72);
          }
          .ye-home-dark .ye-mobile-bottom-btn.active {
            color: #fbbf24;
            background: rgba(2, 6, 23, 0.68);
          }
          .ye-mobile-menu-btn {
            background: #f1f5f9 !important;
            color: #0f2942 !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: 999px !important;
            height: 34px !important;
            padding: 0 13px !important;
            line-height: 1 !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: 0 2px 8px rgba(15, 41, 66, 0.08);
          }
          .ye-mobile-footer { padding-bottom: calc(82px + env(safe-area-inset-bottom, 0px)) !important; }
          .mobile-brand-title { font-size: 16.5px !important; letter-spacing: 0.5px !important; }
          .mobile-brand-sub { font-size: 9.5px !important; letter-spacing: 2px !important; }
          .mobile-search-wrap { padding-bottom: 10px; flex-direction: column; gap: 6px; }
          .inquiry-layout { grid-template-columns: 1fr; gap: 14px; }
          .ye-footer-text { font-size: 11px !important; text-align: center !important; }
          .ye-footer-sub { font-size: 9.5px !important; letter-spacing: 0.3px; text-align: center !important; }
          .ye-modal-card { max-height: 88vh; overflow-y: auto; border-radius: 6px !important; }
        }

        @media (min-width: 2200px) {
          .responsive-container { max-width: 2200px; }
          body { font-size: 18px; }
        }
      `}</style>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            backgroundColor: '#0f2942',
            color: '#ffffff',
            padding: '12px 20px',
            borderRadius: '6px',
            borderLeft: '5px solid #d97706',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            zIndex: 9999,
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Top Contact & GST Strip (Desktop) */}
      <div
        className="ye-mobile-top-strip"
        style={{
          backgroundColor: '#1a374f',
          color: '#e2e8f0',
          fontSize: '12.5px',
          padding: '16px 0',
          borderBottom: '0.7px solid #d97706'
        }}
      >
        <div
          className="responsive-container desktop-only"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <a href={`tel:${companyInfo.phone}`} style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '600' }}>
              <i style={{ color: '#39be6c' }} className="fa-brands fa-whatsapp"></i> {companyInfo.phone}
            </a>
            <a href={`mailto:${companyInfo.email}`} style={{ color: '#fffefd', textDecoration: 'none', fontWeight: '600' }}>
              <i style={{ color: '#fbbf24' }} className="fa-solid fa-envelope"></i> {companyInfo.email}
            </a>
            <span
              style={{
                backgroundColor: 'rgba(251, 191, 36, 0.14)',
                border: '1px solid rgba(251, 191, 36, 0.45)',
                color: '#fbbf24',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: '400'
              }}
            >
              GST: {companyInfo.gst}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px' }}>
              <i className="fa-brands fa-twitter"></i>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '900' }}>
              <i className="fa-brands fa-square-facebook"></i>
            </a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '300' }}>
              𝕏
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '900' }}>
              <i className="fa-brands fa-square-linkedin"></i>
            </a>
            <a href="https://ebay.com" target="_blank" rel="noreferrer" aria-label="eBay" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}>
              ebay
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className="ye-header-main"
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #cbd5e1',
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          boxShadow: '0 2px 10px rgba(38, 81, 111, 0.06)'
        }}
      >
        <div className="responsive-container">
          <div className="header-main-row">
            {/* Brand Identity */}
            <div
              onClick={() => {
                setSelectedProductPage(null);
                setActiveTab('catalog');
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
            >
              <YaduvanshiLogo />
              <div>
                <div
                  className="mobile-brand-title ye-brand-title-text"
                  style={{ fontSize: '24px', fontWeight: '500', letterSpacing: '0.6px', color: '#0f2942', lineHeight: '1.05' }}
                >
                  {companyInfo.name}
                  <span style={{ fontSize: 'clamp(7px, 0.7vw, 9px)', lineHeight: 1, verticalAlign: 'super', marginLeft: '2px', fontWeight: 400 }}>®</span>
                </div>
                <div
                  className="mobile-brand-sub"
                  style={{ fontSize: '11.5px', fontWeight: '600', letterSpacing: '3px', color: '#d97706', marginTop: '2px' }}
                >
                  — {companyInfo.subName} —
                </div>
                <div
                  className="desktop-only ye-brand-tagline-text"
                  style={{ fontSize: '9.5px', fontWeight: '700', letterSpacing: '0.5px', color: '#475569', marginTop: '3px', lineHeight: '1.2' }}
                >
                  {companyInfo.tagline}
                </div>
              </div>
            </div>

            {/* Desktop Search (Hidden in Admin Panel) */}
            {!isAdminView && (
              <div className="desktop-only" style={{ flex: '1', maxWidth: '440px' }}>
                <div className="ye-search-box">
                  <input
                    type="text"
                    className="ye-search-input"
                    aria-label="Search AVR, Battery Chargers, Panel, Relay and more"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                  {!searchQuery && (
                    <div className="ye-search-overlay" aria-hidden="true">
                      <span className="ye-search-fixed"><i className="fa-brands fa-sistrix"></i> Search "</span>
                      <span className="ye-search-roll-window">
                        <span key={searchTick} className="ye-search-roll-item">
                          {SEARCH_ROTATING_ITEMS[searchTick]}
                        </span>
                      </span>
                      <span className="ye-search-fixed"></span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Desktop Right Buttons */}
            <div className="desktop-only" style={{ gap: '10px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={handleToggleDarkMode}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={darkMode ? 'Light Mode' : 'Dark Mode'}
                className={`ye-round-theme-toggle ${darkMode ? 'is-dark' : ''}`}
              >
                {darkMode ? <i className="fa-regular fa-eye-slash"></i> : <i className="fa-solid fa-eye-low-vision"></i>}
              </button>

              {isAdminLoggedIn && (
                <button
                  onClick={() => setActiveTab('admin')}
                  style={{
                    backgroundColor: '#059669',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 14px',
                    borderRadius: '5px',
                    fontWeight: '700',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  ⚙️ ADMIN CONSOLE
                </button>
              )}

              <button
                onClick={() => {
                  setSelectedProductPage(null);
                  setActiveTab('catalog');
                }}
                style={{
                  backgroundColor: '#d97706',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 10px',
                  borderRadius: '5px',
                  fontWeight: '700',
                  fontSize: '9px',
                  letterSpacing: '0.4px',
                  cursor: 'pointer'
                }}
              >
                ALL PRODUCTS
              </button>

              <button
                onClick={() => setActiveTab('inquiry')}
                style={{
                  backgroundColor: '#0f2942',
                  color: '#ffffff',
                  border: 'none',
                  padding: '8px 10px',
                  borderRadius: '5px',
                  fontWeight: '700',
                  fontSize: '9px',
                  letterSpacing: '0.4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                INQUIRY LIST
                <span style={{ backgroundColor: '#d97706', color: '#fff', borderRadius: '999px', padding: '2px 5px', fontSize: '9px' }}>
                  {totalInquiryQty}
                </span>
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setAdminMenuOpen((prev) => !prev)}
                  aria-label="More options"
                  style={{
                    backgroundColor: '#f1f5f9',
                    color: '#0f2942',
                    border: '1px solid #cbd5e1',
                    width: '28px',
                    height: '30px',
                    borderRadius: '5px',
                    fontSize: '20px',
                    fontWeight: '900',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  ⋮
                </button>

                {adminMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '44px',
                      right: 0,
                      minWidth: '175px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      boxShadow: '0 10px 25px rgba(15, 41, 66, 0.18)',
                      zIndex: 3000,
                      padding: '6px'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setAdminMenuOpen(false);
                        if (isAdminLoggedIn) {
                          setActiveTab('admin');
                        } else {
                          setLoginError('');
                          setPasswordDropping(false);
                          setFallingDots([]);
                          setLoginStatus('idle');
                          setShowLoginModal(true);
                        }
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        backgroundColor: 'transparent',
                        border: 'none',
                        padding: '10px 12px',
                        borderRadius: '4px',
                        fontSize: '13.5px',
                        fontWeight: '700',
                        color: '#0f2942',
                        cursor: 'pointer'
                      }}
                    >
                      Admin Login
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Toggle + Menu Button */}
            <div className="mobile-only" style={{ gap: '6px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={handleToggleDarkMode}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={darkMode ? 'Light Mode' : 'Dark Mode'}
                className={`ye-round-theme-toggle ${darkMode ? 'is-dark' : ''}`}
              >
                {darkMode ? <i className="fa-regular fa-eye-slash"></i> : <i className="fa-solid fa-eye-low-vision"></i>}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Sidebar Menu"
                className="ye-mobile-menu-btn"
                style={{ fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px' }}
              >
                <span className="ye-two-line-icon" aria-hidden="true">
                  <span />
                  <span />
                </span>
                <span style={{ lineHeight: 1, display: 'inline-flex', alignItems: 'center' }}>Menu</span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar (Completely hidden on Admin Panel) */}
          {!isAdminView && (
            <div className="mobile-only mobile-search-wrap">
              <div className="ye-search-box">
                <input
                  type="text"
                  className="ye-search-input"
                  aria-label="Search AVR, Battery Chargers, Panel, Relay and more"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
                {!searchQuery && (
                  <div className="ye-search-overlay" aria-hidden="true">
                    <span className="ye-search-fixed"><i className="fa-brands fa-sistrix"></i> Search "</span>
                    <span className="ye-search-roll-window">
                      <span key={searchTick} className="ye-search-roll-item">
                        {SEARCH_ROTATING_ITEMS[searchTick]}
                      </span>
                    </span>
                    <span className="ye-search-fixed"></span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Desktop Nav */}
          <nav
            className="desktop-only ye-nav-entrance ye-desktop-nav"
            style={{
              borderTop: '1px solid #e2e8f0',
              padding: '9px 0',
              gap: '26px',
              justifyContent: 'center',
              fontSize: '13.5px',
              fontWeight: '600'
            }}
          >
            <button
              className="ye-desktop-nav-btn"
              onClick={() => {
                setSelectedProductPage(null);
                setActiveTab('catalog');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === 'catalog' ? '#d97706' : '#0f2942',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Product Catalog ({products.length})
            </button>
            <button
              className="ye-desktop-nav-btn"
              onClick={() => setActiveTab('inquiry')}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === 'inquiry' ? '#d97706' : '#0f2942',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Request Quote / Send Mail
            </button>
            <a href={`tel:${companyInfo.phone}`} className="ye-desktop-nav-btn" style={{ color: '#0f2942', textDecoration: 'none' }}>
              Call Technical Support
            </a>
            {isAdminLoggedIn && (
              <button
                onClick={() => setActiveTab('admin')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: activeTab === 'admin' ? '#059669' : '#047857',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Admin Console
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Left Slide-Out Navigation Drawer (Mobile) */}
      {mobileMenuOpen && (
        <div className="mobile-only ye-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <aside className="ye-left-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#ffffff', padding: '18px 16px', borderBottom: '2px solid #0f172a' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <YaduvanshiLogo />
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '800', letterSpacing: '0.6px' }}>{companyInfo.name}</div>
                    <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '2px', color: '#e2e8f0' }}>{companyInfo.subName}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Menu"
                  style={{ background: 'rgba(255,255,255,0.14)', color: '#ffffff', border: 'none', borderRadius: '6px', width: '30px', height: '30px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
              <div style={{ fontSize: '10px', color: '#cbd5e1', marginTop: '10px', lineHeight: '1.35' }}>{companyInfo.tagline}</div>
            </div>

            <div style={{ padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', letterSpacing: '0.8px', padding: '0 8px 4px' }}>NAVIGATION</div>

              <button
                type="button"
                onClick={() => {
                  setSelectedProductPage(null);
                  setActiveTab('catalog');
                  setMobileMenuOpen(false);
                }}
                className={`ye-drawer-nav-btn ${activeTab === 'catalog' ? 'active' : ''}`}
              >
                <span>Product Catalog</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('inquiry');
                  setMobileMenuOpen(false);
                }}
                className={`ye-drawer-nav-btn ${activeTab === 'inquiry' ? 'active' : ''}`}
              >
                <span>Request Quote / Send Mail</span>
              </button>

              <a href={`tel:${companyInfo.phone}`} onClick={() => setMobileMenuOpen(false)} className="ye-drawer-nav-btn">
                <span>Call Technical Support</span>
              </a>

              {isAdminLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('admin');
                    setMobileMenuOpen(false);
                  }}
                  className={`ye-drawer-nav-btn ${activeTab === 'admin' ? 'active' : ''}`}
                >
                  <span>Admin Console</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setLoginError('');
                    setPasswordDropping(false);
                    setFallingDots([]);
                    setLoginStatus('idle');
                    setShowLoginModal(true);
                  }}
                  className="ye-drawer-nav-btn"
                  style={{ border: '1px solid #e2e8f0', marginTop: '4px' }}
                >
                  <span>Admin Login</span>
                </button>
              )}
            </div>

            <div style={{ padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', letterSpacing: '0.8px', padding: '0 8px 4px' }}>CATEGORIES</div>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedProductPage(null);
                    setActiveTab('catalog');
                    setMobileMenuOpen(false);
                  }}
                  style={{
                    fontFamily: "'Plus Jakarta Sans', 'DM Sans', sans-serif",
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '5px',
                    border: 'none',
                    backgroundColor: activeTab === 'catalog' && selectedCategory === cat ? '#0f172a' : 'transparent',
                    color: activeTab === 'catalog' && selectedCategory === cat ? '#ffffff' : '#0f172a',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  • {cat}
                </button>
              ))}
            </div>

            <div style={{ padding: '14px 16px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: '#334155', marginTop: 'auto' }}>
              <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748b', letterSpacing: '0.8px' }}>OFFICIAL DETAILS</div>
              <a href={`tel:${companyInfo.phone}`} style={{ color: '#0f172a', textDecoration: 'none', fontWeight: '600' }}>
                <i style={{ color: '#0f172a' }} className="fa-brands fa-whatsapp"></i> {companyInfo.phone}
              </a>
              <a href={`mailto:${companyInfo.email}`} style={{ color: '#0f172a', textDecoration: 'none', fontWeight: '600', wordBreak: 'break-all' }}>
                <i style={{ color: '#0f172a' }} className="fa-solid fa-envelope"></i> {companyInfo.email}
              </a>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>GST: {companyInfo.gst}</div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="responsive-container ye-mobile-main" style={{ paddingTop: '0px', paddingBottom: '48px', flex: 1 }}>
        {activeTab === 'catalog' &&
          (selectedProductPage ? (
            <Product
              product={selectedProductPage}
              products={products}
              companyInfo={companyInfo}
              onBack={() => setSelectedProductPage(null)}
              onSelectProduct={(p) => {
                setSelectedProductPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDirectEmail={handleDirectSingleEmail}
              onGetBestPrice={(p) => {
                addToInquiry(p);
                setSelectedProductPage(null);
                setActiveTab('inquiry');
              }}
            />
          ) : (
            <div>
              {/* Static Professional Hero Banner */}
              <div className="ye-hero-banner-wrap">
                <div className="ye-hero-banner" aria-label="Yaduvanshi Electronics Banner">
                  <img
                    src={heroBanner}
                    alt="Complete Diesel Generator Control Solutions - Yaduvanshi Electronics"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              </div>

              {/* Category Filter Buttons */}
              <div
                className="ye-nav-entrance"
                style={{
                  display: 'flex',
                  gap: '8px',
                  overflowX: 'auto',
                  paddingBottom: '14px',
                  marginBottom: '14px'
                }}
              >
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`ye-cat-pill ${selectedCategory === cat ? 'is-active' : ''}`}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '4px',
                      border: selectedCategory === cat ? '1px solid #0f2942' : '1px solid #cbd5e1',
                      backgroundColor: selectedCategory === cat ? '#0f2942' : '#ffffff',
                      color: selectedCategory === cat ? '#ffffff' : '#334155',
                      fontWeight: '700',
                      fontSize: '13px',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {loadingProducts && products.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} aria-label="Loading products">
                  {['Control Panels', 'Protection Relays'].map((groupTitle) => (
                    <div key={groupTitle}>
                      <div className="ye-skeleton-block" style={{ width: '150px', height: '20px', marginBottom: '10px' }} />
                      <div className="product-grid">
                        {[1, 2, 3, 4].map((idx) => (
                          <div
                            key={idx}
                            className="ye-product-card ye-card-entrance"
                            style={{
                              backgroundColor: '#ffffff',
                              borderRadius: '3px',
                              border: '1px solid #e2e8f0',
                              overflow: 'hidden'
                            }}
                          >
                            <div className="ye-card-img-wrap" style={{ height: '185px', padding: '10px' }}>
                              <div className="ye-skeleton-block" style={{ width: '100%', height: '100%', borderRadius: '2px' }} />
                            </div>
                            <div className="ye-card-body" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <div className="ye-skeleton-block" style={{ width: '48%', height: '11px' }} />
                              <div className="ye-skeleton-block" style={{ width: '88%', height: '15px' }} />
                              <div className="ye-skeleton-block" style={{ width: '38%', height: '14px' }} />
                            </div>
                            <div className="ye-card-actions" style={{ padding: '0 12px 12px' }}>
                              <div className="ye-skeleton-block" style={{ width: '100%', height: '34px', borderRadius: '3px' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="ye-surface-card" style={{ backgroundColor: '#ffffff', padding: '40px', textAlign: 'center', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                  <h3>No products found matching your search.</h3>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    style={{
                      backgroundColor: '#d97706',
                      color: '#fff',
                      border: 'none',
                      padding: '10px 18px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: '700'
                    }}
                  >
                    Show All Products
                  </button>
                </div>
              ) : (
                Object.entries(
                  filteredProducts.reduce((acc, item) => {
                    const cat = item.category || 'Other';
                    acc[cat] = acc[cat] || [];
                    acc[cat].push(item);
                    return acc;
                  }, {})
                ).map(([catName, catItems]) => (
                  <div key={catName} style={{ marginBottom: '22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '10px' }}>
                      <h3 className="ye-category-heading" style={{ margin: 0, color: '#0f2942', fontSize: '16px', borderBottom: '2px solid #0f2942', paddingBottom: '4px', display: 'inline-block' }}>
                        {catName}
                      </h3>
                      {catItems.length > 2 && (
                        <span className="mobile-only ye-muted-text" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                          Swipe →
                        </span>
                      )}
                    </div>

                    <div className="product-grid">
                      {catItems.map((product) => (
                        <div
                          key={product.id}
                          className="ye-card-entrance ye-product-card"
                          style={{
                            backgroundColor: '#ffffff',
                            borderRadius: '3px',
                            border: '1px solid #e2e8f0',
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            boxShadow: '0 2px 8px rgba(15,41,66,0.04)'
                          }}
                        >
                          <div>
                            <div
                              className="ye-card-img-wrap ye-product-img-wrap"
                              onClick={() => {
                                setSelectedProductPage(product);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              style={{ height: '185px', padding: '10px', backgroundColor: '#f8fafc', cursor: 'pointer', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                              <img
                                src={product.image}
                                alt={product.name}
                                loading="lazy"
                                decoding="async"
                                style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '2px' }}
                              />
                            </div>

                            <div className="ye-card-body" style={{ padding: '12px' }}>
                              <div className="ye-muted-text" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>{product.brand}</div>
                              <h3
                                className="ye-card-title ye-product-title"
                                onClick={() => {
                                  setSelectedProductPage(product);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                style={{ margin: '4px 0 6px', fontSize: '14px', color: '#0f172a', cursor: 'pointer', lineHeight: 1.3 }}
                              >
                                {product.name}
                              </h3>
                              {product.price && (
                                <div style={{ fontSize: '14px', color: '#0f766e', fontWeight: 800 }}>
                                  {product.price}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="ye-card-actions" style={{ padding: '0 12px 12px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                addToInquiry(product);
                                setActiveTab('inquiry');
                              }}
                              style={{
                                width: '100%',
                                backgroundColor: '#0f766e',
                                color: '#ffffff',
                                border: 'none',
                                padding: '9px 10px',
                                borderRadius: '3px',
                                fontWeight: '700',
                                fontSize: '12.5px',
                                cursor: 'pointer'
                              }}
                            >
                              Get Best Price
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ))}

        {/* TAB 3: CUSTOMER INQUIRY LIST & DIRECT EMAIL */}
        {activeTab === 'inquiry' && (
          <div className="inquiry-layout ye-card-entrance" style={{ paddingTop: '22px' }}>
            <div className="ye-surface-card" style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
              <h2 className="ye-category-heading" style={{ marginTop: 0, borderBottom: '2px solid #d97706', paddingBottom: '10px', color: '#0f2942' }}>
                Your Inquiry Basket ({inquiryList.length})
              </h2>
              {inquiryList.length === 0 ? (
                <div className="ye-muted-text" style={{ padding: '24px 0', textAlign: 'center', color: '#64748b' }}>
                  <p>No products selected yet.</p>
                  <button
                    onClick={() => setActiveTab('catalog')}
                    style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '4px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {inquiryList.map((item) => (
                    <div
                      key={item.id}
                      className="ye-inquiry-row"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px',
                        backgroundColor: '#f8fafc',
                        borderRadius: '4px',
                        border: '1px solid #e2e8f0',
                        flexWrap: 'wrap',
                        gap: '10px'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '15px' }}>{item.name}</div>
                        <div className="ye-muted-text" style={{ fontSize: '12px', color: '#64748b' }}>{item.specs}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => updateInquiryQty(item.id, -1)}
                          style={{ width: '28px', height: '28px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#0f172a', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                          -
                        </button>
                        <span style={{ fontWeight: '700', minWidth: '20px', textAlign: 'center' }}>{item.qty}</span>
                        <button
                          onClick={() => updateInquiryQty(item.id, 1)}
                          style={{ width: '28px', height: '28px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#0f172a', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="ye-surface-card" style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
              <h2 className="ye-category-heading" style={{ marginTop: 0, borderBottom: '2px solid #0f2942', paddingBottom: '10px', color: '#0f2942' }}>
                ✉️ Send Inquiry to Yaduvanshi Electronics
              </h2>
              <form onSubmit={handleSendInquiryEmail} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  value={customerForm.customerName}
                  onChange={(e) => setCustomerForm({ ...customerForm, customerName: e.target.value })}
                  style={{ padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="text"
                  placeholder="Your Company / Firm Name"
                  value={customerForm.companyName}
                  onChange={(e) => setCustomerForm({ ...customerForm, companyName: e.target.value })}
                  style={{ padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile / WhatsApp Number *"
                  value={customerForm.customerPhone}
                  onChange={(e) => setCustomerForm({ ...customerForm, customerPhone: e.target.value })}
                  style={{ padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email Address *"
                  value={customerForm.customerEmail}
                  onChange={(e) => setCustomerForm({ ...customerForm, customerEmail: e.target.value })}
                  style={{ padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <textarea
                  rows="3"
                  placeholder="Required quantity or delivery address notes..."
                  value={customerForm.notes}
                  onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })}
                  style={{ padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <button
                  type="submit"
                  style={{ backgroundColor: '#d97706', color: '#ffffff', border: 'none', padding: '13px', borderRadius: '4px', fontWeight: '800', fontSize: '15px', cursor: 'pointer' }}
                >
                  Send Inquiry Mail Now →
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: ADMIN PANEL */}
        {activeTab === 'admin' && isAdminLoggedIn && (
          <div style={{ paddingTop: '22px' }}>
            <Admin
              apiBaseUrl={API_BASE_URL}
              products={products}
              setProducts={setProducts}
              onRefreshProducts={fetchProducts}
              onDeleteProduct={handleDeleteProduct}
              companyInfo={companyInfo}
              showToast={showToast}
              onBackToCatalog={() => setActiveTab('catalog')}
              onLogout={handleAdminLogout}
            />
          </div>
        )}

        {activeTab === 'admin' && !isAdminLoggedIn && (
          <div className="ye-surface-card" style={{ backgroundColor: '#fff', padding: '28px', borderRadius: '4px', border: '1px solid #cbd5e1', textAlign: 'center', marginTop: '22px' }}>
            <h3 style={{ marginTop: 0 }}>Admin Login Required</h3>
            <p className="ye-muted-text" style={{ color: '#475569' }}>Admin panel kholne ke liye pehle login karo.</p>
            <button
              type="button"
              onClick={() => {
                setLoginError('');
                setPasswordDropping(false);
                setFallingDots([]);
                setLoginStatus('idle');
                setShowLoginModal(true);
              }}
              style={{ backgroundColor: '#0d0d0e', color: '#0f172a', border: 'none', padding: '10px 18px', borderRadius: '4px', fontWeight: 700, cursor: 'pointer' }}
            >
              Open Admin Login
            </button>
          </div>
        )}
      </main>

      {/* Product Quick View Modal */}
      {selectedProductModal && (
        <div
          onClick={() => setSelectedProductModal(null)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 4800 }}
        >
          <div
            className="ye-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: '#ffffff', borderRadius: '4px', maxWidth: '550px', width: '100%', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}
          >
            <div style={{ padding: '12px', backgroundColor: '#f8fafc' }}>
              <img src={selectedProductModal.image} alt={selectedProductModal.name} style={{ width: '100%', height: '220px', objectFit: 'contain' }} />
            </div>
            <div style={{ padding: '20px' }}>
              <div style={{ color: '#d97706', fontWeight: '800', fontSize: '12px' }}>
                {selectedProductModal.category} | {selectedProductModal.brand}
              </div>
              <h2 style={{ margin: '6px 0 10px 0', fontSize: '20px', color: '#0f2942' }}>{selectedProductModal.name}</h2>
              <div style={{ backgroundColor: '#f1f5f9', padding: '8px 12px', borderRadius: '4px', fontSize: '13px', fontWeight: '600', marginBottom: '12px' }}>
                {selectedProductModal.specs}
              </div>
              <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>{selectedProductModal.description}</p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
                <button
                  onClick={() => {
                    addToInquiry(selectedProductModal);
                    setSelectedProductModal(null);
                  }}
                  style={{ flex: 1, backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '11px', borderRadius: '4px', fontWeight: '700', cursor: 'pointer' }}
                >
                  + Add to Inquiry
                </button>
                <button
                  onClick={() => setSelectedProductModal(null)}
                  style={{ backgroundColor: '#e2e8f0', color: '#0f2942', border: 'none', padding: '11px 16px', borderRadius: '4px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean Dark Admin Login Modal */}
      {showLoginModal && (
        <div
          onClick={() => {
            if (loginStatus === 'idle') setShowLoginModal(false);
          }}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(2, 6, 23, 0.78)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 5000 }}
        >
          <div
            className="ye-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '370px',
              backgroundColor: '#0f172a',
              color: '#f8fafc',
              border: '1px solid #1e293b',
              borderRadius: '6px',
              padding: '18px',
              boxShadow: '0 24px 50px rgba(0, 0, 0, 0.5)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <strong style={{ fontSize: '15px', color: '#f8fafc' }}>Admin dashboard</strong>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                style={{ background: '#1e293b', color: '#e2e8f0', border: 'none', borderRadius: '4px', width: '28px', height: '28px', fontWeight: '700', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdminAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                required
                placeholder="Admin ID"
                value={adminIdInput}
                onChange={(e) => setAdminIdInput(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '4px', border: '1px solid #334155', backgroundColor: '#1e293b', color: '#f8fafc', fontSize: '16px' }}
              />

              <div>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Password"
                    autoComplete="new-password"
                    value={adminPasswordInput}
                    onChange={(e) => {
                      setAdminPasswordInput(e.target.value);
                      if (passwordDropping) setPasswordDropping(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 40px 10px 12px',
                      borderRadius: '4px',
                      border: `1px solid ${fallingDots.length > 0 ? '#ef4444' : '#334155'}`,
                      backgroundColor: '#1e293b',
                      color: '#f8fafc',
                      fontSize: '16px'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{ position: 'absolute', right: '8px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '4px 6px', color: '#cbd5e1', lineHeight: 1 }}
                  >
                    {showPassword ? <i className="fa-solid fa-eye"></i> : <i className="fa-solid fa-eye-slash"></i>}
                  </button>
                </div>

                {fallingDots.length > 0 && (
                  <div className="ye-falling-dots-layer" aria-hidden="true">
                    {fallingDots.map((dot) => (
                      <span
                        key={dot.id}
                        className="ye-falling-dot"
                        style={{
                          left: `${14 + dot.offsetPx}px`,
                          animationDelay: `${dot.delayMs}ms`,
                          '--dot-drift': `${dot.driftX}px`
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {loginError && <div style={{ color: '#f87171', fontSize: '12px', fontWeight: '700' }}>{loginError}</div>}

              <button
                type="submit"
                disabled={loginStatus !== 'idle'}
                aria-label="Login to admin dashboard"
                className={`ye-login-btn ${loginStatus === 'loading' ? 'is-loading' : ''} ${loginStatus === 'success' ? 'is-success' : ''}`}
              >
                {loginStatus === 'idle' && 'Login to admin dashboard'}
                {loginStatus === 'loading' && <span className="ye-login-spinner" aria-hidden="true" />}
                {loginStatus === 'success' && (
                  <svg
                    className="ye-check-svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* About Us & Contact Details Section (Above Footer) */}
      <section className="ye-info-section" aria-label="About Us and Contact Details">
        <div className="responsive-container">
          <div className="ye-info-grid">
            {/* 1. About Us Timeline */}
            <div className="ye-info-card">
              <h2 className="ye-info-title">About Us</h2>
              <p className="ye-about-summary">
                We <strong>&ldquo;{companyInfo.name} {companyInfo.subName}&rdquo;</strong> are a Wholesale Trader of an
                extensive array of Automatic Voltage Regulator, Genset Controller, RRA Assembly Unit, Genset Stop Solenoid,
                Relay Card, etc.
              </p>

              <div className="ye-timeline-list">
                <div className="ye-timeline-step">
                  <span className="ye-timeline-badge" aria-hidden="true">
                    <i className="fa-solid fa-globe"></i>
                  </span>
                  <span className="ye-timeline-label">Nature of Business</span>
                  <span className="ye-timeline-value">{companyInfo.businessNature}</span>
                </div>

                <div className="ye-timeline-line" aria-hidden="true" />

                <div className="ye-timeline-step">
                  <span className="ye-timeline-badge" aria-hidden="true">
                    <i className="fa-solid fa-industry"></i>
                  </span>
                  <span className="ye-timeline-label">GST Registration Date</span>
                  <span className="ye-timeline-value">{companyInfo.gstRegDate}</span>
                </div>

                <div className="ye-timeline-line" aria-hidden="true" />

                <div className="ye-timeline-step">
                  <span className="ye-timeline-badge" aria-hidden="true">
                    <i className="fa-solid fa-scale-balanced"></i>
                  </span>
                  <span className="ye-timeline-label">Legal Status of Firm</span>
                  <span className="ye-timeline-value">{companyInfo.legalStatus}</span>
                </div>

                <div className="ye-timeline-line" aria-hidden="true" />

                <div className="ye-timeline-step">
                  <span className="ye-timeline-badge" aria-hidden="true">
                    <i className="fa-solid fa-file-lines"></i>
                  </span>
                  <span className="ye-timeline-label">GST No.</span>
                  <span className="ye-timeline-value">{companyInfo.gst}</span>
                </div>
              </div>
            </div>

            {/* 2. Contact Details */}
            <div className="ye-info-card">
              <h2 className="ye-info-title">Contact Details</h2>

              <div className="ye-contact-rows">
                <div className="ye-contact-row">
                  <span className="ye-contact-icon" aria-hidden="true">
                    <i className="fa-solid fa-phone"></i>
                  </span>
                  <a href={`tel:${companyInfo.phone}`} className="ye-contact-link">
                    {companyInfo.phone}
                  </a>
                </div>

                <div className="ye-contact-row">
                  <span className="ye-contact-icon" aria-hidden="true">
                    <i className="fa-solid fa-user"></i>
                  </span>
                  <div className="ye-timeline-value">{companyInfo.ceo}</div>
                </div>

                <div className="ye-contact-row">
                  <span className="ye-contact-icon" aria-hidden="true">
                    <i className="fa-solid fa-location-dot"></i>
                  </span>
                  <div style={{ lineHeight: 1.55 }}>
                    <div className="ye-timeline-value">
                      {companyInfo.name} {companyInfo.subName}
                    </div>
                    <div className="ye-muted-text" style={{ fontSize: '13.5px', color: '#475569' }}>
                      {companyInfo.addressLine1}
                    </div>
                    <div className="ye-muted-text" style={{ fontSize: '13.5px', color: '#475569' }}>
                      {companyInfo.addressLine2}
                    </div>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${companyInfo.name} ${companyInfo.subName} ${companyInfo.addressLine1} ${companyInfo.addressLine2}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="ye-contact-link"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '13.5px', marginTop: '6px' }}
                    >
                      <i className="fa-solid fa-diamond-turn-right"></i> Get Directions
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Fixed Bottom Nav */}
      <nav className="mobile-only ye-mobile-bottom-nav" aria-label="Mobile Navigation">
        <button
          type="button"
          className={`ye-mobile-bottom-btn ${activeTab === 'catalog' && selectedCategory === 'All' ? 'active' : ''}`}
          onClick={() => {
            setSelectedCategory('All');
            setSelectedProductPage(null);
            setActiveTab('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
            </svg>
          </span>
        </button>

        <button
          type="button"
          className={`ye-mobile-bottom-btn ${activeTab === 'catalog' ? 'active' : ''}`}
          onClick={() => {
            setSelectedProductPage(null);
            setActiveTab('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
          </span>
        </button>

        <button
          type="button"
          className={`ye-mobile-bottom-btn ${activeTab === 'inquiry' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('inquiry');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </span>
        </button>

        <a href={`tel:${companyInfo.phone}`} className="ye-mobile-bottom-btn">
          <span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </span>
        </a>
      </nav>

      {/* Clean Footer */}
      <footer
        className="ye-mobile-footer"
        style={{
          backgroundColor: darkMode ? '#060b16' : '#0f2942',
          color: '#e2e8f0',
          padding: '24px 0',
          borderTop: '1px solid #d97706',
          fontSize: '13px'
        }}
      >
        <div className="responsive-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <strong className="ye-footer-text" style={{ color: '#ffffff', fontSize: '15px' }}>
              ©️ 2026 All Rights Reserved || YADUVANSHI ELECTRONICS
            </strong>
            <div className="ye-footer-sub" style={{ textAlign: 'center', color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
              {companyInfo.tagline}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Homepage;