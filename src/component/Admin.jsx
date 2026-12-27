import React, { useState, useEffect, useMemo } from 'react';

const STATUS_META = {
  live: { label: 'Live', bg: '#dcfce7', color: '#15803d', border: '#bbf7d0' },
  in_stock: { label: 'In Stock', bg: '#dbeafe', color: '#1d4ed8', border: '#bfdbfe' },
  made_to_order: { label: 'Made to Order', bg: '#fef3c7', color: '#b45309', border: '#fde68a' },
  draft: { label: 'Draft / Pending', bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
  out_of_stock: { label: 'Out of Stock', bg: '#fee2e2', color: '#b91c1c', border: '#fecaca' }
};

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
  const [activeTab, setActiveTab] = useState('products');

  // Product Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Control Panels');
  const [brand, setBrand] = useState(
    companyInfo?.name ? `${companyInfo.name} ${companyInfo.subName || ''}`.trim() : 'Yaduvanshi Electronics'
  );
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState('live');
  const [featured, setFeatured] = useState(false);
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [specsList, setSpecsList] = useState([{ label: 'Voltage', value: '' }]);

  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  // Product Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  // Inquiries State (API fallback -> localStorage)
  const [inquiries, setInquiries] = useState([]);
  const [inquiryFilter, setInquiryFilter] = useState('All');
  const [inquirySearch, setInquirySearch] = useState('');
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  // Settings State
  const [settingsForm, setSettingsForm] = useState({
    phone: companyInfo?.phone || '+91 98765 43210',
    whatsapp: companyInfo?.whatsapp || '+91 98765 43210',
    email: companyInfo?.email || 'support@yaduvanshielectronics.com',
    address: companyInfo?.address || 'Industrial Area, Faridabad, Haryana',
    disclaimer:
      'Prices shown are indicative ex-factory rates. Final quotation depends on volume, specs, and GST. Valid for 30 days.',
    trackCalls: true,
    trackEmails: true
  });
  const [adminUser, setAdminUser] = useState(() => localStorage.getItem('ye_admin_user') || 'admin');
  const [adminPass, setAdminPass] = useState(() => localStorage.getItem('ye_admin_pass') || '');
  const [showPass, setShowPass] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState('');

  // Fetch inquiries safely (graceful fallback if backend route isn't deployed yet)
  const loadInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/inquiries`);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.inquiries || [];
        setInquiries(list);
        localStorage.setItem('ye_inquiries_cache', JSON.stringify(list));
        return;
      }
      throw new Error('No API');
    } catch {
      try {
        const cached = JSON.parse(localStorage.getItem('ye_inquiries_cache') || '[]');
        setInquiries(Array.isArray(cached) ? cached : []);
      } catch {
        setInquiries([]);
      }
    } finally {
      setLoadingInquiries(false);
    }
  };

  useEffect(() => {
    loadInquiries();
    try {
      const savedSettings = JSON.parse(localStorage.getItem('ye_admin_settings') || 'null');
      if (savedSettings) {
        setSettingsForm((prev) => ({ ...prev, ...savedSettings }));
      }
    } catch {
      // ignore storage errors
    }
  }, [apiBaseUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
  };

  const startEdit = (p) => {
    setEditingId(p.id || p._id);
    setName(p.name || '');
    setCategory(p.category || 'Control Panels');
    setBrand(p.brand || 'Yaduvanshi Electronics');
    setPrice(p.price || '');
    setStatus(p.status || 'live');
    setFeatured(Boolean(p.featured));
    setDescription(p.description || '');
    setImageFile(null);
    setSpecsList(
      Array.isArray(p.rawSpecs) && p.rawSpecs.length > 0
        ? p.rawSpecs
        : Array.isArray(p.specs) && p.specs.length > 0
          ? p.specs
          : [{ label: 'Voltage', value: '' }]
    );
    setCurrentImageUrl(p.imageUrl || p.image || '');
    setPreviewUrl('');
    setShowAddForm(true);
    setActiveTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setShowAddForm(false);
    setName('');
    setPrice('');
    setStatus('live');
    setFeatured(false);
    setDescription('');
    setImageFile(null);
    setCurrentImageUrl('');
    setPreviewUrl('');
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
    formData.append('status', status);
    formData.append('featured', String(featured));
    formData.append('specs', JSON.stringify(cleanedSpecs));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    setSubmitting(true);
    try {
      const url = editingId ? `${apiBaseUrl}/api/products/${editingId}` : `${apiBaseUrl}/api/products`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, { method, body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      cancelEdit();
      showToast?.(editingId ? 'Product update ho gaya!' : 'Product API mein save ho gaya!');
      await onRefreshProducts?.();
    } catch (err) {
      showToast?.(err.message || 'Product save nahi ho paya.');
    } finally {
      setSubmitting(false);
    }
  };

  const updateInquiryStatus = async (inqId, nextStatus) => {
    setInquiries((prev) => {
      const updated = prev.map((item) =>
        (item.id || item._id) === inqId ? { ...item, status: nextStatus } : item
      );
      localStorage.setItem('ye_inquiries_cache', JSON.stringify(updated));
      return updated;
    });
    try {
      await fetch(`${apiBaseUrl}/api/inquiries/${inqId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
    } catch {
      // keep local cache update
    }
    showToast?.(`Inquiry status: ${nextStatus}`);
  };

  const exportInquiriesCSV = () => {
    const headers = ['Name', 'Company', 'Phone', 'Email', 'Product', 'Status', 'Message'];
    const rows = inquiries.map((i) =>
      [i.name, i.company, i.phone, i.email, i.productName, i.status, i.message]
        .map((v) => `"${String(v || '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yaduvanshi-inquiries.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    localStorage.setItem('ye_admin_settings', JSON.stringify(settingsForm));
    localStorage.setItem('ye_admin_user', adminUser.trim());
    if (adminPass) localStorage.setItem('ye_admin_pass', adminPass);
    try {
      await fetch(`${apiBaseUrl}/api/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm)
      });
    } catch {
      // local save already succeeded
    }
    setSettingsMsg('Settings saved (Local + API attempt).');
    showToast?.('Settings save ho gayi!');
  };

  const kpis = useMemo(() => {
    let callClicks = 0;
    let emailClicks = 0;
    let activeSkus = 0;
    products.forEach((p) => {
      if ((p.status || 'live') !== 'draft') activeSkus += 1;
      callClicks += Number(p.inquiryClicks?.call || 0);
      emailClicks += Number(p.inquiryClicks?.email || 0);
    });
    const pendingLeads = inquiries.filter((i) => (i.status || 'new') === 'new').length;
    return {
      totalInquiries: inquiries.length,
      pendingLeads,
      activeSkus,
      callClicks,
      emailClicks
    };
  }, [products, inquiries]);

  const categoriesList = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const cat = p.category || 'Control Panels';
      map[cat] = (map[cat] || 0) + 1;
    });
    return map;
  }, [products]);

  const categories = ['All', ...Object.keys(categoriesList)];

  const filteredProducts = useMemo(() => {
    const parsePrice = (val) => {
      const num = parseFloat(String(val || '').replace(/[^\d.]/g, ''));
      return Number.isFinite(num) ? num : null;
    };
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const cat = p.category || 'Control Panels';
      const pStatus = p.status || 'live';
      const numPrice = parsePrice(p.price);
      const matchCat = selectedCategory === 'All' || cat === selectedCategory;
      const matchStatus = statusFilter === 'All' || pStatus === statusFilter;
      const matchFeatured = !showFeaturedOnly || Boolean(p.featured);
      const matchPrice =
        priceFilter === 'All' ||
        (priceFilter === 'Under5k' && numPrice !== null && numPrice < 5000) ||
        (priceFilter === '5kTo20k' && numPrice !== null && numPrice >= 5000 && numPrice <= 20000) ||
        (priceFilter === 'Above20k' && numPrice !== null && numPrice > 20000);
      const matchSearch =
        !q ||
        [p.name, cat, p.brand, p.description, p.price].some((v) =>
          String(v || '').toLowerCase().includes(q)
        );
      return matchCat && matchStatus && matchFeatured && matchPrice && matchSearch;
    });
  }, [products, searchQuery, selectedCategory, statusFilter, priceFilter, showFeaturedOnly]);

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return inquiries.filter((i) => {
      const st = (i.status || 'new').toLowerCase();
      const matchSt = inquiryFilter === 'All' || st === inquiryFilter.toLowerCase();
      const matchQ =
        !q ||
        [i.name, i.company, i.phone, i.email, i.productName, i.message].some((v) =>
          String(v || '').toLowerCase().includes(q)
        );
      return matchSt && matchQ;
    });
  }, [inquiries, inquiryFilter, inquirySearch]);

  return (
    <div className="ye-admin-root">
      <style>{`
        .ye-admin-root, .ye-admin-root * { box-sizing: border-box; min-width: 0; }
        .ye-admin-root { display: flex; flex-direction: column; gap: 14px; background: #f8fafc; padding-bottom: 24px; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; }
        .ye-admin-root input, .ye-admin-root textarea, .ye-admin-root select { font-size: 14px; outline: none; }

        /* Slim Amazon-style light header: Logout only */
        .ye-admin-header { width: 100%; min-height: 44px; padding: 6px 14px; background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border: 1px solid #e2e8f0; border-top: 2.5px solid #ff9900; border-radius: 10px; display: flex; justify-content: flex-end; align-items: center; }
        .ye-logout-btn { background: transparent; color: #dc2626; border: 1px solid rgba(220, 38, 38, 0.35); padding: 5px 14px; border-radius: 6px; font-size: 12.5px; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .ye-logout-btn:hover { background: #fef2f2; border-color: #dc2626; }

        /* 2x2 KPI Grid */
        .ye-kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
        .ye-kpi-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
        .ye-kpi-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
        .ye-kpi-label { font-size: 12px; color: #64748b; font-weight: 600; }
        .ye-kpi-badge { font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 999px; white-space: nowrap; }
        .ye-kpi-val { font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.1; }

        /* Tabs */
        .ye-tab-bar { display: flex; gap: 6px; background: #e2e8f0; padding: 4px; border-radius: 10px; overflow-x: auto; scrollbar-width: none; }
        .ye-tab-bar::-webkit-scrollbar { display: none; }
        .ye-tab-btn { flex: 1; min-width: fit-content; padding: 8px 12px; border-radius: 7px; border: none; background: transparent; color: #475569; font-size: 13px; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .ye-tab-btn.active { background: #fff; color: #0f172a; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08); }

        /* Cards & Forms */
        .ye-admin-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
        .ye-admin-input { width: 100%; padding: 9px 12px; border-radius: 7px; border: 1px solid #cbd5e1; background: #fff; }
        .ye-admin-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .ye-admin-spec-row { display: flex; gap: 8px; margin-bottom: 8px; align-items: center; }
        .ye-btn-primary { background: #1e293b; color: #fff; border: none; padding: 9px 16px; border-radius: 8px; font-weight: 700; font-size: 13px; cursor: pointer; white-space: nowrap; }
        .ye-btn-amber { background: #d97706; color: #fff; border: none; padding: 11px 16px; border-radius: 8px; font-weight: 800; font-size: 13.5px; cursor: pointer; }

        /* Filter & Rows */
        .ye-filter-bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .ye-search-input { flex: 1 1 180px; padding: 8px 12px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; }
        .ye-select { padding: 8px 10px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; font-weight: 600; color: #334155; }
        .ye-prod-card { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; background: #fff; }
        .ye-prod-left { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
        .ye-prod-thumb { width: 56px; height: 56px; object-fit: contain; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc; flex-shrink: 0; }
        .ye-prod-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; }
        .ye-status-pill { font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px; white-space: nowrap; }
        .ye-action-row { display: flex; gap: 6px; flex-wrap: wrap; }
        .ye-btn-edit { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 5px 11px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; text-decoration: none; }
        .ye-btn-del { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; padding: 5px 11px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; }
        .ye-btn-call { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 5px 11px; border-radius: 6px; font-size: 12px; font-weight: 700; text-decoration: none; }

        @media (max-width: 640px) {
          .ye-admin-root { padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px)); gap: 12px; }
          .ye-admin-header { padding: 6px 10px; min-height: 40px; }
          .ye-kpi-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
          .ye-kpi-val { font-size: 17px; }
          .ye-admin-card { padding: 12px; }
          .ye-admin-two-col { grid-template-columns: 1fr; }
          .ye-prod-card { flex-direction: column; align-items: stretch; gap: 10px; }
          .ye-prod-right { flex-direction: row; justify-content: space-between; align-items: center; border-top: 1px solid #f1f5f9; padding-top: 8px; }
        }
      `}</style>

      {/* Top Slim Utility Strip */}
      <div className="ye-admin-header">
        <button type="button" onClick={onLogout} className="ye-logout-btn">Logout</button>
      </div>

      {/* 2x2 KPI Summary Cards */}
     <div className="ye-kpi-grid" style={{ gridTemplateColumns: 'minmax(220px, 1fr)' }}>
        <div className="ye-kpi-card">
          <div className="ye-kpi-top">
            <span className="ye-kpi-label">Inquiry Clicks</span>
            <span className="ye-kpi-badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>Live</span>
          </div>
          <div className="ye-kpi-val" style={{ fontSize: '16px', paddingTop: '3px' }}>
            {kpis.callClicks} Call / {kpis.emailClicks} Mail
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="ye-tab-bar">
        <button type="button" className={`ye-tab-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
          Products ({products.length})
        </button>
        <button type="button" className={`ye-tab-btn ${activeTab === 'inquiries' ? 'active' : ''}`} onClick={() => setActiveTab('inquiries')}>
          Inquiries ({kpis.pendingLeads})
        </button>
        <button type="button" className={`ye-tab-btn ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
          Categories ({Object.keys(categoriesList).length})
        </button>
        <button type="button" className={`ye-tab-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
          Settings
        </button>
      </div>

      {/* TAB 1: PRODUCTS */}
      {activeTab === 'products' && (
        <>
          <div className="ye-admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 15 }}>
                {editingId ? 'Edit Product (Photo / Specs / Status)' : 'Product Management'}
              </strong>
              <div style={{ display: 'flex', gap: 8 }}>
                {onBackToCatalog && (
                  <button type="button" onClick={onBackToCatalog} className="ye-btn-edit">Catalog</button>
                )}
                <button type="button" onClick={() => setShowAddForm((v) => !v)} className="ye-btn-primary">
                  {showAddForm ? '− Hide Form' : '+ Add Product'}
                </button>
              </div>
            </div>

            {showAddForm && (
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
                <input required className="ye-admin-input" placeholder="Product Name *" value={name} onChange={(e) => setName(e.target.value)} />

                <div className="ye-admin-two-col">
                  <input className="ye-admin-input" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
                  <input className="ye-admin-input" placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
                </div>

                <div className="ye-admin-two-col">
                  <input className="ye-admin-input" placeholder="Price (e.g. ₹8,500 / Unit)" value={price} onChange={(e) => setPrice(e.target.value)} style={{ fontWeight: 700 }} />
                  <select className="ye-admin-input" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="live">Live (Active)</option>
                    <option value="in_stock">In Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="draft">Draft / Pending</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                  Featured SKU
                </label>

                <div>
                  <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 6, color: '#475569' }}>Dynamic Specs</div>
                  {specsList.map((row, idx) => (
                    <div key={idx} className="ye-admin-spec-row">
                      <input placeholder="Label (e.g. Voltage)" value={row.label} onChange={(e) => updateSpecRow(idx, 'label', e.target.value)} className="ye-admin-input" />
                      <input placeholder="Value (e.g. 415V)" value={row.value} onChange={(e) => updateSpecRow(idx, 'value', e.target.value)} className="ye-admin-input" style={{ fontWeight: 700 }} />
                      {specsList.length > 1 && (
                        <button type="button" onClick={() => removeSpecRow(idx)} className="ye-btn-del" style={{ padding: '8px 10px' }}>✕</button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={addSpecRow} className="ye-btn-edit">+ Add Spec Row</button>
                </div>

                <textarea rows="3" className="ye-admin-input" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />

                <div style={{ display: 'grid', gap: 8 }}>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="ye-admin-input" style={{ borderStyle: 'dashed', background: '#f8fafc' }} />
                  {(previewUrl || currentImageUrl) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, border: '1px solid #e2e8f0', borderRadius: 8, background: '#f8fafc' }}>
                      <img src={previewUrl || currentImageUrl} alt="Preview" style={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 6, background: '#fff' }} />
                      <div style={{ flex: 1, fontSize: 12, color: '#334155' }}>
                        <strong>{previewUrl ? 'New Photo (Will Replace)' : 'Current Saved Photo'}</strong>
                      </div>
                      {previewUrl && (
                        <button type="button" onClick={() => { setImageFile(null); setPreviewUrl(''); }} className="ye-btn-del">Clear</button>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" disabled={submitting} className="ye-btn-amber" style={{ flex: 1, background: editingId ? '#0f2942' : '#d97706' }}>
                    {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Publish Product'}
                  </button>
                  {editingId && (
                    <button type="button" onClick={cancelEdit} className="ye-btn-edit">Cancel</button>
                  )}
                </div>
              </form>
            )}
          </div>

          <div className="ye-admin-card">
            <div className="ye-filter-bar">
              <input className="ye-search-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search name, category, specs..." />
              <select className="ye-select" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c === 'All' ? `All Categories (${products.length})` : `${c} (${categoriesList[c]})`}</option>
                ))}
              </select>
              <select className="ye-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="live">Live (Active)</option>
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="draft">Draft / Pending</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
              <select className="ye-select" value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}>
                <option value="All">All Prices</option>
                <option value="Under5k">Under ₹5,000</option>
                <option value="5kTo20k">₹5k–₹20k</option>
                <option value="Above20k">Above ₹20,000</option>
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#475569', cursor: 'pointer' }}>
                <input type="checkbox" checked={showFeaturedOnly} onChange={(e) => setShowFeaturedOnly(e.target.checked)} />
                Featured
              </label>
            </div>

            <div style={{ fontSize: 14, fontWeight: 800 }}>Live Products ({filteredProducts.length})</div>

            {filteredProducts.map((p) => {
              const st = STATUS_META[p.status] || STATUS_META.live;
              const totalClicks = Number(p.inquiryClicks?.call || 0) + Number(p.inquiryClicks?.email || 0);
              return (
                <div key={p.id || p._id} className="ye-prod-card">
                  <div className="ye-prod-left">
                    <img src={p.imageUrl || p.image || ''} alt={p.name} className="ye-prod-thumb" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 13.5, overflowWrap: 'anywhere' }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {p.price && <span style={{ color: '#0f172a', fontWeight: 700 }}>{String(p.price).includes('₹') ? p.price : `₹${p.price}`}</span>}
                        <span>• {p.category || 'Control Panels'}</span>
                        {p.featured && <span style={{ color: '#d97706', fontWeight: 700 }}>★ Featured</span>}
                      </div>
                    </div>
                  </div>
                  <div className="ye-prod-right">
                    <span className="ye-status-pill" style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                      {st.label} • {totalClicks} Inquiries
                    </span>
                    <div className="ye-action-row">
                      <button type="button" onClick={() => startEdit(p)} className="ye-btn-edit">Edit</button>
                      <button type="button" onClick={() => onDeleteProduct?.(p.id || p._id)} className="ye-btn-del">Delete</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* TAB 2: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="ye-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 15 }}>Inquiries Inbox ({filteredInquiries.length})</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={loadInquiries} className="ye-btn-edit">{loadingInquiries ? 'Syncing...' : 'Refresh'}</button>
              <button type="button" onClick={exportInquiriesCSV} className="ye-btn-primary">Export CSV</button>
            </div>
          </div>

          <div className="ye-filter-bar">
            <input className="ye-search-input" value={inquirySearch} onChange={(e) => setInquirySearch(e.target.value)} placeholder="Search customer, company, product..." />
            {['All', 'New', 'Contacted', 'Quoted', 'Won', 'Closed'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setInquiryFilter(f)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 999,
                  border: inquiryFilter === f ? '1px solid #0f172a' : '1px solid #cbd5e1',
                  background: inquiryFilter === f ? '#0f172a' : '#fff',
                  color: inquiryFilter === f ? '#fff' : '#334155',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {filteredInquiries.map((inq) => {
            const id = inq.id || inq._id;
            const mailSubject = encodeURIComponent(`Quotation: ${inq.productName || 'Product Inquiry'}`);
            const mailBody = encodeURIComponent(`Namaste ${inq.name || ''},\n\nRegarding your inquiry for ${inq.productName || ''}.`);
            return (
              <div key={id} className="ye-prod-card" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1, display: 'grid', gap: 4 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <strong>{inq.name || 'Customer'}</strong>
                    {inq.company && <span style={{ fontSize: 12, color: '#64748b' }}>• {inq.company}</span>}
                    <span className="ye-kpi-badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>{inq.status || 'new'}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0f2942' }}>{inq.productName || 'General Inquiry'}</div>
                  <div style={{ fontSize: 12, color: '#475569' }}>{inq.phone} • {inq.email}</div>
                  {inq.message && <div style={{ fontSize: 12.5, color: '#334155' }}>{inq.message}</div>}
                </div>
                <div className="ye-action-row">
                  {inq.phone && <a href={`tel:${inq.phone}`} className="ye-btn-call">Call Now</a>}
                  {inq.email && <a href={`mailto:${inq.email}?subject=${mailSubject}&body=${mailBody}`} className="ye-btn-edit">Email Quote</a>}
                  <select className="ye-select" value={inq.status || 'new'} onChange={(e) => updateInquiryStatus(id, e.target.value)}>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="won">Won</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            );
          })}

          {filteredInquiries.length === 0 && (
            <div style={{ textAlign: 'center', padding: 24, color: '#64748b', fontSize: 13, border: '1px dashed #cbd5e1', borderRadius: 8 }}>
              Abhi koi inquiry nahi hai. `home.jsx` / `products.jsx` aur `App.jsx` connect hone ke baad leads yahan aayengi.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="ye-admin-card">
          <strong style={{ fontSize: 15 }}>Live Categories ({Object.keys(categoriesList).length})</strong>
          {Object.entries(categoriesList).map(([catName, count]) => (
            <div key={catName} className="ye-prod-card" style={{ padding: '10px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: 13.5 }}>{catName}</strong>
                <span className="ye-kpi-badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>{count} SKUs</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(catName);
                  setActiveTab('products');
                }}
                className="ye-btn-edit"
              >
                View Products →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={saveSettings} className="ye-admin-card">
          <strong style={{ fontSize: 15 }}>Company Info, Quote Disclaimer & Admin Credentials</strong>

          <div className="ye-admin-two-col">
            <input className="ye-admin-input" placeholder="Phone" value={settingsForm.phone} onChange={(e) => setSettingsForm((s) => ({ ...s, phone: e.target.value }))} />
            <input className="ye-admin-input" placeholder="WhatsApp" value={settingsForm.whatsapp} onChange={(e) => setSettingsForm((s) => ({ ...s, whatsapp: e.target.value }))} />
          </div>

          <input className="ye-admin-input" placeholder="Support Email" value={settingsForm.email} onChange={(e) => setSettingsForm((s) => ({ ...s, email: e.target.value }))} />
          <input className="ye-admin-input" placeholder="Address" value={settingsForm.address} onChange={(e) => setSettingsForm((s) => ({ ...s, address: e.target.value }))} />
          <textarea rows="3" className="ye-admin-input" placeholder="Quote Disclaimer" value={settingsForm.disclaimer} onChange={(e) => setSettingsForm((s) => ({ ...s, disclaimer: e.target.value }))} />

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, fontWeight: 600 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={settingsForm.trackCalls} onChange={(e) => setSettingsForm((s) => ({ ...s, trackCalls: e.target.checked }))} />
              Track Call Clicks ({kpis.callClicks})
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={settingsForm.trackEmails} onChange={(e) => setSettingsForm((s) => ({ ...s, trackEmails: e.target.checked }))} />
              Track Email Clicks ({kpis.emailClicks})
            </label>
          </div>

          <div className="ye-admin-two-col">
            <input className="ye-admin-input" placeholder="Admin ID (Local)" value={adminUser} onChange={(e) => setAdminUser(e.target.value)} />
            <div style={{ display: 'flex', gap: 6 }}>
              <input type={showPass ? 'text' : 'password'} className="ye-admin-input" placeholder="Admin Password (Local)" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} />
              <button type="button" onClick={() => setShowPass((v) => !v)} className="ye-btn-edit">{showPass ? 'Hide' : 'Show'}</button>
            </div>
          </div>

          {settingsMsg && <div style={{ fontSize: 12.5, color: '#059669', fontWeight: 700 }}>{settingsMsg}</div>}
          <button type="submit" className="ye-btn-primary">Save Settings</button>
        </form>
      )}
    </div>
  );
};

export default Admin;