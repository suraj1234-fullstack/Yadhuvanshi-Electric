import React, { useState } from 'react';

const Admin = ({
  apiBaseUrl = 'https://yaduvanshi-elec-api.onrender.com',
  products = [],
  onRefreshProducts,
  onDeleteProduct,
  companyInfo,
  showToast,
  onBackToCatalog,
  onLogout
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Control Panels');
  const [brand, setBrand] = useState(companyInfo?.name ? `${companyInfo.name} ${companyInfo.subName}` : 'Yaduvanshi Electronics');
  const [price, setPrice] = useState('');

  
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [specsList, setSpecsList] = useState([{ label: 'Voltage', value: '' }]);
  const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);

  const startEdit = (p) => {
    setEditingId(p.id);
    setName(p.name || '');
    setCategory(p.category || 'Control Panels');
    setBrand(p.brand || 'Yaduvanshi Electronics');
    setPrice(p.price || '');
    setDescription(p.description || '');
    setImageFile(null);
    setSpecsList(
      Array.isArray(p.rawSpecs) && p.rawSpecs.length > 0
        ? p.rawSpecs
        : [{ label: 'Voltage', value: '' }]
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setDescription('');
    setImageFile(null);
    setSpecsList([{ label: 'Voltage', value: '' }]);
  };


  const addSpecRow = () => setSpecsList((prev) => [...prev, { label: '', value: '' }]);

  const updateSpecRow = (idx, field, val) => {
    setSpecsList((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const removeSpecRow = (idx) => {
    setSpecsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast?.('Product name zaroori hai.');
      return;
    }

    const cleanedSpecs = specsList.filter((s) => s.label.trim() && s.value.trim());
    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('category', category.trim());
    formData.append('brand', brand.trim());
    formData.append('description', description.trim());
        formData.append('price', price.trim());

    formData.append('specs', JSON.stringify(cleanedSpecs));
    if (imageFile) {
      formData.append('image', imageFile); // server.js: upload.single('image')
    }

    setSubmitting(true);
    try {
      
            const url = editingId ? `${apiBaseUrl}/api/products/${editingId}` : `${apiBaseUrl}/api/products`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, { method, body: formData });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      setName('');
      setDescription('');
      setImageFile(null);
                  setPrice('');
      setEditingId(null);


      setSpecsList([{ label: 'Voltage', value: '' }]);
      showToast?.('Product API mein save ho gaya!');
      await onRefreshProducts?.();
    } catch (err) {
      showToast?.(err.message || 'Product add nahi ho paya.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ye-admin-root" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <style>{`
        .ye-admin-root,
        .ye-admin-root * {
          box-sizing: border-box;
          min-width: 0;
        }

                .ye-admin-root input,
        .ye-admin-root textarea,
        .ye-admin-root select {
          font-size: 16px;
        }

        .ye-admin-header {
          background: #0f2942;
          color: #fff;
          padding: 16px 20px;
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }
        .ye-admin-header-meta {
          font-size: 12px;
          color: #cbd5e1;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .ye-admin-actions {
          display: flex;
          gap: 8px;
        }
        .ye-admin-card {
          background: #fff;
          padding: 20px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
        }
        .ye-admin-form {
          display: grid;
          gap: 12px;
        }
        .ye-admin-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .ye-admin-spec-row {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
          align-items: center;
        }
        .ye-admin-spec-input {
          flex: 1;
          padding: 8px;
          border-radius: 5px;
          border: 1px solid #cbd5e1;
          width: 100%;
        }
        .ye-admin-file {
          width: 100%;
          max-width: 100%;
          padding: 8px;
          border-radius: 5px;
          border: 1px dashed #cbd5e1;
          background: #f8fafc;
          font-size: 13px;
        }
        .ye-admin-prod-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 10px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
        }
        .ye-admin-prod-info {
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        @media (max-width: 640px) {
          .ye-admin-root {
            padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px));
            gap: 14px;
          }
          .ye-admin-header {
            padding: 14px 16px;
          }
          .ye-admin-actions {
            width: 100%;
          }
          .ye-admin-actions button {
            flex: 1;
            padding: 10px 12px !important;
          }
          .ye-admin-card {
            padding: 14px;
          }
          .ye-admin-two-col {
            grid-template-columns: 1fr;
          }
          .ye-admin-spec-row {
            flex-wrap: wrap;
          }
          .ye-admin-spec-input {
            flex: 1 1 140px;
          }
          .ye-admin-spec-remove {
            padding: 8px 12px !important;
          }
          .ye-admin-prod-row {
            flex-direction: column;
            align-items: stretch;
          }
          .ye-admin-delete-btn {
            width: 100%;
            padding: 9px 12px !important;
            font-weight: 700;
          }
        }
      `}</style>

      <div className="ye-admin-header">
        <div className="ye-admin-prod-info">
          <h2 style={{ margin: 0, fontSize: '18px' }}>Owner Admin Panel</h2>

          
          <div className="ye-admin-header-meta">Connected: {apiBaseUrl}</div>
        </div>
        <div className="ye-admin-actions">
          <button type="button" onClick={onBackToCatalog} style={{ padding: '8px 12px', borderRadius: '5px', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
            ← Catalog
          </button>
          <button type="button" onClick={onLogout} style={{ padding: '8px 12px', borderRadius: '5px', border: 'none', background: '#dc2626', color: '#fff', cursor: 'pointer', fontWeight: 700 }}>
            Logout
          </button>
        </div>
      </div>

      {/* <form onSubmit={handleSubmit} className="ye-admin-card ye-admin-form">
        <h3 style={{ margin: 0, color: '#0f2942' }}>Add New Product (MongoDB + WebP)</h3>
        <input required placeholder="Product Name *" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} /> */}
              <form onSubmit={handleSubmit} className="ye-admin-card ye-admin-form">
        <h3 style={{ margin: 0, color: '#0f2942' }}>
          {editingId ? 'Edit Product (MongoDB + WebP)' : 'Add New Product (MongoDB + WebP)'}
        </h3>
        <input required placeholder="Product Name *" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />

        <div className="ye-admin-two-col">
          <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
          <input placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
        </div>

        {/* <div>
          <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>Dynamic Specs</div>
          {specsList.map((row, idx) => (
            <div key={idx} className="ye-admin-spec-row">
              <input placeholder="Label (e.g. Voltage)" value={row.label} onChange={(e) => updateSpecRow(idx, 'label', e.target.value)} className="ye-admin-spec-input" />
              <input placeholder="Value (e.g. 415V)" value={row.value} onChange={(e) => updateSpecRow(idx, 'value', e.target.value)} className="ye-admin-spec-input" />
              {specsList.length > 1 && (
                <button type="button" onClick={() => removeSpecRow(idx)} className="ye-admin-spec-remove" style={{ padding: '0 10px', borderRadius: '5px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addSpecRow} style={{ padding: '6px 12px', borderRadius: '5px', border: '1px solid #0f2942', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}>
            + Add Spec Row
          </button>
        </div> */}
                <input placeholder="Price (e.g. ₹8,500 / Unit)" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', fontWeight: 700 }} />

        <div>
          <div style={{ fontWeight: 400, fontSize: '13px', marginBottom: '6px' }}>Dynamic Specs</div>
          {specsList.map((row, idx) => (
            <div key={idx} className="ye-admin-spec-row">
              <input placeholder="Label (e.g. Voltage)" value={row.label} onChange={(e) => updateSpecRow(idx, 'label', e.target.value)} className="ye-admin-spec-input" style={{ fontWeight: 400 }} />
              <input placeholder="Value (e.g. 415V)" value={row.value} onChange={(e) => updateSpecRow(idx, 'value', e.target.value)} className="ye-admin-spec-input" style={{ fontWeight: 700 }} />
              {specsList.length > 1 && (
                <button type="button" onClick={() => removeSpecRow(idx)} className="ye-admin-spec-remove" style={{ padding: '0 10px', borderRadius: '5px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addSpecRow} style={{ padding: '6px 12px', borderRadius: '5px', border: '1px solid #0f2942', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}>
            + Add Spec Row
          </button>
        </div>


        <input className="ye-admin-file" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
        <textarea rows="3" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
        {/* <button type="submit" disabled={submitting} style={{ background: '#d97706', color: '#fff', border: 'none', padding: '12px', borderRadius: '5px', fontWeight: 800, cursor: 'pointer' }}> */}


                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              flex: 1,
              minWidth: '180px',
              background: editingId ? '#0f2942' : '#d97706',
              color: '#fff',
              border: 'none',
              padding: '12px',
              borderRadius: '6px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Publish Product'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              style={{
                background: '#e2e8f0',
                color: '#0f172a',
                border: 'none',
                padding: '12px 16px',
                borderRadius: '6px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          )}
        </div>


      </form>

      <div className="ye-admin-card">
        <h3 style={{ marginTop: 0 }}>Live Products ({products.length})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {products.map((p) => (
            <div key={p.id} className="ye-admin-prod-row">
              <div className="ye-admin-prod-info">
                <strong>{p.name}</strong>
                                {p.price && (
                  <div style={{ fontSize: '12.5px', color: '#059669', fontWeight: 700 }}>
                    {String(p.price).includes('₹') || String(p.price).toLowerCase().includes('rs') ? p.price : `₹${p.price}`}
                  </div>
                )}
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  <span style={{ fontWeight: 400 }}>{p.category}</span> • <strong style={{ fontWeight: 700 }}>{p.specs}</strong>
                </div>

              </div>
              
                            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button type="button" onClick={() => startEdit(p)} style={{ background: '#0f2942', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer', fontWeight: 700 }}>
                  Edit
                </button>
                <button type="button" onClick={() => onDeleteProduct?.(p.id)} className="ye-admin-delete-btn" style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer' }}>
                  Delete
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Admin;