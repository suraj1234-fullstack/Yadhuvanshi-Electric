import React, { useState, useEffect } from 'react';
import Admin from './Admin';
import yelogo from '../assets/logo.jpeg';

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'Automatic Voltage Regulator (AVR) MX341',
    category: 'AVR & Controllers',
    brand: 'Stamford / Cummins',
    specs: '400 kW to 2,500 kW | Brushless Excitation',
    image:
      'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80',
    description:
      'High-precision automatic voltage regulator for diesel generators, preventing voltage hunting and load swings.'
  },
  {
    id: 2,
    name: 'Deep Sea AMF Auto Mains Failure Controller',
    category: 'Control Panels',
    brand: 'Deep Sea Electronics',
    specs: 'LCD Display | Auto Start/Stop | Engine Protection',
    image:
      'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=600&q=80',
    description:
      'Complete diesel generator control and protection module with real-time digital monitoring.'
  },
  {
    id: 3,
    name: 'Industrial Voltage Monitoring & Protection Relay',
    category: 'Protection Relays',
    brand: 'Yaduvanshi Electronics',
    specs: '3-Phase Over/Under Voltage | Phase Sequence Protection',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
    description:
      'Heavy-duty PCB and relay protection system built for reliable generator control panels.'
  },
  {
    id: 4,
    name: 'Generator Battery Charger & Control PCB Board',
    category: 'PCB & Chargers',
    brand: 'Yaduvanshi Electronics',
    specs: '12V / 24V DC | Short-Circuit & Overload Protected',
    image:
      'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=600&q=80',
    description:
      'Advanced technology SMPS battery charger and auxiliary control board for DG sets.'
  }
];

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
    adminPassword: 'admin123' // आप यहाँ अपना पासवर्ड बदल सकते हैं
  };

  // States
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('ye_catalog_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [inquiryList, setInquiryList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'inquiry' | 'admin'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProductModal, setSelectedProductModal] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2600);
    return () => clearTimeout(timer);
  }, []);

  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [adminRoleInput, setAdminRoleInput] = useState('');
  const [adminIdInput, setAdminIdInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Admin Role + Password चेक करके Admin.jsx पर भेजने का फ़ंक्शन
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

  // Admin Auth States
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return sessionStorage.getItem('ye_admin_auth') === 'true';
  });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginInput, setLoginInput] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Admin Upload Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Control Panels',
    brand: 'Yaduvanshi Electronics',
    specs: '',
    image: '',
    description: ''
  });

  // Customer Inquiry Form State
  const [customerForm, setCustomerForm] = useState({
    customerName: '',
    companyName: '',
    customerEmail: '',
    customerPhone: '',
    notes: ''
  });

  useEffect(() => {
    localStorage.setItem('ye_catalog_products', JSON.stringify(products));
  }, [products]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Categories & Filtering
  const categories = ['All', ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.specs.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Customer Inquiry Handlers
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

  // Direct Email Trigger (mailto)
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

  // Admin Image Upload Handler
  const handleImageFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewProduct({ ...newProduct, image: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleAddProductSubmit = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.specs) {
      showToast('Please enter Product Name and Specifications');
      return;
    }
    const created = {
      ...newProduct,
      id: Date.now(),
      image:
        newProduct.image ||
        'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80'
    };
    setProducts([created, ...products]);
    setNewProduct({
      name: '',
      category: 'Control Panels',
      brand: 'Yaduvanshi Electronics',
      specs: '',
      image: '',
      description: ''
    });
    showToast('Product published to catalog successfully!');
  };

  const handleDeleteProduct = (id) => {
    setProducts(products.filter((p) => p.id !== id));
    showToast('Product deleted from catalog.');
  };

  // Custom Peacock Feather + YE + Flute SVG Logo Component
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
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        backgroundColor: '#f1f5f9',
        color: '#0f172a',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        margin: 0,
        padding: 0
      }}
    >
      {showSplash && (
        <div
          onClick={() => setShowSplash(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: '#0f2942',
            backgroundImage:
              'radial-gradient(circle at 50% 40%, #1b3f63 0%, #0f2942 70%, #081624 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            color: '#ffffff',
            gap: '14px',
            padding: '20px'
          }}
        >
          <div className="ye-logo-anim">
            <YaduvanshiLogo />
          </div>
          <div
            className="ye-text-left"
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '8px',
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}
          >
            <span style={{ fontSize: '24px', fontWeight: '900', letterSpacing: '1px' }}>
              YADUVANSHI
            </span>
            <span
              style={{
                fontSize: '24px',
                fontWeight: '800',
                color: '#fbbf24',
                letterSpacing: '2px'
              }}
            >
              ELECTRONICS
            </span>
          </div>

          <div className="ye-splash-line" />

          <div className="ye-subline-anim">
            COMPLETE SOLUTIONS FOR DIESEL GENERATOR CONTROLERS
          </div>
        </div>
      )}

      {/* Responsive Media Queries (Desktop untouched + Left Slide Drawer Mobile + Entrance Animations) */}
      <style>{`
        input::-ms-reveal, input::-ms-clear { display: none !important; }
        input::-webkit-contacts-auto-fill-button, input::-webkit-credentials-auto-fill-button { display: none !important; }

        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; }

        @keyframes yeLogoHoverIn {
          0% { transform: translateY(-24px) scale(0.85); opacity: 0; }
          100% { transform: translateY(0px) scale(1.4); opacity: 1; }
        }

        @keyframes yeSublineReveal {
          0% {
            transform: translateY(12px);
            opacity: 0.25;
          }
          100% {
            transform: translateY(0px);
            opacity: 0.92;
          }
        }

        .ye-subline-anim {
          font-size: 10px;
          font-weight: 100;
          letter-spacing: 0.2px;
          font-Style: italic;
          color: #dfe7f0;
          text-align: center;
          animation: yeSublineReveal 0.95s ease-out forwards;
        }

        @keyframes yeLineGrow {
          0% { width: 0px; opacity: 0; }
          100% { width: 110px; opacity: 0.9; }
        }

        .ye-splash-line {
          height: 1.5px;
          background: linear-gradient(90deg, transparent, #f59e0b, transparent);
          animation: yeLineGrow 0.8s ease-out 0.2s both;
        }

        .ye-subline-anim {
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.9px;
          color: #e2e8f0;
          text-align: center;
          max-width: 360px;
          line-height: 1.45;
          animation: yeSublineReveal 0.9s ease-out 0.3s both;
        }

        @keyframes yeFloatLoop {
          0%, 100% { transform: translateY(0px) scale(1.8); }
        }
        @keyframes yeSlideLeftCombine {
          0% { transform: translateX(-140px); opacity: 0; }
          100% { transform: translateX(0px); opacity: 1; }
        }
        .ye-logo-anim {
          animation: yeLogoHoverIn 0.9s ease-out forwards;
        }
        .ye-text-left {
          animation: yeSlideLeftCombine 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        /* Website Entrance Animations after Splash */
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
        .admin-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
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
          box-shadow: 8px 0 30px rgba(8, 22, 36, 0.35);
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          animation: yeDrawerSlideRight 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes yeDrawerSlideRight {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(0); }
        }

        @media (max-width: 900px) {
          .desktop-only { display: none !important; }
          .mobile-only { display: flex !important; }
          .responsive-container { padding: 0 14px; }
          .header-main-row {
            padding: 9px 0;
            gap: 10px;
          }
          .mobile-brand-title {
            font-size: 16.5px !important;
            letter-spacing: 0.5px !important;
          }
          .mobile-brand-sub {
            font-size: 9.5px !important;
            letter-spacing: 2px !important;
          }
          .mobile-top-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
          }
          .mobile-search-wrap {
            padding-bottom: 10px;
            flex-direction: column;
            gap: 6px;
          }
          .inquiry-layout {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .admin-grid {
            grid-template-columns: 1fr;
          }
          .ye-footer-text {
            font-size: 11px !important;
            text-align: center !important;
          }
          .ye-footer-sub {
            font-size: 9.5px !important;
            letter-spacing: 0.3px;
            text-align: center !important;
          }
          .ye-modal-card {
            max-height: 88vh;
            overflow-y: auto;
            border-radius: 10px !important;
          }
        }

        @media (max-width: 480px) {
          .product-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }
        }

        @media (min-width: 2200px) {
          .responsive-container {
            max-width: 2200px;
          }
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

      {/* Top Contact & GST Strip (Matches Poster Footer Info) */}
      <div
        style={{
          backgroundColor: '#1a374f',
          color: '#e2e8f0',
          fontSize: '12.5px',
          padding: '7px 0',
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
            <a
              href={`tel:${companyInfo.phone}`}
              style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '600' }}
            >
              <i style={{ color: '#39be6c' }} className="fa-brands fa-whatsapp"></i>{' '}
              {companyInfo.phone}
            </a>
            <a
              href={`mailto:${companyInfo.email}`}
              style={{ color: '#fffefd', textDecoration: 'none', fontWeight: '600' }}
            >
              <i style={{ color: '#fbbf24' }} className="fa-solid fa-envelope"></i>{' '}
              {companyInfo.email}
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
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px' }}
            >
              <i className="fa-brands fa-twitter"></i>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '900' }}
            >
              <i className="fa-brands fa-square-facebook"></i>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '300' }}
            >
              𝕏
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '900' }}
            >
              <i className="fa-brands fa-square-linkedin"></i>
            </a>
            <a
              href="https://ebay.com"
              target="_blank"
              rel="noreferrer"
              aria-label="eBay"
              style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}
            >
              ebay
            </a>
          </div>
        </div>

        {/* Mobile Clean Top Strip (Left Drawer Trigger + GST + Inquiry Badge) */}
        <div className="responsive-container mobile-only mobile-top-bar">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open Navigation Drawer"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              border: '1px solid rgba(251, 191, 36, 0.45)',
              borderRadius: '6px',
              padding: '4px 9px',
              fontSize: '11.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>☰</span>
            <span>Menu</span>
          </button>

          <span
            style={{
              backgroundColor: 'rgba(251, 191, 36, 0.14)',
              border: '1px solid rgba(251, 191, 36, 0.45)',
              color: '#fbbf24',
              padding: '2px 7px',
              borderRadius: '4px',
              fontSize: '10px',
              fontWeight: '600'
            }}
          >
            GST: {companyInfo.gst}
          </span>

          <button
            type="button"
            onClick={() => setActiveTab('inquiry')}
            style={{
              backgroundColor: '#d97706',
              color: '#ffffff',
              border: 'none',
              padding: '4px 9px',
              borderRadius: '5px',
              fontSize: '11px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            Inquiry ({totalInquiryQty})
          </button>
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
            {/* Brand Identity with Logo */}
            <div
              onClick={() => setActiveTab('catalog')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer'
              }}
            >
              <YaduvanshiLogo />
              <div>
                <div
                  className="mobile-brand-title"
                  style={{
                    fontSize: '24px',
                    fontWeight: '500',
                    letterSpacing: '0.6px',
                    color: '#0f2942',
                    lineHeight: '1.05'
                  }}
                >
                  {companyInfo.name}
                </div>
                <div
                  className="mobile-brand-sub"
                  style={{
                    fontSize: '11.5px',
                    fontWeight: '600',
                    letterSpacing: '3px',
                    color: '#d97706',
                    marginTop: '2px'
                  }}
                >
                  — {companyInfo.subName} —
                </div>
                <div
                  className="desktop-only"
                  style={{
                    fontSize: '9.5px',
                    fontWeight: '700',
                    letterSpacing: '0.5px',
                    color: '#475569',
                    marginTop: '3px',
                    lineHeight: '1.2'
                  }}
                >
                  {companyInfo.tagline}
                </div>
              </div>
            </div>

            <div className="desktop-only" style={{ flex: '1', maxWidth: '420px' }}>
              <input
                type="text"
                placeholder="🔍︎ Search AVR,Pannel,Relay and more"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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

            {/* Right Action Buttons (Desktop untouched) */}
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
                  ⚙️ MANAGE PRODUCTS
                </button>
              )}

              <button
                onClick={() => setActiveTab('catalog')}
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
                <span
                  style={{
                    backgroundColor: '#d97706',
                    color: '#fff',
                    borderRadius: '999px',
                    padding: '2px 5px',
                    fontSize: '9px'
                  }}
                >
                  {totalInquiryQty}
                </span>
              </button>

              {/* Inquiry List के साइड में Three Dots (⋮) */}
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

            {/* Mobile Clean Quick Action (Opens Left Slide Drawer) */}
            <div className="mobile-only" style={{ gap: '6px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Sidebar Menu"
                style={{
                  backgroundColor: '#0f2942',
                  color: '#ffffff',
                  border: '1px solid #1e3a5f',
                  borderRadius: '6px',
                  padding: '7px 11px',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>☰</span>
                <span>Explore</span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="mobile-only mobile-search-wrap">
            <input
              type="text"
              placeholder="🔍︎ Search AVR,Pannel,Relay and more"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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

          {/* Desktop Clean Navigation Bar (Only Customer Links + Smooth Entrance) */}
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
              onClick={() => setActiveTab('catalog')}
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
            <a
              href={`tel:${companyInfo.phone}`}
              style={{ color: '#0f2942', textDecoration: 'none' }}
            >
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
                + Owner Upload Panel
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Left Slide-Out Navigation Drawer (Mobile Enterprise / NASA Style) */}
      {mobileMenuOpen && (
        <div
          className="mobile-only ye-drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside className="ye-left-drawer" onClick={(e) => e.stopPropagation()}>
            {/* Drawer Header */}
            <div
              style={{
                background: 'linear-gradient(135deg, #0f2942 0%, #1b3f63 100%)',
                color: '#ffffff',
                padding: '18px 16px',
                borderBottom: '3px solid #d97706'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <YaduvanshiLogo />
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '800', letterSpacing: '0.6px' }}>
                      {companyInfo.name}
                    </div>
                    <div
                      style={{
                        fontSize: '10px',
                        fontWeight: '700',
                        letterSpacing: '2px',
                        color: '#fbbf24'
                      }}
                    >
                      {companyInfo.subName}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Menu"
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    width: '30px',
                    height: '30px',
                    fontSize: '15px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  ✕
                </button>
              </div>
              <div
                style={{
                  fontSize: '10px',
                  color: '#cbd5e1',
                  marginTop: '10px',
                  lineHeight: '1.35'
                }}
              >
                {companyInfo.tagline}
              </div>
            </div>

            {/* Primary Navigation Links */}
            <div
              style={{
                padding: '14px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: '800',
                  color: '#64748b',
                  letterSpacing: '0.8px',
                  padding: '0 8px 4px'
                }}
              >
                NAVIGATION
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('catalog');
                  setMobileMenuOpen(false);
                }}
                style={{
                  textAlign: 'left',
                  padding: '11px 12px',
                  backgroundColor: activeTab === 'catalog' ? '#fef3c7' : 'transparent',
                  border: 'none',
                  borderRadius: '7px',
                  fontWeight: '700',
                  fontSize: '13.5px',
                  color: activeTab === 'catalog' ? '#b45309' : '#0f2942',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>📦 Product Catalog</span>
                <span
                  style={{
                    backgroundColor: '#e2e8f0',
                    color: '#0f2942',
                    borderRadius: '999px',
                    padding: '2px 8px',
                    fontSize: '11px'
                  }}
                >
                  {products.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('inquiry');
                  setMobileMenuOpen(false);
                }}
                style={{
                  textAlign: 'left',
                  padding: '11px 12px',
                  backgroundColor: activeTab === 'inquiry' ? '#fef3c7' : 'transparent',
                  border: 'none',
                  borderRadius: '7px',
                  fontWeight: '700',
                  fontSize: '13.5px',
                  color: activeTab === 'inquiry' ? '#b45309' : '#0f2942',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>✉️ Request Quote / Send Mail</span>
                <span
                  style={{
                    backgroundColor: '#d97706',
                    color: '#ffffff',
                    borderRadius: '999px',
                    padding: '2px 8px',
                    fontSize: '11px'
                  }}
                >
                  {totalInquiryQty}
                </span>
              </button>

              <a
                href={`tel:${companyInfo.phone}`}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  padding: '11px 12px',
                  borderRadius: '7px',
                  fontWeight: '700',
                  fontSize: '13.5px',
                  color: '#0f2942',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>📞 Call Technical Support</span>
              </a>

              {isAdminLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('admin');
                    setMobileMenuOpen(false);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '11px 12px',
                    backgroundColor: activeTab === 'admin' ? '#d1fae5' : 'transparent',
                    border: 'none',
                    borderRadius: '7px',
                    fontWeight: '700',
                    fontSize: '13.5px',
                    color: '#047857',
                    cursor: 'pointer'
                  }}
                >
                  ⚙️ + Owner Upload Panel
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setLoginError('');
                    setShowLoginModal(true);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '11px 12px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '7px',
                    fontWeight: '700',
                    fontSize: '13px',
                    color: '#0f2942',
                    cursor: 'pointer',
                    marginTop: '4px'
                  }}
                >
                  🔐 Admin Login
                </button>
              )}
            </div>

            {/* Categories Inside Drawer for Quick Deep Jump */}
            <div
              style={{
                padding: '14px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: '800',
                  color: '#64748b',
                  letterSpacing: '0.8px',
                  padding: '0 8px 4px'
                }}
              >
                CATEGORIES
              </div>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setActiveTab('catalog');
                    setMobileMenuOpen(false);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor:
                      activeTab === 'catalog' && selectedCategory === cat
                        ? '#0f2942'
                        : 'transparent',
                    color:
                      activeTab === 'catalog' && selectedCategory === cat
                        ? '#ffffff'
                        : '#334155',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  • {cat}
                </button>
              ))}
            </div>

            {/* Contact & Official Details Inside Drawer */}
            <div
              style={{
                padding: '14px 16px',
                backgroundColor: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '12px',
                color: '#334155',
                marginTop: 'auto'
              }}
            >
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: '800',
                  color: '#64748b',
                  letterSpacing: '0.8px'
                }}
              >
                OFFICIAL DETAILS
              </div>
              <a
                href={`tel:${companyInfo.phone}`}
                style={{ color: '#0f2942', textDecoration: 'none', fontWeight: '600' }}
              >
                <i style={{ color: '#16a34a' }} className="fa-brands fa-whatsapp"></i>{' '}
                {companyInfo.phone}
              </a>
              <a
                href={`mailto:${companyInfo.email}`}
                style={{
                  color: '#0f2942',
                  textDecoration: 'none',
                  fontWeight: '600',
                  wordBreak: 'break-all'
                }}
              >
                <i style={{ color: '#d97706' }} className="fa-solid fa-envelope"></i>{' '}
                {companyInfo.email}
              </a>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>
                GST: {companyInfo.gst}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="responsive-container" style={{ paddingTop: '22px', paddingBottom: '48px', flex: 1 }}>
        {/* TAB 1: CUSTOMER PRODUCT CATALOG */}
        {activeTab === 'catalog' && (
          <div>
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

            {/* Products Grid */}
            {filteredProducts.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  padding: '40px',
                  textAlign: 'center',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0'
                }}
              >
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
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const inInquiry = inquiryList.find((i) => i.id === product.id);
                  return (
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
                          onClick={() => setSelectedProductModal(product)}
                          style={{
                            height: '200px',
                            backgroundColor: '#f8fafc',
                            position: 'relative',
                            cursor: 'pointer',
                            overflow: 'hidden'
                          }}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              top: '10px',
                              left: '10px',
                              backgroundColor: 'rgba(15, 41, 66, 0.9)',
                              color: '#ffffff',
                              padding: '4px 10px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: '700'
                            }}
                          >
                            {product.category}
                          </span>
                        </div>

                        <div style={{ padding: '16px' }}>
                          <div
                            style={{
                              fontSize: '12px',
                              color: '#d97706',
                              fontWeight: '800',
                              marginBottom: '4px'
                            }}
                          >
                            {product.brand}
                          </div>
                          <h3
                            onClick={() => setSelectedProductModal(product)}
                            style={{
                              margin: '0 0 8px 0',
                              fontSize: '16px',
                              color: '#0f172a',
                              cursor: 'pointer',
                              lineHeight: '1.35'
                            }}
                          >
                            {product.name}
                          </h3>
                          <div
                            style={{
                              fontSize: '12px',
                              backgroundColor: '#f1f5f9',
                              padding: '6px 10px',
                              borderRadius: '4px',
                              color: '#1e293b',
                              fontWeight: '600',
                              marginBottom: '10px'
                            }}
                          >
                            ⚙️ {product.specs}
                          </div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: '13px',
                              color: '#475569',
                              lineHeight: '1.45'
                            }}
                          >
                            {product.description}
                          </p>
                        </div>
                      </div>

                      <div
                        style={{
                          padding: '12px 16px 16px 16px',
                          display: 'flex',
                          gap: '8px',
                          borderTop: '1px solid #f1f5f9'
                        }}
                      >
                        <button
                          onClick={() => addToInquiry(product)}
                          style={{
                            flex: 1,
                            backgroundColor: inInquiry ? '#059669' : '#d97706',
                            color: '#ffffff',
                            border: 'none',
                            padding: '10px 12px',
                            borderRadius: '5px',
                            fontWeight: '700',
                            fontSize: '13px',
                            cursor: 'pointer'
                          }}
                        >
                          {inInquiry ? `✓ Added (${inInquiry.qty})` : '+ Add to Inquiry'}
                        </button>
                        <button
                          onClick={() => handleDirectSingleEmail(product)}
                          title="Direct Inquiry Mail"
                          style={{
                            backgroundColor: '#0f2942',
                            color: '#ffffff',
                            border: 'none',
                            padding: '10px 12px',
                            borderRadius: '5px',
                            fontWeight: '600',
                            fontSize: '13px',
                            cursor: 'pointer'
                          }}
                        >
                          ✉️ Mail
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CUSTOMER INQUIRY LIST & DIRECT EMAIL */}
        {activeTab === 'inquiry' && (
          <div className="inquiry-layout ye-card-entrance">
            <div
              style={{
                backgroundColor: '#ffffff',
                padding: '24px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1'
              }}
            >
              <h2
                style={{
                  marginTop: 0,
                  borderBottom: '2px solid #d97706',
                  paddingBottom: '10px',
                  color: '#0f2942'
                }}
              >
                Your Inquiry Basket ({inquiryList.length})
              </h2>
              {inquiryList.length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b' }}>
                  <p>No products selected yet.</p>
                  <button
                    onClick={() => setActiveTab('catalog')}
                    style={{
                      backgroundColor: '#d97706',
                      color: '#fff',
                      border: 'none',
                      padding: '10px 18px',
                      borderRadius: '5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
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
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '4px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: '#fff',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                          }}
                        >
                          -
                        </button>
                        <span style={{ fontWeight: '700', minWidth: '20px', textAlign: 'center' }}>
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateInquiryQty(item.id, 1)}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '4px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: '#fff',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instant Email Submission Form */}
            <div
              style={{
                backgroundColor: '#ffffff',
                padding: '24px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1'
              }}
            >
              <h2
                style={{
                  marginTop: 0,
                  borderBottom: '2px solid #0f2942',
                  paddingBottom: '10px',
                  color: '#0f2942'
                }}
              >
                ✉️ Send Inquiry to Yaduvanshi Electronics
              </h2>
              <form
                onSubmit={handleSendInquiryEmail}
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                <input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  value={customerForm.customerName}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, customerName: e.target.value })
                  }
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="text"
                  placeholder="Your Company / Firm Name"
                  value={customerForm.companyName}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, companyName: e.target.value })
                  }
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile / WhatsApp Number *"
                  value={customerForm.customerPhone}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, customerPhone: e.target.value })
                  }
                  style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email Address *"
                  value={customerForm.customerEmail}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, customerEmail: e.target.value })
                  }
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
                  style={{
                    backgroundColor: '#d97706',
                    color: '#ffffff',
                    border: 'none',
                    padding: '13px',
                    borderRadius: '5px',
                    fontWeight: '800',
                    fontSize: '15px',
                    cursor: 'pointer'
                  }}
                >
                  Send Inquiry Mail Now →
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: ADMIN PANEL (Admin.jsx) */}
        {activeTab === 'admin' && isAdminLoggedIn && (
          <Admin
            products={products}
            setProducts={setProducts}
            companyInfo={companyInfo}
            showToast={showToast}
            onBackToCatalog={() => setActiveTab('catalog')}
            onLogout={handleAdminLogout}
          />
        )}
      </main>

      {/* Product Quick View Modal */}
      {selectedProductModal && (
        <div
          onClick={() => setSelectedProductModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 4800
          }}
        >
          <div
            className="ye-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              maxWidth: '550px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
            }}
          >
            <img
              src={selectedProductModal.image}
              alt={selectedProductModal.name}
              style={{ width: '100%', height: '240px', objectFit: 'cover' }}
            />
            <div style={{ padding: '20px' }}>
              <div style={{ color: '#d97706', fontWeight: '800', fontSize: '12px' }}>
                {selectedProductModal.category} | {selectedProductModal.brand}
              </div>
              <h2 style={{ margin: '6px 0 10px 0', fontSize: '20px', color: '#0f2942' }}>
                {selectedProductModal.name}
              </h2>
              <div
                style={{
                  backgroundColor: '#f1f5f9',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '12px'
                }}
              >
                {selectedProductModal.specs}
              </div>
              <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>
                {selectedProductModal.description}
              </p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
                <button
                  onClick={() => {
                    addToInquiry(selectedProductModal);
                    setSelectedProductModal(null);
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: '#d97706',
                    color: '#fff',
                    border: 'none',
                    padding: '11px',
                    borderRadius: '5px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  + Add to Inquiry
                </button>
                <button
                  onClick={() => setSelectedProductModal(null)}
                  style={{
                    backgroundColor: '#e2e8f0',
                    color: '#0f172a',
                    border: 'none',
                    padding: '11px 16px',
                    borderRadius: '5px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLoginModal && (
        <div
          onClick={() => setShowLoginModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.68)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 5000
          }}
        >
          <div
            className="ye-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '390px',
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              borderTop: '4px solid #d97706',
              padding: '20px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.28)'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '14px'
              }}
            >
              <strong style={{ fontSize: '15px', color: '#0f2942' }}>Admin dashboard</strong>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '4px',
                  width: '28px',
                  height: '28px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleAdminAuthSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <input
                type="text"
                required
                placeholder="Admin ID (suraj)"
                value={adminIdInput}
                onChange={(e) => setAdminIdInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '5px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px'
                }}
              />

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Password"
                  autoComplete="new-password"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 40px 10px 12px',
                    borderRadius: '5px',
                    border: '1px solid #05080b',
                    fontSize: '14px'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '16px',
                    padding: '4px 6px',
                    color: '#0f2942',
                    lineHeight: 1
                  }}
                >
                  {showPassword ? (
                    <i className="fa-solid fa-eye"></i>
                  ) : (
                    <i className="fa-solid fa-eye-slash"></i>
                  )}
                </button>
              </div>

              {loginError && (
                <div style={{ color: '#dc2626', fontSize: '12.5px', fontWeight: '700' }}>
                  {loginError}
                </div>
              )}
              <button
                type="submit"
                style={{
                  width: '100%',
                  backgroundColor: '#d97706',
                  color: '#ffffff',
                  border: 'none',
                  padding: '11px',
                  borderRadius: '5px',
                  fontWeight: '800',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Login to admin dashboard
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer
        style={{
          backgroundColor: '#0f2942',
          color: '#e2e8f0',
          padding: '24px 0',
          borderTop: '3px solid #d97706',
          fontSize: '13px'
        }}
      >
        <div
          className="responsive-container"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px'
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <strong className="ye-footer-text" style={{ color: '#ffffff', fontSize: '15px' }}>
              ©️ 2026 All Rights Reserved || YADUVANSHI ELECTRONICS
            </strong>
            <div
              className="ye-footer-sub"
              style={{
                textAlign: 'center',
                color: '#94a3b8',
                fontSize: '13px',
                marginTop: '4px'
              }}
            >
              {companyInfo.tagline}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Homepage;































// import React, { useState, useEffect } from 'react';
// import Admin from './Admin'
// import yelogo from '../assets/logo.jpeg'



// const INITIAL_PRODUCTS = [
//   {
//     id: 1,
//     name: 'Automatic Voltage Regulator (AVR) MX341',
//     category: 'AVR & Controllers',
//     brand: 'Stamford / Cummins',
//     specs: '400 kW to 2,500 kW | Brushless Excitation',
//     image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80',
//     description: 'High-precision automatic voltage regulator for diesel generators, preventing voltage hunting and load swings.'
//   },
//   {
//     id: 2,
//     name: 'Deep Sea AMF Auto Mains Failure Controller',
//     category: 'Control Panels',
//     brand: 'Deep Sea Electronics',
//     specs: 'LCD Display | Auto Start/Stop | Engine Protection',
//     image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=600&q=80',
//     description: 'Complete diesel generator control and protection module with real-time digital monitoring.'
//   },
//   {
//     id: 3,
//     name: 'Industrial Voltage Monitoring & Protection Relay',
//     category: 'Protection Relays',
//     brand: 'Yaduvanshi Electronics',
//     specs: '3-Phase Over/Under Voltage | Phase Sequence Protection',
//     image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
//     description: 'Heavy-duty PCB and relay protection system built for reliable generator control panels.'
//   },
//   {
//     id: 4,
//     name: 'Generator Battery Charger & Control PCB Board',
//     category: 'PCB & Chargers',
//     brand: 'Yaduvanshi Electronics',
//     specs: '12V / 24V DC | Short-Circuit & Overload Protected',
//     image: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=600&q=80',
//     description: 'Advanced technology SMPS battery charger and auxiliary control board for DG sets.'
//   }
// ];

// const Homepage = () => {
//   // Yaduvanshi Electronics Official Details
//   const companyInfo = {
//     name: 'YADUVANSHI',
//     subName: 'ELECTRONICS',
//     tagline: 'COMPLETE SOLUTIONS FOR DIESEL GENERATOR CONTROL SYSTEM',
//     slogan: 'Powering Solutions. Enabling Innovation.',
//     phone: '+91 8298504735',
//     email: 'saurabhyadav1621101@gmail.com',
//     gst: '06ASVPY3647G1ZY',
//     adminPassword: 'admin123' // आप यहाँ अपना पासवर्ड बदल सकते हैं
//   };

//   // States
//   const [products, setProducts] = useState(() => {
//     const saved = localStorage.getItem('ye_catalog_products');
//     return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
//   });
//   const [inquiryList, setInquiryList] = useState([]);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedCategory, setSelectedCategory] = useState('All');
//   const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'inquiry' | 'admin'
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [selectedProductModal, setSelectedProductModal] = useState(null);
//   const [toastMessage, setToastMessage] = useState('');
//   const [showSplash, setShowSplash] = useState(true);

//   useEffect(() => {
//     const timer = setTimeout(() => setShowSplash(false), 2600);
//     return () => clearTimeout(timer);
//   }, []);


//   const [adminMenuOpen, setAdminMenuOpen] = useState(false);
// const [adminRoleInput, setAdminRoleInput] = useState('');
// const [adminIdInput, setAdminIdInput] = useState('');
// const [adminPasswordInput, setAdminPasswordInput] = useState('');
// const [showPassword, setShowPassword] = useState(false);

// // Admin Role + Password चेक करके Admin.jsx पर भेजने का फ़ंक्शन
// const handleAdminAuthSubmit = (e) => {
//   e.preventDefault();

//   const isIdCorrect = adminIdInput.trim().toLowerCase() === 'suraj';
//   const isPassCorrect = adminPasswordInput.trim().length > 0;

//   if (isIdCorrect && isPassCorrect) {
//     setLoginError('');
//     setShowLoginModal(false);
//     setAdminMenuOpen(false);
//     setIsAdminLoggedIn(true);
//     sessionStorage.setItem('ye_admin_auth', 'true');
//     setActiveTab('admin');
//     setAdminIdInput('');
//     setAdminPasswordInput('');
//     setShowPassword(false);
//     showToast('Welcome Suraj! Opening Admin Panel...');
//   } else {
//     setLoginError('Admin ID में "suraj" और कोई भी Password डालें।');
//   }
// };

//   // Admin Auth States
//   const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
//     return sessionStorage.getItem('ye_admin_auth') === 'true';
//   });
//   const [showLoginModal, setShowLoginModal] = useState(false);
//   const [loginInput, setLoginInput] = useState({ email: '', password: '' });
//   const [loginError, setLoginError] = useState('');

//   // Admin Upload Form State
//   const [newProduct, setNewProduct] = useState({
//     name: '',
//     category: 'Control Panels',
//     brand: 'Yaduvanshi Electronics',
//     specs: '',
//     image: '',
//     description: ''
//   });

//   // Customer Inquiry Form State
//   const [customerForm, setCustomerForm] = useState({
//     customerName: '',
//     companyName: '',
//     customerEmail: '',
//     customerPhone: '',
//     notes: ''
//   });

//   useEffect(() => {
//     localStorage.setItem('ye_catalog_products', JSON.stringify(products));
//   }, [products]);

//   const showToast = (msg) => {
//     setToastMessage(msg);
//     setTimeout(() => setToastMessage(''), 3000);
//   };

  

 

//   // Categories & Filtering
//   const categories = ['All', ...new Set(products.map((p) => p.category))];

//   const filteredProducts = products.filter((item) => {
//     const matchesSearch =
//       item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       item.specs.toLowerCase().includes(searchQuery.toLowerCase());
//     const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
//     return matchesSearch && matchesCategory;
//   });

//   // Customer Inquiry Handlers
//   const addToInquiry = (product) => {
//     const exists = inquiryList.find((item) => item.id === product.id);
//     if (exists) {
//       setInquiryList(
//         inquiryList.map((item) =>
//           item.id === product.id ? { ...item, qty: item.qty + 1 } : item
//         )
//       );
//       showToast(`Quantity updated: ${product.name}`);
//     } else {
//       setInquiryList([...inquiryList, { ...product, qty: 1 }]);
//       showToast(`Added to Inquiry: ${product.name}`);
//     }
//   };

//   const updateInquiryQty = (id, delta) => {
//     setInquiryList((prev) =>
//       prev
//         .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
//         .filter((item) => item.qty > 0)
//     );
//   };

//   // Direct Email Trigger (mailto)
//   const handleSendInquiryEmail = (e) => {
//     e.preventDefault();
//     if (inquiryList.length === 0) {
//       showToast('Please add at least one product to your inquiry list!');
//       return;
//     }

//     const itemsText = inquiryList
//       .map(
//         (item, idx) =>
//           `${idx + 1}. ${item.name} (${item.brand}) - Specs: ${item.specs} | Qty: ${item.qty}`
//       )
//       .join('\n');

//     const subject = encodeURIComponent(
//       `Product Inquiry from ${customerForm.customerName || 'Customer'} - Yaduvanshi Electronics`
//     );

//     const body = encodeURIComponent(
//       `Hello Yaduvanshi Electronics Team,\n\n` +
//         `I would like to request quotation and availability for the following products:\n\n` +
//         `${itemsText}\n\n` +
//         `--- Buyer Details ---\n` +
//         `Name: ${customerForm.customerName}\n` +
//         `Company/Firm: ${customerForm.companyName || 'N/A'}\n` +
//         `Phone/WhatsApp: ${customerForm.customerPhone}\n` +
//         `Email: ${customerForm.customerEmail}\n` +
//         `Notes: ${customerForm.notes || 'None'}\n\n` +
//         `Sent via Yaduvanshi Electronics Online Catalog`
//     );

//     window.location.href = `mailto:${companyInfo.email}?subject=${subject}&body=${body}`;
//     showToast('Opening your Email app with complete inquiry list...');
//   };

//   const handleDirectSingleEmail = (product) => {
//     const subject = encodeURIComponent(`Product Inquiry: ${product.name} - Yaduvanshi Electronics`);
//     const body = encodeURIComponent(
//       `Hello Yaduvanshi Electronics,\n\nI am interested in buying:\nProduct: ${product.name}\nBrand: ${product.brand}\nSpecs: ${product.specs}\n\nPlease share best price and delivery details.`
//     );
//     window.location.href = `mailto:${companyInfo.email}?subject=${subject}&body=${body}`;
//   };

//   // Admin Image Upload Handler
//   const handleImageFileUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     const reader = new FileReader();
//     reader.onloadend = () => {
//       setNewProduct({ ...newProduct, image: reader.result });
//     };
//     reader.readAsDataURL(file);
//   };

//   const handleAddProductSubmit = (e) => {
//     e.preventDefault();
//     if (!newProduct.name || !newProduct.specs) {
//       showToast('Please enter Product Name and Specifications');
//       return;
//     }
//     const created = {
//       ...newProduct,
//       id: Date.now(),
//       image:
//         newProduct.image ||
//         'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80'
//     };
//     setProducts([created, ...products]);
//     setNewProduct({
//       name: '',
//       category: 'Control Panels',
//       brand: 'Yaduvanshi Electronics',
//       specs: '',
//       image: '',
//       description: ''
//     });
//     showToast('Product published to catalog successfully!');
//   };

//   const handleDeleteProduct = (id) => {
//     setProducts(products.filter((p) => p.id !== id));
//     showToast('Product deleted from catalog.');
//   };

//   // Custom Peacock Feather + YE + Flute SVG Logo Component
//   const YaduvanshiLogo = () => (
//   <img
//     src={yelogo}
//     alt="Yaduvanshi Electronics Logo"
//     style={{
//       width: '44px',
//       height: '44px',
//       borderRadius: '50%',
//       objectFit: 'cover',
//       flexShrink: 0,
//       border: '2px solid #d97706',
//       backgroundColor: '#ffffff'
//     }}
//   />
// );


//   const handleAdminLogout = () => {
//   sessionStorage.removeItem('ye_admin_auth');
//   setIsAdminLoggedIn(false);
//   setActiveTab('catalog');
//   showToast('Logged out successfully.');
// };

//   return (
    
//     <div
    
//       style={{
//         fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
//         backgroundColor: '#f1f5f9',
//         color: '#0f172a',
//         minHeight: '100vh',
//         display: 'flex',
//         flexDirection: 'column',
//         margin: 0,
//         padding: 0
//       }}
//     >{showSplash && (
//         <div
//           onClick={() => setShowSplash(false)}
//           style={{
//             position: 'fixed',
//             inset: 0,
//             backgroundColor:'#0f2942',
//             backgroundImage: 'radial-gradient(circle at 50% 40%, #1b3f63 0%, #0f2942 70%, #081624 100%)',
//             display: 'flex',
//             flexDirection: 'column',
//             alignItems: 'center',
//             justifyContent: 'center',
//             zIndex: 99999,
//             color: '#ffffff',
//             gap: '14px',
//             padding: '20px'
//           }}
//         >
//           <div className="ye-logo-anim" >
//             <YaduvanshiLogo />
//           </div>
//           <div
//             className="ye-text-left"
//             style={{
//               display: 'flex',
//               alignItems: 'baseline',
//               gap: '8px',
//               flexWrap: 'wrap',
//               justifyContent: 'center'
//             }}
//           >
//             <span style={{ fontSize: '24px', fontWeight: '900', letterSpacing: '1px' }}>
//               YADUVANSHI
//             </span>
//             <span style={{ fontSize: '24px', fontWeight: '800', color: '#fbbf24', letterSpacing: '2px' }}>
//               ELECTRONICS
//             </span>
//           </div>

//           <div className="ye-splash-line" />

        

//           <div className="ye-subline-anim">
//             COMPLETE SOLUTIONS FOR DIESEL GENERATOR CONTROLERS
//           </div>
//       </div>
      
        
//       )}
//       {/* Responsive Media Queries (Mobile 3-dot, Tablet, Desktop, 10x Ultra-Wide) */}
//       <style>{`

     
//       input::-ms-reveal, input::-ms-clear { display: none !important; }
//         input::-webkit-contacts-auto-fill-button, input::-webkit-credentials-auto-fill-button { display: none !important; }
         
//         * { box-sizing: border-box; }
//         body { margin: 0; padding: 0; }

//         @keyframes yeLogoHoverIn {
//   0% { transform: translateY(-24px) scale(0.85); opacity: 0; }
//   100% { transform: translateY(0px) scale(1.4); opacity: 1; }
// }


// @keyframes yeSublineReveal {
//   0% {
//     transform: translateY(12px);
//     opacity: 0.25;
//   }
//   100% {
//     transform: translateY(0px);
//     opacity: 0.92;
//   }
// }

// .ye-subline-anim {
//   font-size: 10px;
//   font-weight: 100;
//   letter-spacing: 0.2px;
//   font-Style: italic;
//   color: #dfe7f0;
//   text-align: center;
//   animation: yeSublineReveal 0.95s ease-out forwards;
// }

// @keyframes yeLineGrow {
//   0% { width: 0px; opacity: 0; }
//   100% { width: 110px; opacity: 0.9; }
// }

// .ye-splash-line {
//   height: 1.5px;
//   background: linear-gradient(90deg, transparent, #f59e0b, transparent);
//   animation: yeLineGrow 0.8s ease-out 0.2s both;
// }

// .ye-subline-anim {
//   font-size: 11.5px;
//   font-weight: 600;
//   letter-spacing: 0.9px;
//   color: #e2e8f0;
//   text-align: center;
//   max-width: 360px;
//   line-height: 1.45;
//   animation: yeSublineReveal 0.9s ease-out 0.3s both;
// }


// @keyframes yeFloatLoop {
//   0%, 100% { transform: translateY(0px) scale(1.8); }
// }
// @keyframes yeSlideLeftCombine {
//   0% { transform: translateX(-140px); opacity: 0; }
//   100% { transform: translateX(0px); opacity: 1; }
// }
// .ye-logo-anim {
//   animation: yeLogoHoverIn 0.9s ease-out forwards;
// }
// .ye-text-left {
//   animation: yeSlideLeftCombine 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
// }
//         .responsive-container {
//           width: 100%;
//           max-width: 1600px;
//           margin: 0 auto;
//           padding: 0 24px;
//         }
//         .desktop-only { display: flex; }
//         .mobile-only { display: none; }
//         .header-main-row {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 16px;
//           padding: 12px 0;
//         }
//         .product-grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
//           gap: 22px;
//         }
//         .inquiry-layout {
//           display: grid;
//           grid-template-columns: 1.4fr 1fr;
//           gap: 24px;
//         }
//         .admin-grid {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 16px;
//         }
//         @media (max-width: 900px) {
//           .desktop-only { display: none !important; }
//           .mobile-only { display: flex !important; }
//           .responsive-container { padding: 0 14px; }
//           .header-main-row { padding: 10px 0; }
//           .inquiry-layout { grid-template-columns: 1fr; }
//           .admin-grid { grid-template-columns: 1fr; }
//         }
//         @media (max-width: 480px) {
//           .product-grid {
//             grid-template-columns: 1fr;
//             gap: 16px;
//           }
//         }
//         @media (min-width: 2200px) {
//           .responsive-container {
//             max-width: 2200px;
//           }
//           body { font-size: 18px; }
//         }
//       `}</style>

//       {/* Toast Notification */}
//       {toastMessage && (
//         <div
//           style={{
//             position: 'fixed',
//             bottom: '20px',
//             right: '20px',
//             backgroundColor: '#0f2942',
//             color: '#ffffff',
//             padding: '12px 20px',
//             borderRadius: '8px',
//             borderLeft: '5px solid #d97706',
//             boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
//             zIndex: 9999,
//             fontSize: '14px',
//             fontWeight: '600'
//           }}
//         >
//           {toastMessage}
//         </div>
//       )}

//       {/* Top Contact & GST Strip (Matches Poster Footer Info) */}
//       <div
//         style={{
//           backgroundColor: '#1a374f',
//           color: '#e2e8f0',
//           fontSize: '12.5px',
//           padding: '7px 0',
//           borderBottom: '0.7px solid #d97706'
//         }}
//       >
//         <div
//           className="responsive-container"
//           style={{
//             display: 'flex',
//             justifyContent: 'space-between',
//             alignItems: 'center',
//             flexWrap: 'wrap',
//             gap: '8px'
//           }}
//         >
//           <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
//             <a
//               href={`tel:+91${companyInfo.phone}`}
//               style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '600' }}
//             >
//             <i  style={{color:'#39be6c'}} class="fa-brands fa-whatsapp"></i> {companyInfo.phone}
//             </a>
//             <a
//               href={`mailto:${companyInfo.email}`}
//               style={{ color: '#fffefd', textDecoration: 'none', fontWeight: '600' }}
//             >
//               <i  style={{color:'#fbbf24'}}  class="fa-solid fa-envelope"></i> {companyInfo.email}
//             </a>
//             <span
//               style={{
//                 backgroundColor: 'rgba(251, 191, 36, 0.14)',
//                 border: '1px solid rgba(251, 191, 36, 0.45)',
//                 color: '#fbbf24',
//                 padding: '2px 8px',
//                 borderRadius: '4px',
//                 fontSize: '11px',
//                 fontWeight: '400'
//               }}
//             >
//               GST: {companyInfo.gst}
//             </span>
            
//           </div>
//           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            
            
//             <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px' }}>
//               <i class="fa-brands fa-twitter"></i>
//             </a>
//             <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '900' }}>
//               <i class="fa-brands fa-square-facebook"></i>
//             </a>
//             <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '300' }}>
//               𝕏
//             </a>
//             <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '900' }}>
//               <i class="fa-brands fa-square-linkedin"></i>
//             </a>
//             <a href="https://ebay.com" target="_blank" rel="noreferrer" aria-label="eBay" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}>
//               ebay
//             </a>
//           </div>
         
//         </div>
//       </div>

//       {/* Main Sticky Header */}
//       <header
//         style={{
//           backgroundColor: '#ffffff',
//           borderBottom: '1px solid #cbd5e1',
//           position: 'sticky',
//           top: 0,
//           zIndex: 1000,
//           boxShadow: '0 2px 10px rgba(38, 81, 111, 0.06)'
//         }}
//       >
//         <div className="responsive-container">
//           <div className="header-main-row">
            
//             {/* Search Box (Desktop Left) */}
            

//             {/* Center Brand Identity with Peacock Feather Logo */}
//             <div
//               onClick={() => setActiveTab('catalog')}
//               style={{
//                 display: 'flex',
//                 alignItems: 'center',
//                 gap: '10px',
//                 cursor: 'pointer'
//               }}
//             >
//               <YaduvanshiLogo />
//               <div>
//                 <div
//                   style={{
//                     fontSize: '24px',
//                     fontWeight: '500',
//                     letterSpacing: '0.6px',
//                     color: '#0f2942',
//                     lineHeight: '1.05'
//                   }}
//                 >
//                   {companyInfo.name}
//                 </div>
//                 <div
//                   style={{
//                     fontSize: '11.5px',
//                     fontWeight: '600',
//                     letterSpacing: '3px',
//                     color: '#d97706',
//                     marginTop: '2px'
//                   }}
//                 >
//                   — {companyInfo.subName} —
//                 </div>
//                 <div
//   style={{
//     fontSize: '9.5px',
//     fontWeight: '700',
//     letterSpacing: '0.5px',
//     color: '#475569',
//     marginTop: '3px',
//     lineHeight: '1.2'
//   }}
// >
//   {companyInfo.tagline}
// </div>

//               </div>
//             </div>

//             <div className="desktop-only" style={{ flex: '1', maxWidth: '420px' }}>
              
//               <input
//                 type="text"
//                 placeholder="🔍︎ Search AVR,Pannel,Relay and more"
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 style={{
//                   width: '100%',
//                   padding: '9px 14px',
//                   borderRadius: '8px',
//                   border: '1px solid #cbd5e1',
//                   backgroundColor: '#f8fafc',
//                   fontSize: '14px',
//                   outline: 'none'
//                 }}
//               />
              
//             </div>

//             {/* Right Action Buttons (Customer Facing + Admin Panel if Logged In) */}
//             <div className="desktop-only" style={{ gap: '10px', alignItems: 'center' }}>
//               {isAdminLoggedIn && (
//                 <button
//                   onClick={() => setActiveTab('admin')}
//                   style={{
//                     backgroundColor: '#059669',
//                     color: '#ffffff',
//                     border: 'none',
//                     padding: '10px 14px',
//                     borderRadius: '5px',
//                     fontWeight: '700',
//                     fontSize: '12px',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   ⚙️ MANAGE PRODUCTS
//                 </button>
//               )}

//               <button
//                 onClick={() => setActiveTab('catalog')}
//                 style={{
//                   backgroundColor: '#d97706',
//                   color: '#ffffff',
//                   border: 'none',
//                   padding: '10px 10px',
//                   borderRadius: '5px',
//                   fontWeight: '700',
//                   fontSize: '9px',
//                   letterSpacing: '0.4px',
//                   cursor: 'pointer'
//                 }}
//               >
//                 ALL PRODUCTS
//               </button>

//               <button
//                 onClick={() => setActiveTab('inquiry')}
//                 style={{
//                   backgroundColor: '#0f2942',
//                   color: '#ffffff',
//                   border: 'none',
//                   padding: '8px 10px',
//                   borderRadius: '5px',
//                   fontWeight: '700',
//                   fontSize: '9px',
//                   letterSpacing: '0.4px',
//                   cursor: 'pointer',
//                   display: 'flex',
//                   alignItems: 'center',
//                   gap: '6px'
//                 }}
//               >
//                 INQUIRY LIST
//                 <span
//                   style={{
//                     backgroundColor: '#d97706',
//                     color: '#fff',
//                     borderRadius: '999px',
//                     padding: '2px 5px',
//                     fontSize: '9px'
//                   }}
//                 >
//                   {inquiryList.reduce((acc, item) => acc + item.qty, 0)}
//                 </span>
//               </button>

//               {/* Inquiry List के साइड में Three Dots (⋮) */}
// <div style={{ position: 'relative' }}>
//   <button
//     type="button"
//     onClick={() => setAdminMenuOpen((prev) => !prev)}
//     aria-label="More options"
//     style={{
//       backgroundColor: '#f1f5f9',
//       color: '#0f2942',
//       border: '1px solid #cbd5e1',
//       width: '28px',
//       height: '30px',
//       borderRadius: '5px',
//       fontSize: '20px',
//       fontWeight: '900',
//       cursor: 'pointer',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       flexShrink: 0
//     }}
//   >
//     ⋮
//   </button>

//   {adminMenuOpen && (
//     <div
//       style={{
//         position: 'absolute',
//         top: '44px',
//         right: 0,
//         minWidth: '175px',
//         backgroundColor: '#ffffff',
//         border: '1px solid #cbd5e1',
//         borderRadius: '6px',
//         boxShadow: '0 10px 25px rgba(15, 41, 66, 0.18)',
//         zIndex: 3000,
//         padding: '6px'
//       }}
//     >
//       <button
//         type="button"
//         onClick={() => {
//           setAdminMenuOpen(false);
//           if (isAdminLoggedIn) {
//             setActiveTab('admin');
//           } else {
//             setLoginError('');
//             setShowLoginModal(true);
//           }
//         }}
//         style={{
//           width: '100%',
//           textAlign: 'left',
//           backgroundColor: 'transparent',
//           border: 'none',
//           padding: '10px 12px',
//           borderRadius: '4px',
//           fontSize: '13.5px',
//           fontWeight: '700',
//           color: '#0f2942',
//           cursor: 'pointer'
//         }}
//       >
//        Admin Login
//       </button>
//     </div>
//   )}
// </div>
//             </div>

//             {/* Mobile Inquiry Button + Three-Dot Menu */}
//             <div className="mobile-only" style={{ gap: '8px', alignItems: 'center' }}>
//               <button
//                 onClick={() => setActiveTab('inquiry')}
//                 style={{
//                   backgroundColor: '#0f2942',
//                   color: '#fff',
//                   border: 'none',
//                   padding: '8px 11px',
//                   borderRadius: '5px',
//                   fontSize: '12px',
//                   fontWeight: '700',
//                   cursor: 'pointer'
//                 }}
//               >
//                 Inquiry ({inquiryList.reduce((acc, item) => acc + item.qty, 0)})
//               </button>
//               <button
//                 onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//                 aria-label="Menu"
//                 style={{
//                   backgroundColor: '#f1f5f9',
//                   border: '1px solid #cbd5e1',
//                   borderRadius: '6px',
//                   width: '28px',
//                   height: '38px',
//                   fontSize: '21px',
//                   fontWeight: 'bold',
//                   cursor: 'pointer',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   color: '#0f2942'
//                 }}
//               >
//                 {mobileMenuOpen ? '✕' : '⋮'}
//               </button>
//             </div>
//           </div>

//           {/* Mobile Search Bar */}
//           <div className="mobile-only" style={{ paddingBottom: '10px' }}>
//             <input
//               type="text"
//               placeholder="Search generator parts, AVR, panels..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               style={{
//                 width: '100%',
//                 padding: '9px 12px',
//                 borderRadius: '5px',
//                 border: '1px solid #cbd5e1',
//                 backgroundColor: '#f8fafc',
//                 fontSize: '14px'
//               }}
//             />
//           </div>

//           {/* Desktop Clean Navigation Bar (Only Customer Links) */}
//           <nav
//             className="desktop-only"
//             style={{
//               borderTop: '1px solid #e2e8f0',
//               padding: '9px 0',
//               gap: '26px',
//               justifyContent: 'center',
//               fontSize: '13.5px',
//               fontWeight: '600'
//             }}
//           >
//             <button
//               onClick={() => setActiveTab('catalog')}
//               style={{
//                 background: 'none',
//                 border: 'none',
//                 color: activeTab === 'catalog' ? '#d97706' : '#0f2942',
//                 fontWeight: '700',
//                 cursor: 'pointer'
//               }}
//             >
//               Product Catalog ({products.length})
//             </button>
//             <button
//               onClick={() => setActiveTab('inquiry')}
//               style={{
//                 background: 'none',
//                 border: 'none',
//                 color: activeTab === 'inquiry' ? '#d97706' : '#0f2942',
//                 fontWeight: '700',
//                 cursor: 'pointer'
//               }}
//             >
//               Request Quote / Send Mail
//             </button>
//             <a
//               href={`tel:+91${companyInfo.phone}`}
//               style={{ color: '#0f2942', textDecoration: 'none' }}
//             >
//               Call Technical Support
//             </a>
//             {isAdminLoggedIn && (
//               <button
//                 onClick={() => setActiveTab('admin')}
//                 style={{
//                   background: 'none',
//                   border: 'none',
//                   color: activeTab === 'admin' ? '#059669' : '#047857',
//                   fontWeight: '700',
//                   cursor: 'pointer'
//                 }}
//               >
//                 + Owner Upload Panel
//               </button>
//             )}
//           </nav>

//           {/* Mobile Three-Dot Dropdown Drawer */}
//           {mobileMenuOpen && (
//             <div
//               style={{
//                 backgroundColor: '#ffffff',
//                 borderTop: '1px solid #e2e8f0',
//                 padding: '12px 0',
//                 display: 'flex',
//                 flexDirection: 'column',
//                 gap: '8px'
//               }}
//             >
//               <button
//                 onClick={() => {
//                   setActiveTab('catalog');
//                   setMobileMenuOpen(false);
//                 }}
//                 style={{
//                   textAlign: 'left',
//                   padding: '10px 12px',
//                   backgroundColor: activeTab === 'catalog' ? '#fef3c7' : 'transparent',
//                   border: 'none',
//                   borderRadius: '5px',
//                   fontWeight: '700',
//                   color: '#0f2942',
//                   cursor: 'pointer'
//                 }}
//               >
//                 📦 View All Products ({products.length})
//               </button>
//               <button
//                 onClick={() => {
//                   setActiveTab('inquiry');
//                   setMobileMenuOpen(false);
//                 }}
//                 style={{
//                   textAlign: 'left',
//                   padding: '10px 12px',
//                   backgroundColor: activeTab === 'inquiry' ? '#fef3c7' : 'transparent',
//                   border: 'none',
//                   borderRadius: '5px',
//                   fontWeight: '700',
//                   color: '#0f2942',
//                   cursor: 'pointer'
//                 }}
//               >
//                 ✉️ Send Inquiry via Email ({inquiryList.length})
//               </button>
              
                
              
//             </div>
//           )}
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="responsive-container" style={{ paddingTop: '22px', paddingBottom: '48px', flex: 1 }}>
//         {/* TAB 1: CUSTOMER PRODUCT CATALOG */}
//         {activeTab === 'catalog' && (
//           <div>
            
//             {/* Category Filter Buttons */}
//             <div
//               style={{
//                 display: 'flex',
//                 gap: '8px',
//                 overflowX: 'auto',
//                 paddingBottom: '14px',
//                 marginBottom: '14px'
//               }}
//             >
//               {categories.map((cat) => (
//                 <button
//                   key={cat}
//                   onClick={() => setSelectedCategory(cat)}
//                   style={{
//                     padding: '8px 16px',
//                     borderRadius: '20px',
//                     border: selectedCategory === cat ? '1px solid #0f2942' : '1px solid #cbd5e1',
//                     backgroundColor: selectedCategory === cat ? '#0f2942' : '#ffffff',
//                     color: selectedCategory === cat ? '#ffffff' : '#334155',
//                     fontWeight: '700',
//                     fontSize: '13px',
//                     whiteSpace: 'nowrap',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   {cat}
//                 </button>
//               ))}
//             </div>

//             {/* Products Grid */}
//             {filteredProducts.length === 0 ? (
//               <div
//                 style={{
//                   backgroundColor: '#ffffff',
//                   padding: '40px',
//                   textAlign: 'center',
//                   borderRadius: '8px',
//                   border: '1px solid #e2e8f0'
//                 }}
//               >
//                 <h3>No products found matching your search.</h3>
//                 <button
//                   onClick={() => {
//                     setSearchQuery('');
//                     setSelectedCategory('All');
//                   }}
//                   style={{
//                     backgroundColor: '#d97706',
//                     color: '#fff',
//                     border: 'none',
//                     padding: '10px 18px',
//                     borderRadius: '4px',
//                     cursor: 'pointer',
//                     fontWeight: '700'
//                   }}
//                 >
//                   Show All Products
//                 </button>
//               </div>
//             ) : (
//               <div className="product-grid">
//                 {filteredProducts.map((product) => {
//                   const inInquiry = inquiryList.find((i) => i.id === product.id);
//                   return (
//                     <div
//                       key={product.id}
//                       style={{
//                         backgroundColor: '#ffffff',
//                         borderRadius: '7px',
//                         border: '1px solid #e2e8f0',
//                         overflow: 'hidden',
//                         display: 'flex',
//                         flexDirection: 'column',
//                         justifyContent: 'space-between',
//                         boxShadow: '0 2px 8px rgba(15,41,66,0.04)'
//                       }}
//                     >
//                       <div>
//                         <div
//                           onClick={() => setSelectedProductModal(product)}
//                           style={{
//                             height: '200px',
//                             backgroundColor: '#f8fafc',
//                             position: 'relative',
//                             cursor: 'pointer',
//                             overflow: 'hidden'
//                           }}
//                         >
//                           <img
//                             src={product.image}
//                             alt={product.name}
//                             style={{ width: '100%', height: '100%', objectFit: 'cover' }}
//                           />
//                           <span
//                             style={{
//                               position: 'absolute',
//                               top: '10px',
//                               left: '10px',
//                               backgroundColor: 'rgba(15, 41, 66, 0.9)',
//                               color: '#ffffff',
//                               padding: '4px 10px',
//                               borderRadius: '4px',
//                               fontSize: '11px',
//                               fontWeight: '700'
//                             }}
//                           >
//                             {product.category}
//                           </span>
//                         </div>

//                         <div style={{ padding: '16px' }}>
//                           <div
//                             style={{
//                               fontSize: '12px',
//                               color: '#d97706',
//                               fontWeight: '800',
//                               marginBottom: '4px'
//                             }}
//                           >
//                             {product.brand}
//                           </div>
//                           <h3
//                             onClick={() => setSelectedProductModal(product)}
//                             style={{
//                               margin: '0 0 8px 0',
//                               fontSize: '16px',
//                               color: '#0f172a',
//                               cursor: 'pointer',
//                               lineHeight: '1.35'
//                             }}
//                           >
//                             {product.name}
//                           </h3>
//                           <div
//                             style={{
//                               fontSize: '12px',
//                               backgroundColor: '#f1f5f9',
//                               padding: '6px 10px',
//                               borderRadius: '4px',
//                               color: '#1e293b',
//                               fontWeight: '600',
//                               marginBottom: '10px'
//                             }}
//                           >
//                             ⚙️ {product.specs}
//                           </div>
//                           <p
//                             style={{
//                               margin: 0,
//                               fontSize: '13px',
//                               color: '#475569',
//                               lineHeight: '1.45'
//                             }}
//                           >
//                             {product.description}
//                           </p>
//                         </div>
//                       </div>

//                       <div
//                         style={{
//                           padding: '12px 16px 16px 16px',
//                           display: 'flex',
//                           gap: '8px',
//                           borderTop: '1px solid #f1f5f9'
//                         }}
//                       >
//                         <button
//                           onClick={() => addToInquiry(product)}
//                           style={{
//                             flex: 1,
//                             backgroundColor: inInquiry ? '#059669' : '#d97706',
//                             color: '#ffffff',
//                             border: 'none',
//                             padding: '10px 12px',
//                             borderRadius: '5px',
//                             fontWeight: '700',
//                             fontSize: '13px',
//                             cursor: 'pointer'
//                           }}
//                         >
//                           {inInquiry ? `✓ Added (${inInquiry.qty})` : '+ Add to Inquiry'}
//                         </button>
//                         <button
//                           onClick={() => handleDirectSingleEmail(product)}
//                           title="Direct Inquiry Mail"
//                           style={{
//                             backgroundColor: '#0f2942',
//                             color: '#ffffff',
//                             border: 'none',
//                             padding: '10px 12px',
//                             borderRadius: '5px',
//                             fontWeight: '600',
//                             fontSize: '13px',
//                             cursor: 'pointer'
//                           }}
//                         >
//                           ✉️ Mail
//                         </button>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </div>
//         )}

        

//         {/* TAB 3: CUSTOMER INQUIRY LIST & DIRECT EMAIL */}
//         {activeTab === 'inquiry' && (
//           <div className="inquiry-layout">
//             <div
//               style={{
//                 backgroundColor: '#ffffff',
//                 padding: '24px',
//                 borderRadius: '8px',
//                 border: '1px solid #cbd5e1'
//               }}
//             >
//               <h2 style={{ marginTop: 0, borderBottom: '2px solid #d97706', paddingBottom: '10px', color: '#0f2942' }}>
//                 Your Inquiry Basket ({inquiryList.length})
//               </h2>
//               {inquiryList.length === 0 ? (
//                 <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b' }}>
//                   <p>No products selected yet.</p>
//                   <button
//                     onClick={() => setActiveTab('catalog')}
//                     style={{
//                       backgroundColor: '#d97706',
//                       color: '#fff',
//                       border: 'none',
//                       padding: '10px 18px',
//                       borderRadius: '5px',
//                       fontWeight: '700',
//                       cursor: 'pointer'
//                     }}
//                   >
//                     Browse Products
//                   </button>
//                 </div>
//               ) : (
//                 <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
//                   {inquiryList.map((item) => (
//                     <div
//                       key={item.id}
//                       style={{
//                         display: 'flex',
//                         justifyContent: 'space-between',
//                         alignItems: 'center',
//                         padding: '12px',
//                         backgroundColor: '#f8fafc',
//                         borderRadius: '6px',
//                         border: '1px solid #e2e8f0',
//                         flexWrap: 'wrap',
//                         gap: '10px'
//                       }}
//                     >
//                       <div>
//                         <div style={{ fontWeight: '700', fontSize: '15px' }}>{item.name}</div>
//                         <div style={{ fontSize: '12px', color: '#64748b' }}>{item.specs}</div>
//                       </div>
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//                         <button
//                           onClick={() => updateInquiryQty(item.id, -1)}
//                           style={{
//                             width: '28px',
//                             height: '28px',
//                             borderRadius: '4px',
//                             border: '1px solid #cbd5e1',
//                             backgroundColor: '#fff',
//                             cursor: 'pointer',
//                             fontWeight: 'bold'
//                           }}
//                         >
//                           -
//                         </button>
//                         <span style={{ fontWeight: '700', minWidth: '20px', textAlign: 'center' }}>
//                           {item.qty}
//                         </span>
//                         <button
//                           onClick={() => updateInquiryQty(item.id, 1)}
//                           style={{
//                             width: '28px',
//                             height: '28px',
//                             borderRadius: '4px',
//                             border: '1px solid #cbd5e1',
//                             backgroundColor: '#fff',
//                             cursor: 'pointer',
//                             fontWeight: 'bold'
//                           }}
//                         >
//                           +
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* Instant Email Submission Form */}
//             <div
//               style={{
//                 backgroundColor: '#ffffff',
//                 padding: '24px',
//                 borderRadius: '8px',
//                 border: '1px solid #cbd5e1'
//               }}
//             >
//               <h2 style={{ marginTop: 0, borderBottom: '2px solid #0f2942', paddingBottom: '10px', color: '#0f2942' }}>
//                 ✉️ Send Inquiry to Yaduvanshi Electronics
//               </h2>
//               <form onSubmit={handleSendInquiryEmail} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
//                 <input
//                   type="text"
//                   required
//                   placeholder="Your Full Name *"
//                   value={customerForm.customerName}
//                   onChange={(e) => setCustomerForm({ ...customerForm, customerName: e.target.value })}
//                   style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
//                 />
//                 <input
//                   type="text"
//                   placeholder="Your Company / Firm Name"
//                   value={customerForm.companyName}
//                   onChange={(e) => setCustomerForm({ ...customerForm, companyName: e.target.value })}
//                   style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
//                 />
//                 <input
//                   type="tel"
//                   required
//                   placeholder="Mobile / WhatsApp Number *"
//                   value={customerForm.customerPhone}
//                   onChange={(e) => setCustomerForm({ ...customerForm, customerPhone: e.target.value })}
//                   style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
//                 />
//                 <input
//                   type="email"
//                   required
//                   placeholder="Your Email Address *"
//                   value={customerForm.customerEmail}
//                   onChange={(e) => setCustomerForm({ ...customerForm, customerEmail: e.target.value })}
//                   style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
//                 />
//                 <textarea
//                   rows="3"
//                   placeholder="Required quantity or delivery address notes..."
//                   value={customerForm.notes}
//                   onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })}
//                   style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
//                 />
//                 <button
//                   type="submit"
//                   style={{
//                     backgroundColor: '#d97706',
//                     color: '#ffffff',
//                     border: 'none',
//                     padding: '13px',
//                     borderRadius: '5px',
//                     fontWeight: '800',
//                     fontSize: '15px',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   Send Inquiry Mail Now →
//                 </button>
//               </form>
//             </div>
//           </div>
//         )}

//         {/* TAB: ADMIN PANEL (Admin.jsx) */}
// {activeTab === 'admin' && isAdminLoggedIn && (
//   <Admin
//     products={products}
//     setProducts={setProducts}
//     companyInfo={companyInfo}
//     showToast={showToast}
//     onBackToCatalog={() => setActiveTab('catalog')}
// onLogout={handleAdminLogout}
// />
  
// )}
//       </main>

      
//       {/* Product Quick View Modal */}
//       {selectedProductModal && (
//         <div
//           onClick={() => setSelectedProductModal(null)}
//           style={{
//             position: 'fixed',
//             inset: 0,
//             backgroundColor: 'rgba(15, 23, 42, 0.65)',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             padding: '16px',
//             zIndex: 2000
//           }}
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             style={{
//               backgroundColor: '#ffffff',
//               borderRadius: '8px',
//               maxWidth: '550px',
//               width: '100%',
//               overflow: 'hidden',
//               boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
//             }}
//           >
//             <img
//               src={selectedProductModal.image}
//               alt={selectedProductModal.name}
//               style={{ width: '100%', height: '240px', objectFit: 'cover' }}
//             />
//             <div style={{ padding: '20px' }}>
//               <div style={{ color: '#d97706', fontWeight: '800', fontSize: '12px' }}>
//                 {selectedProductModal.category} | {selectedProductModal.brand}
//               </div>
//               <h2 style={{ margin: '6px 0 10px 0', fontSize: '20px', color: '#0f2942' }}>
//                 {selectedProductModal.name}
//               </h2>
//               <div
//                 style={{
//                   backgroundColor: '#f1f5f9',
//                   padding: '8px 12px',
//                   borderRadius: '4px',
//                   fontSize: '13px',
//                   fontWeight: '600',
//                   marginBottom: '12px'
//                 }}
//               >
//                 {selectedProductModal.specs}
//               </div>
//               <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.5' }}>
//                 {selectedProductModal.description}
//               </p>
//               <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
//                 <button
//                   onClick={() => {
//                     addToInquiry(selectedProductModal);
//                     setSelectedProductModal(null);
//                   }}
//                   style={{
//                     flex: 1,
//                     backgroundColor: '#d97706',
//                     color: '#fff',
//                     border: 'none',
//                     padding: '11px',
//                     borderRadius: '5px',
//                     fontWeight: '700',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   + Add to Inquiry
//                 </button>
//                 <button
//                   onClick={() => setSelectedProductModal(null)}
//                   style={{
//                     backgroundColor: '#e2e8f0',
//                     color: '#0f172a',
//                     border: 'none',
//                     padding: '11px 16px',
//                     borderRadius: '5px',
//                     fontWeight: '600',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {showLoginModal && (
//   <div
//     onClick={() => setShowLoginModal(false)}
//     style={{
//       position: 'fixed',
//       inset: 0,
//       backgroundColor: 'rgba(15, 23, 42, 0.68)',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       padding: '16px',
//       zIndex: 4000
//     }}
//   >
//     <div
//       onClick={(e) => e.stopPropagation()}
//       style={{
//         width: '100%',
//         maxWidth: '390px',
//         backgroundColor: '#ffffff',
//         borderRadius: '8px',
//         borderTop: '4px solid #d97706',
//         padding: '20px',
//         boxShadow: '0 20px 40px rgba(0, 0, 0, 0.28)'
//       }}
//     >
//       <div
//         style={{
//           display: 'flex',
//           justifyContent: 'space-between',
//           alignItems: 'center',
//           marginBottom: '14px'
//         }}
//       >
//         <strong style={{ fontSize: '15px', color: '#0f2942' }}>
//            Admin dashboard
//         </strong>
//         <button
//           type="button"
//           onClick={() => setShowLoginModal(false)}
//           style={{
//             background: '#f1f5f9',
//             border: 'none',
//             borderRadius: '4px',
//             width: '28px',
//             height: '28px',
//             fontWeight: '700',
//             cursor: 'pointer'
//           }}
//         >
//           ✕
//         </button>
//       </div>

//       <form
//         onSubmit={handleAdminAuthSubmit}
//         style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
//       >
//         <input
//           type="text"
//           required
//           placeholder="Admin ID (suraj)"
//           value={adminIdInput}
//           onChange={(e) => setAdminIdInput(e.target.value)}
//           style={{
//             width: '100%',
//             padding: '10px 12px',
//             borderRadius: '5px',
//             border: '1px solid #cbd5e1',
//             fontSize: '14px'
//           }}
//         />

        

//         <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
//           <input
//             type={showPassword ? 'text' : 'password'}
//             required
//             placeholder="Password"
//             autoComplete="new-password"
//             value={adminPasswordInput}
//             onChange={(e) => setAdminPasswordInput(e.target.value)}
//             style={{
//               width: '100%',
//               padding: '10px 40px 10px 12px',
//               borderRadius: '5px',
//               border: '1px solid #05080b',
//               fontSize: '14px'
//             }}
//           />
//           <button
//             type="button"
//             onClick={() => setShowPassword((prev) => !prev)}
//             aria-label={showPassword ? 'Hide password' : 'Show password'}
//             style={{
//               position: 'absolute',
//               right: '8px',
//               background: 'transparent',
//               border: 'none',
//               cursor: 'pointer',
//               fontSize: '16px',
//               padding: '4px 6px',
//               color: '#0f2942',
//               lineHeight: 1
//             }}
//           >
//             {showPassword ? <i class="fa-solid fa-eye"></i> : <i class="fa-solid fa-eye-slash"></i>}
//           </button>
//         </div>

//         {/* यहाँ तुम्हारा पहले से बना {loginError && ...} और Submit <button> रहेगा */}
//         {loginError && (
//           <div style={{ color: '#dc2626', fontSize: '12.5px', fontWeight: '700' }}>
//             {loginError}
//           </div>
//         )}
//         <button
//           type="submit"
//           style={{
//             width: '100%',
//             backgroundColor: '#d97706',
//             color: '#ffffff',
//             border: 'none',
//             padding: '11px',
//             borderRadius: '5px',
//             fontWeight: '800',
//             fontSize: '14px',
//             cursor: 'pointer'
//           }}
//         >
//           Login to admin dashboard
//         </button>
//       </form>
//     </div>
//   </div>
// )}

//       {/* Footer */}
//       <footer
//         style={{
//           backgroundColor: '#0f2942',
//           color: '#e2e8f0',
//           padding: '24px 0',
//           borderTop: '3px solid #d97706',
//           fontSize: '13px'
//         }}
//       >
//         <div
//           className="responsive-container"
//           style={{
//             display: 'flex',
//             justifyContent: 'center',
//             alignItems: 'center',
//             flexWrap: 'wrap',
//             gap: '14px'
//           }}
//         >
//           <div>
//             <strong style={{ color: '#ffffff', fontSize: '15px' }}>
//               © 2026 All Rights Reserved || YADUVANSHI ELECTRONICS
//             </strong>
//             <div style={{  textAlign:'center', color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
//               {companyInfo.tagline}
//             </div>
//           </div>
          
//         </div>
//       </footer>


//     </div>
   
//   );
// };

// export default Homepage;