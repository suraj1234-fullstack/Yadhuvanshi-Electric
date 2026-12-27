import React, { useState, useMemo, useEffect } from 'react';

const STATUS_META = {
  live: { label: 'Live', bg: '#dcfce7', color: '#15803d', border: '#bbf7d0' },
  in_stock: { label: 'In Stock', bg: '#dbeafe', color: '#1d4ed8', border: '#bfdbfe' },
  made_to_order: { label: 'Made to Order', bg: '#fef3c7', color: '#b45309', border: '#fde68a' },
  draft: { label: 'Draft', bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
  out_of_stock: { label: 'Out of Stock', bg: '#fee2e2', color: '#b91c1c', border: '#fecaca' }
};

const Product = React.memo(({
  product,
  products = [],
  companyInfo,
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

  const productId = product?.id || product?._id || '';

  useEffect(() => {
    setShowMore(false);
  }, [productId]);

  if (!product) return null;

  const statusMeta = STATUS_META[product.status] || STATUS_META.live;
  const imageSrc = product.imageUrl || product.image || '';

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

  const sendRemoteInquiry = async (type) => {
    const payload = {
      name: 'Website Visitor',
      company: '',
      phone: '',
      email: companyInfo?.email || '',
      productId,
      productName: product.name || 'Product Inquiry',
      type,
      status: 'new',
      message: type === 'quote' ? 'Requested Best Price via Product page' : 'Clicked Send Mail via Product page'
    };

    try {
      const cached = JSON.parse(localStorage.getItem('ye_inquiries_cache') || '[]');
      const nextCache = [{ ...payload, id: `local-${Date.now()}`, createdAt: new Date().toISOString() }, ...(Array.isArray(cached) ? cached : [])];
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
    sendRemoteInquiry('call');
  };

  const handleMailClick = () => {
    onTrackClick?.(product, 'email');
    sendRemoteInquiry('email');
    onDirectEmail?.(product);
  };

  const handleBestPriceClick = () => {
    onTrackClick?.(product, 'quote');
    sendRemoteInquiry('quote');
    onGetBestPrice?.(product);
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

  return (
    <div className="ye-pdp-root">
      <style>{`
        .ye-pdp-root, .ye-pdp-root * { box-sizing: border-box; min-width: 0; }
        .ye-pdp-root {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 14px;
          font-family: system-ui, -apple-system, sans-serif;
          color: #0f172a;
        }
        .ye-pdp-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: hidden;
          display: grid;
          grid-template-columns: minmax(280px, 1.05fr) minmax(300px, 1.15fr);
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
        }
        .ye-pdp-media {
          position: relative;
          background: #f8fafc;
          min-height: 310px;
          max-height: 440px;
          width: 100%;
          overflow: hidden;
        }
        .ye-pdp-media img {
          width: 100%;
          height: 100%;
          min-height: 310px;
          max-height: 440px;
          object-fit: cover;
          display: block;
        }
        .ye-close-catalog-btn {
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: rgba(15, 23, 42, 0.72);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.25);
          backdrop-filter: blur(6px);
          padding: 5px 11px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }
        .ye-close-catalog-btn:hover {
          background: rgba(15, 23, 42, 0.9);
        }
        .ye-pdp-body {
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 11px;
        }
        .ye-pdp-meta-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .ye-pdp-status {
          font-size: 11.5px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 999px;
          white-space: nowrap;
        }
        .ye-know-more-link {
          background: #eff6ff;
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        .ye-know-more-link:hover {
          background: #dbeafe;
        }
        .ye-pdp-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .ye-btn-call {
          flex: 1 1 130px;
          text-align: center;
          text-decoration: none;
          background: #0f2942;
          color: #ffffff;
          padding: 11px 14px;
          border-radius: 9px;
          font-size: 13.5px;
          font-weight: 700;
        }
        .ye-btn-mail {
          flex: 1 1 130px;
          background: #d97706;
          color: #ffffff;
          border: none;
          padding: 11px 14px;
          border-radius: 9px;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .ye-btn-quote {
          width: 100%;
          background: #0f766e;
          color: #ffffff;
          border: none;
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
        }
        .ye-pdp-details {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 12px 14px;
          display: grid;
          gap: 8px;
        }
        .ye-specs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
          gap: 6px 10px;
          font-size: 12.5px;
        }
        .ye-related-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          padding: 0 2px;
        }
        .ye-search-wrap {
          position: relative;
          flex: 1 1 210px;
          display: flex;
          align-items: center;
        }
        .ye-search-input {
          width: 100%;
          padding: 7px 32px 7px 12px;
          border-radius: 999px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          font-size: 13px;
          color: #0f172a;
          outline: none;
        }
        .ye-search-input:focus {
          border-color: #1d4ed8;
          box-shadow: 0 0 0 2px rgba(29, 78, 216, 0.12);
        }
        .ye-search-clear {
          position: absolute;
          right: 8px;
          background: transparent;
          border: none;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          padding: 2px 5px;
        }
        .ye-view-all-btn {
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          background: #eff6ff;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        .ye-related-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }
        .ye-related-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          display: flex;
          flex-direction: column;
        }
        .ye-related-thumb {
          width: 100%;
          height: 170px;
          object-fit: cover;
          display: block;
          background: #f8fafc;
        }
        @media (max-width: 900px) {
          .ye-related-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (max-width: 768px) {
          .ye-pdp-card {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .ye-pdp-root {
            width: 100vw;
            margin-left: calc(50% - 50vw);
            gap: 10px;
            padding-bottom: calc(84px + env(safe-area-inset-bottom, 0px));
          }
          .ye-pdp-card {
            border-radius: 0;
            border-left: none;
            border-right: none;
          }
          .ye-pdp-media,
          .ye-pdp-media img {
            min-height: 270px;
            max-height: 360px;
          }
          .ye-pdp-body {
            padding: 14px 12px;
          }
          .ye-related-head {
            padding: 0 10px;
          }
          .ye-related-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
            padding: 0 8px;
          }
          .ye-related-thumb {
            height: 145px;
          }
        }
      `}</style>

      <div className="ye-pdp-card">
        <div className="ye-pdp-media">
          <button
            type="button"
            onClick={onBack}
            className="ye-close-catalog-btn"
            aria-label="Back to catalog"
          >
            ✕ Catalog
          </button>
          <img src={imageSrc} alt={product.name} />
        </div>

        <div className="ye-pdp-body">
          <div className="ye-pdp-meta-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                {product.brand || companyInfo?.name || 'Yaduvanshi Electronics'} • {product.category || 'Control Panels'}
              </span>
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
            </div>

            {!showMore && (
              <button
                type="button"
                onClick={() => setShowMore(true)}
                className="ye-know-more-link"
              >
                Know more ▾
              </button>
            )}
          </div>

          <h1 style={{ margin: 0, fontSize: '21px', fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>
            {product.name}
          </h1>

          {product.price && (
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#0f766e' }}>
              {String(product.price).includes('₹') ? product.price : `₹${product.price}`}
            </div>
          )}

          {showMore && (
            <div className="ye-pdp-details">
              <div style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.55 }}>
                {product.description || 'Industrial-grade specification available on request.'}
              </div>
              {specs.length > 0 && (
                <div className="ye-specs-grid">
                  {specs.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: '#ffffff',
                        padding: '6px 9px',
                        borderRadius: 7,
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      <span style={{ color: '#64748b' }}>{s.label}: </span>
                      <strong style={{ color: '#0f172a' }}>{s.value}</strong>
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
            <button type="button" onClick={handleMailClick} className="ye-btn-mail">
              ✉️ Send Mail
            </button>
          </div>

          <button type="button" onClick={handleBestPriceClick} className="ye-btn-quote">
            Get Best Price
          </button>
        </div>
      </div>

      <div className="ye-related-head">
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
          {trimmedQuery ? `Search Results (${listToRender.length})` : 'More Products'}
        </h3>

        <div className="ye-search-wrap">
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search products, specs..."
            className="ye-search-input"
            aria-label="Search products"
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
            const itemImg = item.imageUrl || item.image || '';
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
                      color: '#0f172a',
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
            background: '#ffffff',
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