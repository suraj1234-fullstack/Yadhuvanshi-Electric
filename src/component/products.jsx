import React, { useState, useMemo, useEffect, useRef } from 'react';

const STATUS_META = {
  in_stock: { label: 'In Stock', bg: '#dbeafe', color: '#1d4ed8', border: '#bfdbfe' },
  made_to_order: { label: 'Made to Order', bg: '#fef3c7', color: '#b45309', border: '#fde68a' },
  draft: { label: 'Draft', bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
  out_of_stock: { label: 'Out of Stock', bg: '#fee2e2', color: '#b91c1c', border: '#fecaca' }
};

const formatIndianPhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  const without91 = digits.startsWith('91') && digits.length > 10 ? digits.slice(2) : digits.slice(-10);
  return without91 ? `+91 ${without91}` : '';
};

const Product = React.memo(({
  product,
  products = [],
  companyInfo,
  darkMode = false,
  onBack,
  onSelectProduct,
  onDirectEmail,
  onGetBestPrice,
  onTrackClick,
  onViewAll,
  onSearchProducts
}) => {
  const [showMore, setShowMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [showPhoneToggle, setShowPhoneToggle] = useState(false);
  const [visitorPhone, setVisitorPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const touchStartXRef = useRef(null);
  const thumbStripRef = useRef(null);

  const productId = product?.id || product?._id || '';

  useEffect(() => {
    setShowMore(false);
    setActiveImgIdx(0);
    setShowPhoneToggle(false);
    setVisitorPhone('');
    setPhoneError('');
  }, [productId]);

  if (!product) return null;

  const statusMeta = product.status && product.status !== 'live' ? STATUS_META[product.status] : null;

  const galleryImages = useMemo(() => {
    const raw = [];
    if (Array.isArray(product.images)) raw.push(...product.images);
    if (Array.isArray(product.imageUrls)) raw.push(...product.imageUrls);
    if (product.imageUrl) raw.unshift(product.imageUrl);
    if (product.image) raw.unshift(product.image);

    const cleaned = raw
      .map((item) => (typeof item === 'string' ? item : item?.url || item?.imageUrl || ''))
      .map((u) => String(u || '').trim())
      .filter(Boolean);

    return Array.from(new Set(cleaned));
  }, [product]);

  const activeImageSrc = galleryImages[activeImgIdx] || galleryImages[0] || '';

  const specs = useMemo(() => {
    if (Array.isArray(product.rawSpecs) && product.rawSpecs.length > 0) return product.rawSpecs;
    if (Array.isArray(product.specs) && product.specs.length > 0) return product.specs;
    return [];
  }, [product]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return products.filter((p) => {
      const specText = Array.isArray(p.rawSpecs)
        ? p.rawSpecs.map((s) => `${s.label || ''} ${s.value || ''}`).join(' ')
        : Array.isArray(p.specs)
          ? p.specs.map((s) => `${s.label || ''} ${s.value || ''}`).join(' ')
          : String(p.specs || '');

      return [p.name, p.category, p.brand, p.price, p.description, specText]
        .some((v) => String(v || '').toLowerCase().includes(trimmedQuery));
    });
  }, [products, trimmedQuery]);

  const relatedProducts = useMemo(() => {
    const others = products.filter((p) => (p.id || p._id) !== productId);
    const sameCat = others.filter((p) => p.category && p.category === product.category);
    const rest = others.filter((p) => !p.category || p.category !== product.category);
    return [...sameCat, ...rest].slice(0, 8);
  }, [products, productId, product.category]);

  const listToRender = trimmedQuery ? searchResults : relatedProducts;
  const phone = companyInfo?.phone || '';
  const apiBaseUrl = companyInfo?.apiBaseUrl || 'https://yaduvanshi-elec-api.onrender.com';

  const sendRemoteInquiry = async (type, phoneValue = '') => {
    const clickedAt = new Date().toISOString();
    const payload = {
      name: 'Website Visitor',
      company: '',
      phone: phoneValue,
      email: '',
      productId,
      productName: product.name || 'Product Inquiry',
      type,
      clickedAt,
      status: 'new',
      message:
        type === 'quote'
          ? `Clicked Get Best Price (${phoneValue || 'No phone'})`
          : 'Clicked Call'
    };

    try {
      const cached = JSON.parse(localStorage.getItem('ye_inquiries_cache') || '[]');
      const nextCache = [
        { ...payload, id: `local-${Date.now()}`, createdAt: clickedAt },
        ...(Array.isArray(cached) ? cached : [])
      ];
      localStorage.setItem('ye_inquiries_cache', JSON.stringify(nextCache));
    } catch {}

    try {
      await fetch(`${apiBaseUrl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      await fetch(`${apiBaseUrl}/api/products/${productId}/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: type === 'quote' ? 'email' : type })
      });
    } catch {}
  };

  const handleCallClick = () => {
    onTrackClick?.(product, 'call');
    sendRemoteInquiry('call', '');
  };

  const handleBestPriceClick = () => {
    setPhoneError('');
    setShowPhoneToggle((prev) => !prev);
  };

  const handleConfirmPhone = async (e) => {
    e.preventDefault();
    const formatted = formatIndianPhone(visitorPhone);
    const digitsOnly = formatted.replace(/\D/g, '');
    if (digitsOnly.length < 12) {
      setPhoneError('कृपया 10 अंकों का सही फ़ोन नंबर डालें।');
      return;
    }

    setSavingPhone(true);
    try {
      onTrackClick?.(product, 'quote');
      await sendRemoteInquiry('quote', formatted);
      setShowPhoneToggle(false);
      setVisitorPhone('');
      onGetBestPrice?.(product, formatted);
    } finally {
      setSavingPhone(false);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    onSearchProducts?.(val);
  };

  const handleRelatedClick = (item) => {
    setSearchQuery('');
    onSelectProduct?.(item);
  };

  const scrollThumbTo = (idx) => {
    const el = thumbStripRef.current;
    if (!el) return;
    const child = el.children?.[idx];
    if (child) child.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  const prevImage = () => {
    if (galleryImages.length <= 1) return;
    const nextIdx = (activeImgIdx - 1 + galleryImages.length) % galleryImages.length;
    setActiveImgIdx(nextIdx);
    scrollThumbTo(nextIdx);
  };

  const nextImage = () => {
    if (galleryImages.length <= 1) return;
    const nextIdx = (activeImgIdx + 1) % galleryImages.length;
    setActiveImgIdx(nextIdx);
    scrollThumbTo(nextIdx);
  };

  const onTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const onTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const diff = touchStartXRef.current - endX;
    if (Math.abs(diff) > 36) {
      if (diff > 0) nextImage();
      else prevImage();
    }
    touchStartXRef.current = null;
  };

  return (
    <div className={`ye-pdp-root ${darkMode ? 'ye-pdp-dark' : ''}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .ye-pdp-root, .ye-pdp-root * { box-sizing: border-box; min-width: 0; font-family: 'Plus Jakarta Sans', 'DM Sans', system-ui, sans-serif; }
        .ye-pdp-root { width: 100%; display: flex; flex-direction: column; gap: 14px; color: #0f172a; padding-top: 10px; }
        .ye-pdp-top-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        .ye-back-arrow-btn { display: inline-flex; align-items: center; gap: 7px; background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; padding: 7px 13px; border-radius: 999px; font-size: 12.5px; font-weight: 700; cursor: pointer; transition: background 0.18s ease, transform 0.15s ease; }
        .ye-back-arrow-btn:hover { background: #f1f5f9; transform: translateX(-2px); }

        .ye-pdp-search-wrap { position: relative; flex: 1 1 240px; max-width: 380px; display: flex; align-items: center; }
        .ye-pdp-search-input { width: 100%; padding: 8px 32px 8px 13px; border-radius: 999px; border: 1px solid #cbd5e1; background: #ffffff; font-size: 16px; color: #0f172a; outline: none; }
        .ye-pdp-search-input:focus { border-color: #2563eb; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.14); }
        .ye-search-clear { position: absolute; right: 9px; background: transparent; border: none; color: #64748b; font-size: 13px; font-weight: 700; cursor: pointer; padding: 2px 5px; }

        .ye-phone-toggle-card { background: #ffffff; border: 1px solid #99f6e4; border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 6px 18px rgba(15, 118, 110, 0.08); }
        .ye-phone-toggle-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .ye-phone-prefix { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 9px 11px; font-size: 14px; font-weight: 800; color: #0f172a; }
        .ye-phone-input { flex: 1 1 180px; padding: 9px 12px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 16px; color: #0f172a; outline: none; }
        .ye-phone-ok-btn { background: #0f766e; color: #ffffff; border: none; padding: 9px 16px; border-radius: 8px; font-size: 13px; font-weight: 800; cursor: pointer; }
        .ye-phone-cancel-btn { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 9px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 700; cursor: pointer; }

        .ye-pdp-card { width: 100%; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; display: grid; grid-template-columns: minmax(300px, 1.05fr) minmax(300px, 1.15fr); box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05); }
        .ye-pdp-gallery { padding: 14px; background: #f8fafc; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 10px; }
        .ye-pdp-stage { position: relative; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; height: 280px; display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden; }
        .ye-pdp-stage img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block; transition: opacity 0.2s ease, transform 0.25s ease; }
        .ye-swipe-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 32px; height: 32px; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(15, 23, 42, 0.58); color: #ffffff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; z-index: 2; backdrop-filter: blur(4px); }
        .ye-swipe-arrow:hover { background: rgba(15, 23, 42, 0.85); }
        .ye-swipe-arrow.prev { left: 10px; }
        .ye-swipe-arrow.next { right: 10px; }

        .ye-thumb-bar { display: flex; align-items: center; gap: 6px; width: 100%; }
        .ye-thumb-scroll-btn { width: 28px; height: 52px; border-radius: 7px; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; font-size: 16px; font-weight: 800; cursor: pointer; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; }
        .ye-thumb-strip { flex: 1; display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: thin; }
        .ye-thumb-btn { width: 54px; height: 52px; padding: 4px; border-radius: 7px; border: 1.5px solid #cbd5e1; background: #ffffff; cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; opacity: 0.75; }
        .ye-thumb-btn.active { border-color: #0f2942; opacity: 1; box-shadow: 0 0 0 2px rgba(15, 41, 66, 0.12); }
        .ye-thumb-btn img { width: 100%; height: 100%; object-fit: contain; border-radius: 4px; }

        .ye-pdp-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 12px; }
        .ye-pdp-meta-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
        .ye-pdp-status { font-size: 11.5px; font-weight: 700; padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
        .ye-know-more-link { background: transparent; color: #2563eb; border: none; padding: 2px 4px; font-size: 12.5px; font-weight: 700; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; margin-left: auto; }
        .ye-know-more-link:hover { color: #1d4ed8; }

        .ye-pdp-actions { display: flex; gap: 10px; flex-wrap: nowrap; width: 100%; }
        .ye-btn-call { flex: 1 1 0; text-align: center; text-decoration: none; background: #0f2942; color: #ffffff; padding: 11px 12px; border-radius: 9px; font-size: 13.5px; font-weight: 700; white-space: nowrap; }
        .ye-btn-quote { flex: 1 1 0; background: #0f766e; color: #ffffff; border: none; padding: 11px 12px; border-radius: 9px; font-size: 13.5px; font-weight: 800; cursor: pointer; white-space: nowrap; }

        .ye-pdp-details { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; display: grid; gap: 8px; }
        .ye-specs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 6px 10px; font-size: 12.5px; }

        .ye-related-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; padding: 0 2px; }
        .ye-view-all-btn { color: #2563eb; border: 1px solid #bfdbfe; background: #eff6ff; padding: 6px 13px; border-radius: 999px; font-size: 12.5px; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .ye-related-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
        .ye-related-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .ye-related-card:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08); }
        .ye-related-thumb { width: 100%; height: 165px; object-fit: contain; padding: 10px; display: block; background: #f8fafc; }

        /* Dark Mode */
        .ye-pdp-dark { color: #f8fafc; }
        .ye-pdp-dark .ye-back-arrow-btn,
        .ye-pdp-dark .ye-pdp-search-input,
        .ye-pdp-dark .ye-phone-input,
        .ye-pdp-dark .ye-thumb-scroll-btn { background: #1e293b; color: #f8fafc; border-color: #334155; }
        .ye-pdp-dark .ye-pdp-card,
        .ye-pdp-dark .ye-related-card,
        .ye-pdp-dark .ye-phone-toggle-card { background: #111827; border-color: #1f2937; color: #f8fafc; }
        .ye-pdp-dark .ye-phone-prefix { background: #0f172a; color: #f8fafc; border-color: #334155; }
        .ye-pdp-dark .ye-pdp-gallery { background: #0f172a; border-right-color: #1f2937; }
        .ye-pdp-dark .ye-pdp-stage,
        .ye-pdp-dark .ye-thumb-btn,
        .ye-pdp-dark .ye-related-thumb { background: #1e293b; border-color: #334155; }
        .ye-pdp-dark .ye-pdp-details { background: #1e293b; border-color: #334155; }
        .ye-pdp-dark .ye-know-more-link,
        .ye-pdp-dark .ye-view-all-btn { color: #60a5fa; background: rgba(37, 99, 235, 0.14); border-color: rgba(96, 165, 250, 0.35); }
        .ye-pdp-dark .ye-know-more-link { background: transparent; border: none; }

        @media (max-width: 900px) { .ye-related-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @media (max-width: 768px) {
          .ye-pdp-card { grid-template-columns: 1fr; }
          .ye-pdp-gallery { border-right: none; border-bottom: 1px solid #e2e8f0; }
        }
        @media (max-width: 640px) {
          .ye-pdp-root { width: 100%; gap: 10px; padding: 8px 0 calc(86px + env(safe-area-inset-bottom, 0px)); }
          .ye-pdp-gallery { padding: 10px; }
          .ye-pdp-stage { height: 215px; padding: 10px; }
          .ye-pdp-body { padding: 14px 12px; }
          .ye-related-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
          .ye-related-thumb { height: 135px; }
        }
      `}</style>

      {/* Own Product Header Search + Back Arrow */}
      <div className="ye-pdp-top-bar">
        <button
          type="button"
          onClick={onBack}
          className="ye-back-arrow-btn"
          aria-label="Back to homepage catalog"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          <span>Back</span>
        </button>

        <div className="ye-pdp-search-wrap">
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search products in catalog..."
            className="ye-pdp-search-input"
            aria-label="Search products in product page"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSearchProducts?.('');
              }}
              className="ye-search-clear"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Top Phone Number Toggle on Get Best Price */}
      {showPhoneToggle && (
        <form onSubmit={handleConfirmPhone} className="ye-phone-toggle-card">
          <div style={{ fontSize: 12.5, fontWeight: 800 }}>
            Enter your phone number for Best Price
          </div>
          <div className="ye-phone-toggle-row">
            <span className="ye-phone-prefix">+91</span>
            <input
              type="tel"
              inputMode="numeric"
              value={visitorPhone}
              onChange={(e) => {
                setVisitorPhone(e.target.value);
                if (phoneError) setPhoneError('');
              }}
              placeholder="9876543210"
              className="ye-phone-input"
              autoFocus
            />
            <button type="submit" disabled={savingPhone} className="ye-phone-ok-btn">
              {savingPhone ? 'Saving...' : 'OK'}
            </button>
            <button type="button" onClick={() => setShowPhoneToggle(false)} className="ye-phone-cancel-btn">
              Cancel
            </button>
          </div>
          {phoneError && (
            <div style={{ fontSize: 11.5, color: '#dc2626', fontWeight: 700 }}>{phoneError}</div>
          )}
        </form>
      )}

      {/* Main Product Card */}
      <div className="ye-pdp-card">
        <div className="ye-pdp-gallery">
          <div
            className="ye-pdp-stage"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {galleryImages.length > 1 && (
              <>
                <button type="button" onClick={prevImage} className="ye-swipe-arrow prev" aria-label="Previous image">
                  ‹
                </button>
                <button type="button" onClick={nextImage} className="ye-swipe-arrow next" aria-label="Next image">
                  ›
                </button>
              </>
            )}
            {activeImageSrc && <img src={activeImageSrc} alt={`${product.name} ${activeImgIdx + 1}`} />}
          </div>

          {galleryImages.length > 1 && (
            <div className="ye-thumb-bar">
              <button type="button" onClick={prevImage} className="ye-thumb-scroll-btn" aria-label="Scroll thumbnails left">
                ‹
              </button>
              <div ref={thumbStripRef} className="ye-thumb-strip" role="tablist" aria-label="Product images">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`ye-thumb-btn ${idx === activeImgIdx ? 'active' : ''}`}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} />
                  </button>
                ))}
              </div>
              <button type="button" onClick={nextImage} className="ye-thumb-scroll-btn" aria-label="Scroll thumbnails right">
                ›
              </button>
            </div>
          )}
        </div>

        <div className="ye-pdp-body">
          <div className="ye-pdp-meta-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: darkMode ? '#94a3b8' : '#64748b', fontWeight: 600 }}>
                {product.brand || companyInfo?.name || 'Yaduvanshi Electronics'} • {product.category || 'Control Panels'}
              </span>
              {statusMeta && (
                <span
                  className="ye-pdp-status"
                  style={{
                    background: statusMeta.bg,
                    color: statusMeta.color,
                    border: `1px solid ${statusMeta.border}`
                  }}
                >
                  {statusMeta.label}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="ye-know-more-link"
            >
              {showMore ? 'Hide details ▴' : 'Know more ▾'}
            </button>
          </div>

          <h1 style={{ margin: 0, fontSize: '21px', fontWeight: 800, lineHeight: 1.25 }}>
            {product.name}
          </h1>

          {product.price && (
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#0f766e' }}>
              {String(product.price).includes('₹') ? product.price : `₹${product.price}`}
            </div>
          )}

          {showMore && (
            <div className="ye-pdp-details">
              <div style={{ fontSize: '13.5px', lineHeight: 1.55 }}>
                {product.description || 'Industrial-grade specification available on request.'}
              </div>
              {specs.length > 0 && (
                <div className="ye-specs-grid">
                  {specs.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: darkMode ? '#111827' : '#ffffff',
                        padding: '6px 9px',
                        borderRadius: 7,
                        border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`
                      }}
                    >
                      <span style={{ color: '#64748b' }}>{s.label}: </span>
                      <strong>{s.value}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="ye-pdp-actions">
            <a href={`tel:${phone}`} onClick={handleCallClick} className="ye-btn-call">
              📞 Call
            </a>
            <button type="button" onClick={handleBestPriceClick} className="ye-btn-quote">
              Get Best Price
            </button>
          </div>
        </div>
      </div>

      {/* Rendered Products / Related Section */}
      <div className="ye-related-head">
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>
          {trimmedQuery ? `Search Results (${listToRender.length})` : 'More Products'}
        </h3>

        <button
          type="button"
          onClick={() => (onViewAll ? onViewAll(product.category) : onBack?.())}
          className="ye-view-all-btn"
        >
          View All →
        </button>
      </div>

      {listToRender.length > 0 ? (
        <div className="ye-related-grid">
          {listToRender.map((item) => {
            const itemId = item.id || item._id;
            const itemImg =
              item.imageUrl ||
              item.image ||
              (Array.isArray(item.images) ? item.images[0] : '') ||
              '';
            return (
              <div
                key={itemId}
                onClick={() => handleRelatedClick(item)}
                className="ye-related-card"
              >
                <img src={itemImg} alt={item.name} className="ye-related-thumb" />
                <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                    {item.category || item.brand || 'Electricals'}
                  </div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '13.5px',
                      lineHeight: 1.3,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {item.name}
                  </div>
                  {item.price && (
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f766e', marginTop: 2 }}>
                      {String(item.price).includes('₹') ? item.price : `₹${item.price}`}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            border: '1px dashed #cbd5e1',
            borderRadius: 12,
            padding: 20,
            textAlign: 'center',
            color: '#64748b',
            fontSize: 13.5
          }}
        >
          &ldquo;{searchQuery.trim()}&rdquo; के लिए कोई प्रोडक्ट नहीं मिला।
        </div>
      )}
    </div>
  );
});

export default Product;