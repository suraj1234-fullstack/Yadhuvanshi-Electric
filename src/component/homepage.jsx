import React, { useState, useEffect } from 'react';
import Admin from './Admin';
import yelogo from '../assets/logo.jpeg';
import Product from './products';

const API_BASE_URL = 'https://yaduvanshi-elec-api.onrender.com';

// Auto-scrolling banner images (aap baad mein apni photos se replace kar sakte ho)
const BANNER_SLIDES = [
  { title: 'AVR Controllers', img: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80' },
  { title: 'AMF Control Panels', img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80' },
  { title: 'DG Protection Relays', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80' },
  { title: 'Battery Chargers', img: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=900&q=80' },
  { title: 'Synchronizing Panels', img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80' },
  { title: 'Speed Governors', img: 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=900&q=80' },
  { title: 'Actuators & Sensors', img: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=900&q=80' },
  { title: 'Digital Meters', img: 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?auto=format&fit=crop&w=900&q=80' },
  { title: 'Engine Control Modules', img: 'https://images.unsplash.com/photo-1581093458791-9d42e3c7e117?auto=format&fit=crop&w=900&q=80' },
  { title: 'Spare Parts & Wiring', img: 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&w=900&q=80' }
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
  image:
    p.imageUrl ||
    p.image ||
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80',
  description: p.description || ''
});

const Homepage = () => {
  // Yaduvanshi Electronics Official Details
  const companyInfo = {
    name: 'YADUVANSHI',
    subName: 'ELECTRONICS',
    tagline: 'COMPLETE SOLUTIONS FOR DIESEL GENERATOR CONTROL SYSTEM',
    slogan: 'Powering Solutions. Enabling Innovation.',
    phone: '+91 8298504735',
    email: 'saurabhyadav1621101@gmail.com',
    gst: '06ASVPY3647G1ZY',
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
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'inquiry' | 'admin'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProductModal, setSelectedProductModal] = useState(null);
  const [selectedProductPage, setSelectedProductPage] = useState(null);

  const [toastMessage, setToastMessage] = useState('');
  const [showSplash, setShowSplash] = useState(true);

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
    const timer = setTimeout(() => setShowSplash(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  // Search handler that ALSO works when inside product.jsx
  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (selectedProductPage) {
      setSelectedProductPage(null);
    }
    if (activeTab !== 'catalog') {
      setActiveTab('catalog');
    }
  };

  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [adminIdInput, setAdminIdInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return sessionStorage.getItem('ye_admin_auth') === 'true';
  });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginError, setLoginError] = useState('');

  const handleAdminAuthSubmit = (e) => {
    e.preventDefault();
    const isIdCorrect = adminIdInput.trim().toLowerCase() === 'suraj';
    const isPassCorrect = adminPasswordInput.trim().length > 0;

    if (isIdCorrect && isPassCorrect) {
      setLoginError('');
      setShowLoginModal(false);
      setAdminMenuOpen(false);
      setIsAdminLoggedIn(true);
      sessionStorage.setItem('ye_admin_auth', 'true');
      setActiveTab('admin');
      setAdminIdInput('');
      setAdminPasswordInput('');
      setShowPassword(false);
      showToast('Welcome Suraj! Opening Admin Panel...');
    } else {
      setLoginError('Admin ID में "suraj" और कोई भी Password डालें।');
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

  return (
    <div
      style={{
        fontFamily: "'Plus Jakarta Sans', 'DM Sans', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        backgroundColor: '#f1f5f9',
        color: '#0f172a',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        margin: 0,
        padding: 0
      }}
    >
      {/* Simple White Splash Intro */}
      {showSplash && (
        <div
          onClick={() => setShowSplash(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px'
          }}
        >
          <div className="ye-splash-simple-text">
            YADUVANSHI ELECTRONICS
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

        input::-ms-reveal, input::-ms-clear { display: none !important; }
        input::-webkit-contacts-auto-fill-button, input::-webkit-credentials-auto-fill-button { display: none !important; }

        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; }

        @keyframes yeSimpleRise {
          0% { transform: translateY(20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .ye-splash-simple-text {
          font-family: 'Plus Jakarta Sans', 'DM Sans', system-ui, sans-serif;
          font-size: clamp(22px, 5.5vw, 38px);
          font-weight: 800;
          letter-spacing: 0.04em;
          color: #0f172a;
          text-align: center;
          animation: yeSimpleRise 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        /* Auto-scrolling Banner Marquee */
        @keyframes yeBannerScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .ye-banner-viewport {
          width: 100%;
          overflow: hidden;
          margin-bottom: 16px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
        }
        .ye-banner-track {
          display: flex;
          gap: 10px;
          width: max-content;
          padding: 8px;
          animation: yeBannerScroll 36s linear infinite;
        }
        .ye-banner-track:hover {
          animation-play-state: paused;
        }
        .ye-banner-slide {
          position: relative;
          width: 240px;
          height: 112px;
          border-radius: 8px;
          overflow: hidden;
          flex-shrink: 0;
          background: #0f172a;
        }
        .ye-banner-slide img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.82;
        }
        .ye-banner-caption {
          position: absolute;
          left: 8px;
          bottom: 8px;
          background: rgba(15, 23, 42, 0.78);
          color: #ffffff;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 4px;
        }

        /* Two Bold Lines Menu Icon */
        .ye-two-line-icon {
          display: inline-flex;
          flex-direction: column;
          justify-content: center;
          gap: 4.5px;
          width: 18px;
        }
        .ye-two-line-icon span {
          display: block;
          width: 100%;
          height: 2.5px;
          border-radius: 2px;
          background-color: #0f172a;
        }

        @keyframes yeNavSlideIn {
          0% { transform: translateY(-10px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes yeCardRiseUp {
          0% { transform: translateY(22px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .ye-nav-entrance {
          animation: yeNavSlideIn 0.55s ease-out both;
        }
        .ye-card-entrance {
          animation: yeCardRiseUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .ye-card-entrance:nth-child(2) { animation-delay: 0.08s; }
        .ye-card-entrance:nth-child(3) { animation-delay: 0.16s; }
        .ye-card-entrance:nth-child(4) { animation-delay: 0.24s; }
        .ye-card-entrance:nth-child(n+5) { animation-delay: 0.3s; }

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
          border-radius: 7px;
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

          .ye-banner-slide {
            width: 190px;
            height: 92px;
          }

          @keyframes yeHeaderLogoDrop {
            0% { transform: translateY(-14px) scale(0.9); opacity: 0; }
            100% { transform: translateY(0) scale(1); opacity: 1; }
          }
          @keyframes yeHeaderTextIn {
            0% { transform: translateX(-16px); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
          }
          .ye-brand-logo-anim {
            animation: yeHeaderLogoDrop 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .ye-brand-text-anim {
            animation: yeHeaderTextIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
          }

          /* 2 Products Visible in One Row + Horizontal Swipe */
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
            padding: 2px 2px 10px;
          }
          .product-grid::-webkit-scrollbar {
            display: none;
          }
          .product-grid > .ye-card-entrance {
            flex: 0 0 calc(50% - 5px) !important;
            max-width: calc(50% - 5px);
            scroll-snap-align: start;
          }
          .ye-card-img-wrap {
            height: 125px !important;
          }
          .ye-card-body { padding: 8px !important; }
          .ye-card-title { font-size: 12px !important; }
          .ye-card-actions { padding: 0 8px 8px !important; }
          .ye-card-actions button { padding: 7px 6px !important; font-size: 11px !important; }

          .ye-mobile-top-strip { display: none !important; }
          .responsive-container { padding: 0 14px; }
          .header-main-row { padding: 9px 0; gap: 10px; }
          .ye-mobile-main { padding-bottom: calc(92px + env(safe-area-inset-bottom, 0px)) !important; }

          /* Edge-to-Edge Solid Black Bottom Nav */
          .ye-mobile-bottom-nav {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 4200;
            display: grid !important;
            grid-template-columns: repeat(4, 1fr);
            gap: 0;
            background: #0f172a;
            border-top: 1px solid #1e293b;
            border-radius: 0;
            padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 0px));
            box-shadow: 0 -6px 20px rgba(15, 23, 42, 0.25);
          }
          .ye-mobile-bottom-btn {
            background: transparent;
            border: none;
            color: #e2e8f0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            font-size: 10px;
            font-weight: 700;
            padding: 6px 4px;
            border-radius: 0;
            cursor: pointer;
            text-decoration: none;
            transition: transform 0.18s ease, background-color 0.2s ease, color 0.2s ease;
          }
          .ye-mobile-bottom-btn:active {
            transform: scale(0.94);
          }
          .ye-mobile-bottom-btn.active {
            color: #ffffff;
            background: #1e293b;
          }
          .ye-mobile-menu-btn {
            background: #f1f5f9 !important;
            color: #0f2942 !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: 999px !important;
            padding: 7px 14px !important;
            box-shadow: 0 2px 8px rgba(15, 41, 66, 0.08);
          }
          .ye-mobile-footer {
            padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;
          }
          .mobile-brand-title { font-size: 16.5px !important; letter-spacing: 0.5px !important; }
          .mobile-brand-sub { font-size: 9.5px !important; letter-spacing: 2px !important; }
          .mobile-search-wrap { padding-bottom: 10px; flex-direction: column; gap: 6px; }
          .inquiry-layout { grid-template-columns: 1fr; gap: 14px; }
          .ye-footer-text { font-size: 11px !important; text-align: center !important; }
          .ye-footer-sub { font-size: 9.5px !important; letter-spacing: 0.3px; text-align: center !important; }
          .ye-modal-card { max-height: 88vh; overflow-y: auto; border-radius: 10px !important; }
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
            borderRadius: '8px',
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
              <div className="ye-brand-logo-anim">
                <YaduvanshiLogo />
              </div>
              <div className="ye-brand-text-anim">
                <div
                  className="mobile-brand-title"
                  style={{ fontSize: '24px', fontWeight: '500', letterSpacing: '0.6px', color: '#0f2942', lineHeight: '1.05' }}
                >
                  {companyInfo.name}
                  <span style={{ fontSize: 'clamp(6px, 0.75vw, 10px)', lineHeight: 1, verticalAlign: 'super', marginLeft: '2px', fontWeight: 300 }}>®️</span>
                </div>
                <div
                  className="mobile-brand-sub"
                  style={{ fontSize: '11.5px', fontWeight: '600', letterSpacing: '3px', color: '#d97706', marginTop: '2px' }}
                >
                  — {companyInfo.subName} —
                </div>
                <div
                  className="desktop-only"
                  style={{ fontSize: '9.5px', fontWeight: '700', letterSpacing: '0.5px', color: '#475569', marginTop: '3px', lineHeight: '1.2' }}
                >
                  {companyInfo.tagline}
                </div>
              </div>
            </div>

            {/* Desktop Search */}
            <div className="desktop-only" style={{ flex: '1', maxWidth: '420px' }}>
              <input
                type="text"
                placeholder="🔍︎ Search AVR,Pannel,Relay and more"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            {/* Desktop Right Buttons */}
            <div className="desktop-only" style={{ gap: '10px', alignItems: 'center' }}>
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

            {/* Mobile Menu Button (2 Bold Lines) */}
            <div className="mobile-only" style={{ gap: '6px', alignItems: 'center' }}>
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
                <span>Menu</span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="mobile-only mobile-search-wrap">
            <input
              type="text"
              placeholder="🔍︎ Search AVR,Pannel,Relay and more"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '13.5px',
                outline: 'none'
              }}
            />
          </div>

          {/* Desktop Nav */}
          <nav
            className="desktop-only ye-nav-entrance"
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
            <a href={`tel:${companyInfo.phone}`} style={{ color: '#0f2942', textDecoration: 'none' }}>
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

              <a
                href={`tel:${companyInfo.phone}`}
                onClick={() => setMobileMenuOpen(false)}
                className="ye-drawer-nav-btn"
              >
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
                    borderRadius: '6px',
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
      <main className="responsive-container ye-mobile-main" style={{ paddingTop: '22px', paddingBottom: '48px', flex: 1 }}>
        {/* TAB 1: CUSTOMER PRODUCT CATALOG */}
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
              {/* Auto-Scrolling Top Banner */}
              <div className="ye-banner-viewport" aria-label="Featured Categories Banner">
                <div className="ye-banner-track">
                  {[...BANNER_SLIDES, ...BANNER_SLIDES].map((slide, idx) => (
                    <div key={idx} className="ye-banner-slide">
                      <img src={slide.img} alt={slide.title} />
                      <span className="ye-banner-caption">{slide.title}</span>
                    </div>
                  ))}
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
                    style={{
                      padding: '8px 16px',
                      borderRadius: '20px',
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

              {loadingProducts ? (
                <div style={{ backgroundColor: '#fff', padding: '36px', textAlign: 'center', borderRadius: '8px' }}>
                  Loading products from server...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div style={{ backgroundColor: '#ffffff', padding: '40px', textAlign: 'center', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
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
                      <h3 style={{ margin: 0, color: '#0f2942', fontSize: '16px', borderBottom: '2px solid #0f2942', paddingBottom: '4px', display: 'inline-block' }}>
                        {catName}
                      </h3>
                      {catItems.length > 2 && (
                        <span className="mobile-only" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                          Swipe →
                        </span>
                      )}
                    </div>

                    <div className="product-grid">
                      {catItems.map((product) => (
                        <div
                          key={product.id}
                          className="ye-card-entrance"
                          style={{
                            backgroundColor: '#ffffff',
                            borderRadius: '7px',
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
                              className="ye-card-img-wrap"
                              onClick={() => {
                                setSelectedProductPage(product);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              style={{ height: '185px', backgroundColor: '#f8fafc', cursor: 'pointer', overflow: 'hidden' }}
                            >
                              <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>

                            <div className="ye-card-body" style={{ padding: '12px' }}>
                              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>{product.brand}</div>
                              <h3
                                className="ye-card-title"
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
                                borderRadius: '5px',
                                fontWeight: 700,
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
          <div className="inquiry-layout ye-card-entrance">
            <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <h2 style={{ marginTop: 0, borderBottom: '2px solid #d97706', paddingBottom: '10px', color: '#0f2942' }}>
                Your Inquiry Basket ({inquiryList.length})
              </h2>
              {inquiryList.length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b' }}>
                  <p>No products selected yet.</p>
                  <button
                    onClick={() => setActiveTab('catalog')}
                    style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '5px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {inquiryList.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px',
                        backgroundColor: '#f8fafc',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        flexWrap: 'wrap',
                        gap: '10px'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '15px' }}>{item.name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{item.specs}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => updateInquiryQty(item.id, -1)}
                          style={{ width: '28px', height: '28px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#fff', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                          -
                        </button>
                        <span style={{ fontWeight: '700', minWidth: '20px', textAlign: 'center' }}>{item.qty}</span>
                        <button
                          onClick={() => updateInquiryQty(item.id, 1)}
                          style={{ width: '28px', height: '28px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#fff', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <h2 style={{ marginTop: 0, borderBottom: '2px solid #0f2942', paddingBottom: '10px', color: '#0f2942' }}>
                ✉️ Send Inquiry to Yaduvanshi Electronics
              </h2>
              <form onSubmit={handleSendInquiryEmail} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  value={customerForm.customerName}
                  onChange={(e) => setCustomerForm({ ...customerForm, customerName: e.target.value })}
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="text"
                  placeholder="Your Company / Firm Name"
                  value={customerForm.companyName}
                  onChange={(e) => setCustomerForm({ ...customerForm, companyName: e.target.value })}
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile / WhatsApp Number *"
                  value={customerForm.customerPhone}
                  onChange={(e) => setCustomerForm({ ...customerForm, customerPhone: e.target.value })}
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email Address *"
                  value={customerForm.customerEmail}
                  onChange={(e) => setCustomerForm({ ...customerForm, customerEmail: e.target.value })}
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <textarea
                  rows="3"
                  placeholder="Required quantity or delivery address notes..."
                  value={customerForm.notes}
                  onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })}
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <button
                  type="submit"
                  style={{ backgroundColor: '#d97706', color: '#ffffff', border: 'none', padding: '13px', borderRadius: '5px', fontWeight: '800', fontSize: '15px', cursor: 'pointer' }}
                >
                  Send Inquiry Mail Now →
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: ADMIN PANEL */}
        {activeTab === 'admin' && isAdminLoggedIn && (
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
        )}

        {activeTab === 'admin' && !isAdminLoggedIn && (
          <div style={{ backgroundColor: '#fff', padding: '28px', borderRadius: '8px', border: '1px solid #cbd5e1', textAlign: 'center' }}>
            <h3 style={{ marginTop: 0, color: '#0f2942' }}>Admin Login Required</h3>
            <p style={{ color: '#475569' }}>Admin panel kholne ke liye pehle login karo.</p>
            <button
              type="button"
              onClick={() => {
                setLoginError('');
                setShowLoginModal(true);
              }}
              style={{ backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 700, cursor: 'pointer' }}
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
            style={{ backgroundColor: '#ffffff', borderRadius: '8px', maxWidth: '550px', width: '100%', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}
          >
            <img src={selectedProductModal.image} alt={selectedProductModal.name} style={{ width: '100%', height: '240px', objectFit: 'cover' }} />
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
                  style={{ flex: 1, backgroundColor: '#d97706', color: '#fff', border: 'none', padding: '11px', borderRadius: '5px', fontWeight: '700', cursor: 'pointer' }}
                >
                  + Add to Inquiry
                </button>
                <button
                  onClick={() => setSelectedProductModal(null)}
                  style={{ backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', padding: '11px 16px', borderRadius: '5px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {showLoginModal && (
        <div
          onClick={() => setShowLoginModal(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.68)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 5000 }}
        >
          <div
            className="ye-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '390px', backgroundColor: '#ffffff', borderRadius: '8px', borderTop: '4px solid #d97706', padding: '20px', boxShadow: '0 20px 40px rgba(0, 0, 0, 0.28)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <strong style={{ fontSize: '15px', color: '#0f2942' }}>Admin dashboard</strong>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '4px', width: '28px', height: '28px', fontWeight: '700', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdminAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                required
                placeholder="Admin ID (suraj)"
                value={adminIdInput}
                onChange={(e) => setAdminIdInput(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Password"
                  autoComplete="new-password"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  style={{ width: '100%', padding: '10px 40px 10px 12px', borderRadius: '5px', border: '1px solid #05080b', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ position: 'absolute', right: '8px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '4px 6px', color: '#0f2942', lineHeight: 1 }}
                >
                  {showPassword ? <i className="fa-solid fa-eye"></i> : <i className="fa-solid fa-eye-slash"></i>}
                </button>
              </div>

              {loginError && <div style={{ color: '#dc2626', fontSize: '12.5px', fontWeight: '700' }}>{loginError}</div>}
              <button
                type="submit"
                style={{ width: '100%', backgroundColor: '#d97706', color: '#ffffff', border: 'none', padding: '11px', borderRadius: '5px', fontWeight: '800', fontSize: '14px', cursor: 'pointer' }}
              >
                Login to admin dashboard
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Nav (Edge-to-Edge Solid Black) */}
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
          <span>🏠</span>
          <span>Home</span>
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
          <span>📦</span>
          <span>Products</span>
        </button>

        <button
          type="button"
          className={`ye-mobile-bottom-btn ${activeTab === 'inquiry' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('inquiry');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span>✉️</span>
          <span>Inquiry</span>
        </button>

        <a href={`tel:${companyInfo.phone}`} className="ye-mobile-bottom-btn">
          <span>📞</span>
          <span>Contact</span>
        </a>
      </nav>

      {/* Footer */}
      <footer className="ye-mobile-footer" style={{ backgroundColor: '#0f2942', color: '#e2e8f0', padding: '24px 0', borderTop: '1px solid #d97706', fontSize: '13px' }}>
        <div className="responsive-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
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
