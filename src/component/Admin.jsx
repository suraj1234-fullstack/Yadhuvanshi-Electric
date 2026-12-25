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
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [specsList, setSpecsList] = useState([{ label: 'Voltage', value: '' }]);
  const [submitting, setSubmitting] = useState(false);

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
    formData.append('specs', JSON.stringify(cleanedSpecs));
    if (imageFile) {
      formData.append('image', imageFile); // server.js: upload.single('image')
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/products`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      setName('');
      setDescription('');
      setImageFile(null);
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          background: '#0f2942',
          color: '#fff',
          padding: '16px 20px',
          borderRadius: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '18px' }}>Owner Admin Panel</h2>
          <div style={{ fontSize: '12px', color: '#cbd5e1' }}>Connected: {apiBaseUrl}</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={onBackToCatalog} style={{ padding: '8px 12px', borderRadius: '5px', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
            ← Catalog
          </button>
          <button type="button" onClick={onLogout} style={{ padding: '8px 12px', borderRadius: '5px', border: 'none', background: '#dc2626', color: '#fff', cursor: 'pointer', fontWeight: 700 }}>
            Logout
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ background: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #cbd5e1', display: 'grid', gap: '12px' }}
      >
        <h3 style={{ margin: 0, color: '#0f2942' }}>Add New Product (MongoDB + WebP)</h3>
        <input required placeholder="Product Name *" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
          <input placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
        </div>

        <div>
          <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>Dynamic Specs</div>
          {specsList.map((row, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input placeholder="Label (e.g. Voltage)" value={row.label} onChange={(e) => updateSpecRow(idx, 'label', e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
              <input placeholder="Value (e.g. 415V)" value={row.value} onChange={(e) => updateSpecRow(idx, 'value', e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
              {specsList.length > 1 && (
                <button type="button" onClick={() => removeSpecRow(idx)} style={{ padding: '0 10px', cursor: 'pointer' }}>✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addSpecRow} style={{ padding: '6px 12px', borderRadius: '5px', border: '1px solid #0f2942', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}>
            + Add Spec Row
          </button>
        </div>

        <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
        <textarea rows="3" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
        <button type="submit" disabled={submitting} style={{ background: '#d97706', color: '#fff', border: 'none', padding: '12px', borderRadius: '5px', fontWeight: 800, cursor: 'pointer' }}>
          {submitting ? 'Uploading...' : 'Publish Product'}
        </button>
      </form>

      <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
        <h3 style={{ marginTop: 0 }}>Live Products ({products.length})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {products.map((p) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
              <div>
                <strong>{p.name}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{p.category} • {p.specs}</div>
              </div>
              <button type="button" onClick={() => onDeleteProduct?.(p.id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer' }}>
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Admin;