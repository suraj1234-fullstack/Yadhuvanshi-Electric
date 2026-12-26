import React, { useState } from 'react';

const Product = ({
  product,
  products = [],
  companyInfo,
  onBack,
  onSelectProduct,
  onDirectEmail,
  onGetBestPrice
}) => {
  const [showMore, setShowMore] = useState(false);

  if (!product) return null;

  const relatedProducts = products.filter((p) => p.id !== product.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <button
        type="button"
        onClick={onBack}
        style={{
          alignSelf: 'flex-start',
          background: '#0f2942',
          color: '#fff',
          border: 'none',
          padding: '8px 14px',
          borderRadius: '6px',
          fontWeight: 700,
          cursor: 'pointer'
        }}
      >
        ← Back to Catalog
      </button>

      <div
        style={{
          background: '#fff',
          border: '1px solid #cbd5e1',
          borderRadius: '10px',
          padding: '16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '18px'
        }}
      >
        <img
          src={product.image}
          alt={product.name}
          style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', borderRadius: '8px' }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '12px', color: '#64748b' }}>
            {product.brand} • {product.category}
          </div>
          <h1 style={{ margin: 0, fontSize: '22px', color: '#0f2942' }}>{product.name}</h1>

                    {product.price && (
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f766e' }}>
              {product.price}
            </div>
          )}


          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a
              href={`tel:${companyInfo?.phone || ''}`}
              style={{
                flex: 1,
                minWidth: '130px',
                textAlign: 'center',
                background: '#0f2942',
                color: '#fff',
                textDecoration: 'none',
                padding: '11px',
                borderRadius: '6px',
                fontWeight: 700
              }}
            >
              📞 Call
            </a>
            <button
              type="button"
              onClick={() => onDirectEmail?.(product)}
              style={{
                flex: 1,
                minWidth: '130px',
                background: '#d97706',
                color: '#fff',
                border: 'none',
                padding: '11px',
                borderRadius: '6px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              ✉️ Send Mail
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMore((prev) => !prev)}
            style={{
              background: '#f8fafc',
              color: '#0f2942',
              border: '1px solid #0f2942',
              padding: '10px',
              borderRadius: '6px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {showMore ? 'Hide Details ▲' : 'Know more ▼'}
          </button>

          {showMore && (
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', display: 'grid', gap: '8px' }}>
              <div style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.55 }}>
                {product.description || 'No extra description added.'}
              </div>
              {Array.isArray(product.rawSpecs) && product.rawSpecs.length > 0 && (
                <div style={{ display: 'grid', gap: '4px', fontSize: '13px' }}>
                  {product.rawSpecs.map((s, idx) => (
                    <div key={idx}>
                      <span style={{ fontWeight: 400, color: '#475569' }}>{s.label}: </span>
                      <strong style={{ fontWeight: 700, color: '#0f172a' }}>{s.value}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onGetBestPrice?.(product)}
            style={{
              background: '#0f766e',
              color: '#fff',
              border: 'none',
              padding: '11px',
              borderRadius: '6px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            Get Best Price
          </button>
        </div>
      </div>

      <h3 style={{ margin: '6px 0 0', color: '#0f2942' }}>More Products</h3>
      <div className="product-grid">
        {relatedProducts.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectProduct?.(item)}
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '7px',
              overflow: 'hidden',
              cursor: 'pointer'
            }}
          >
            <img src={item.image} alt={item.name} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
            <div style={{ padding: '10px' }}>
              <div style={{ fontSize: '11px', color: '#64748b' }}>{item.brand}</div>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#0f172a', margin: '3px 0' }}>{item.name}</div>


                            {item.price && (
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f766e' }}>{item.price}</div>
              )}

            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Product;
