import React, { useState, useEffect, useMemo } from 'react';

const PAGE_SIZE = 12;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB limit per image
const IMAGE_SLOTS_COUNT = 3;

const formatClickTime = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const Admin = ({
  apiBaseUrl = 'https://yaduvanshi-elec-api.onrender.com',
  products = [],
  darkMode = false,
  onRefreshProducts,
  onDeleteProduct,
  companyInfo,
  showToast,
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
  const [specsList, setSpecsList] = useState([{ label: 'Voltage', value: '' }]);

  // 3 Image Slots (File + Preview URL)
  const [imageSlots, setImageSlots] = useState([
    { file: null, preview: '', existingUrl: '' },
    { file: null, preview: '', existingUrl: '' },
    { file: null, preview: '', existingUrl: '' }
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [refreshingProducts, setRefreshingProducts] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Product Filters & Pagination State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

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

  const brandDisplayName = companyInfo?.name
    ? `${companyInfo.name} ${companyInfo.subName || ''}`.trim()
    : 'Yaduvanshi Electronics';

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
    } catch {}
  }, [apiBaseUrl]);

  const handleRefreshProductsClick = async () => {
    setRefreshingProducts(true);
    try {
      await onRefreshProducts?.();
      showToast?.('Products refresh ho gaye!');
    } finally {
      setRefreshingProducts(false);
    }
  };

  const handleSlotFileChange = (idx, e) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    if (file.size > MAX_IMAGE_BYTES) {
      showToast?.(`Image ${idx + 1} 2 MB से बड़ी है — 2 MB से छोटी इमेज चुनें।`);
      e.target.value = '';
      return;
    }

    const preview = URL.createObjectURL(file);
    setImageSlots((prev) =>
      prev.map((slot, i) => (i === idx ? { ...slot, file, preview } : slot))
    );
  };

  const clearSlot = (idx) => {
    setImageSlots((prev) =>
      prev.map((slot, i) => (i === idx ? { file: null, preview: '', existingUrl: '' } : slot))
    );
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
    setSpecsList(
      Array.isArray(p.rawSpecs) && p.rawSpecs.length > 0
        ? p.rawSpecs
        : Array.isArray(p.specs) && p.specs.length > 0
          ? p.specs
          : [{ label: 'Voltage', value: '' }]
    );

    const existingList = [];
    if (Array.isArray(p.images)) existingList.push(...p.images);
    if (Array.isArray(p.imageUrls)) existingList.push(...p.imageUrls);
    if (p.imageUrl) existingList.unshift(p.imageUrl);
    if (p.image) existingList.unshift(p.image);
    const uniqueExisting = Array.from(new Set(existingList.filter(Boolean))).slice(0, IMAGE_SLOTS_COUNT);

    setImageSlots(
      Array.from({ length: IMAGE_SLOTS_COUNT }, (_, i) => ({
        file: null,
        preview: '',
        existingUrl: uniqueExisting[i] || ''
      }))
    );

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
    setSpecsList([{ label: 'Voltage', value: '' }]);
    setImageSlots([
      { file: null, preview: '', existingUrl: '' },
      { file: null, preview: '', existingUrl: '' },
      { file: null, preview: '', existingUrl: '' }
    ]);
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

    const uploadedSlots = imageSlots.filter((s) => s.file).slice(0, IMAGE_SLOTS_COUNT);
    const keptUrls = imageSlots.map((s) => s.existingUrl).filter(Boolean).slice(0, IMAGE_SLOTS_COUNT);

    if (uploadedSlots[0]?.file) {
      formData.append('image', uploadedSlots[0].file);
    }
    uploadedSlots.forEach((s) => {
      formData.append('images', s.file);
    });
    formData.append('existingImages', JSON.stringify(keptUrls));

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

  const confirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id || deleteTarget._id;
    setDeleting(true);
    try {
      await onDeleteProduct?.(targetId);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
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
    } catch {}
    showToast?.(`Inquiry status: ${nextStatus}`);
  };

  const handleDeleteInquiry = async (inqId) => {
    setInquiries((prev) => {
      const next = prev.filter((item) => (item.id || item._id) !== inqId);
      localStorage.setItem('ye_inquiries_cache', JSON.stringify(next));
      return next;
    });
    try {
      await fetch(`${apiBaseUrl}/api/inquiries/${inqId}`, { method: 'DELETE' });
    } catch {}
    showToast?.('Inquiry delete ho gayi!');
  };

  const exportPDF = (title, headers, rows) => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      showToast?.('Pop-up block hai — PDF export ke liye allow करें।');
      return;
    }
    const tableHead = headers.map((h) => `<th>${h}</th>`).join('');
    const tableBody = rows
      .map(
        (r) =>
          `<tr>${r.map((cell) => `<td>${String(cell ?? '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`).join('')}</tr>`
      )
      .join('');

    win.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #0f172a; }
            h2 { margin: 0 0 6px; }
            p { margin: 0 0 14px; color: #475569; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; }
            th { background: #f1f5f9; }
          </style>
        </head>
        <body>
          <h2>${brandDisplayName} — ${title}</h2>
          <p>Exported: ${new Date().toLocaleString('en-IN')}</p>
          <table><thead><tr>${tableHead}</tr></thead><tbody>${tableBody}</tbody></table>
          <script>window.onload = function(){ window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const exportProductsPDF = () => {
    exportPDF(
      'Products Catalog',
      ['Name', 'Category', 'Brand', 'Price', 'Status'],
      filteredProducts.map((p) => [
        p.name || '',
        p.category || 'Control Panels',
        p.brand || '',
        p.price || '-',
        p.status || 'live'
      ])
    );
  };

  const exportInquiriesPDF = () => {
    exportPDF(
      'Inquiries List',
      ['Visitor', 'Phone', 'Product', 'Clicked', 'Time', 'Status'],
      filteredInquiries.map((i) => [
        i.name || 'Website Visitor',
        i.phone || '-',
        i.productName || 'General Inquiry',
        i.type || 'quote',
        formatClickTime(i.clickedAt || i.createdAt),
        i.status || 'new'
      ])
    );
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
    } catch {}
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
    return { totalInquiries: inquiries.length, pendingLeads, activeSkus, callClicks, emailClicks };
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
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const cat = p.category || 'Control Panels';
      const matchCat = selectedCategory === 'All' || cat === selectedCategory;
      const matchSearch =
        !q ||
        [p.name, cat, p.brand, p.description, p.price].some((v) =>
          String(v || '').toLowerCase().includes(q)
        );
      return matchCat && matchSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, products.length]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  const goToPage = (next) => {
    const target = Math.min(Math.max(1, next), totalPages);
    setCurrentPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return inquiries.filter((i) => {
      const st = (i.status || 'new').toLowerCase();
      const matchSt = inquiryFilter === 'All' || st === inquiryFilter.toLowerCase();
      const matchQ =
        !q ||
        [i.name, i.company, i.phone, i.email, i.productName, i.type, i.message].some((v) =>
          String(v || '').toLowerCase().includes(q)
        );
      return matchSt && matchQ;
    });
  }, [inquiries, inquiryFilter, inquirySearch]);

  return (
    <div className={`ye-admin-root ${darkMode ? 'ye-admin-dark' : ''}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .ye-admin-root, .ye-admin-root * { box-sizing: border-box; min-width: 0; font-family: 'Plus Jakarta Sans', 'DM Sans', system-ui, sans-serif; }
        .ye-admin-root { display: flex; flex-direction: column; gap: 12px; background: #f8fafc; padding: 10px 0 24px; color: #0f172a; -webkit-font-smoothing: antialiased; border-radius: 10px; }
        .ye-admin-root input, .ye-admin-root textarea, .ye-admin-root select { font-size: 16px; outline: none; }

        .ye-admin-utility-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 2px; }
        .ye-utility-left { display: flex; align-items: center; gap: 6px; }
        .ye-logout-icon-btn { width: 32px; height: 32px; border-radius: 8px; border: 1px solid #fecaca; background: #fef2f2; color: #dc2626; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }
        .ye-logout-icon-btn:hover { background: #fee2e2; }

        .ye-tab-bar { display: flex; gap: 5px; background: #e2e8f0; padding: 3.5px; border-radius: 10px; overflow-x: auto; scrollbar-width: none; }
        .ye-tab-bar::-webkit-scrollbar { display: none; }
        .ye-tab-btn { flex: 1; min-width: fit-content; padding: 7px 10px; border-radius: 7px; border: none; background: transparent; color: #475569; font-size: 12.5px; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .ye-tab-btn.active { background: #fff; color: #0f172a; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08); }

        .ye-admin-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
        .ye-pm-card { background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04); }
        .ye-admin-top-bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
        .ye-pm-title-wrap { display: flex; align-items: center; gap: 8px; }
        .ye-pm-title { font-size: 14.5px; font-weight: 800; color: #0f172a; }
        .ye-admin-toolbar-actions { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; margin-left: auto; }
        .ye-admin-input { width: 100%; padding: 8px 11px; border-radius: 7px; border: 1px solid #cbd5e1; background: #fff; color: #0f172a; }
        .ye-admin-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .ye-admin-spec-row { display: flex; gap: 8px; margin-bottom: 8px; align-items: center; }

        .ye-img-slots-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
        .ye-img-slot-box { border: 1px dashed #94a3b8; border-radius: 9px; padding: 9px; background: #f8fafc; display: flex; flex-direction: column; gap: 6px; }
        .ye-img-slot-preview { width: 100%; height: 92px; object-fit: contain; border-radius: 6px; background: #ffffff; border: 1px solid #e2e8f0; }

        .ye-btn-primary { background: #1e293b; color: #fff; border: none; padding: 7px 12px; border-radius: 7px; font-weight: 700; font-size: 12px; cursor: pointer; white-space: nowrap; }
        .ye-btn-black { display: inline-flex; align-items: center; gap: 5px; background: #0f172a; color: #ffffff; border: 1px solid #0f172a; padding: 7.5px 13px; border-radius: 8px; font-weight: 700; font-size: 12px; cursor: pointer; white-space: nowrap; }
        .ye-btn-amber { background: #0f172a; color: #fff; border: none; padding: 10px 14px; border-radius: 8px; font-weight: 800; font-size: 13px; cursor: pointer; }
        .ye-kpi-badge { font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 999px; white-space: nowrap; }

        .ye-filter-row { display: flex; gap: 8px; align-items: center; width: 100%; }
        .ye-search-input { flex: 1 1 auto; min-width: 0; padding: 9px 12px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #0f172a; font-size: 16px; }
        .ye-select { padding: 9px 11px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; font-weight: 600; font-size: 14px; color: #334155; flex-shrink: 0; }

        .ye-prod-list { display: flex; flex-direction: column; gap: 6px; }
        .ye-prod-card { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; }
        .ye-prod-left { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
        .ye-prod-thumb { width: 42px; height: 42px; object-fit: contain; border-radius: 6px; border: 1px solid #e2e8f0; background: #f8fafc; flex-shrink: 0; }
        .ye-prod-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .ye-action-row { display: flex; gap: 5px; flex-wrap: wrap; }
        .ye-btn-edit { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 5px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 700; cursor: pointer; text-decoration: none; white-space: nowrap; }
        .ye-btn-del { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; padding: 5px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .ye-btn-call { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 5px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 700; text-decoration: none; white-space: nowrap; }

        .ye-pagination-bar { display: flex; align-items: center; justify-content: flex-start; gap: 6px; flex-wrap: wrap; padding-top: 18px; }
        .ye-page-btn { background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-size: 12px; font-weight: 700; cursor: pointer; min-width: 32px; }
        .ye-page-btn.active { background: #0f172a; color: #ffffff; border-color: #0f172a; }
        .ye-page-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        .ye-confirm-backdrop { position: fixed; inset: 0; z-index: 9999; background: rgba(15, 23, 42, 0.56); backdrop-filter: blur(3px); display: flex; align-items: flex-start; justify-content: center; padding: 28px 14px 14px; }
        .ye-confirm-card { width: 100%; max-width: 440px; background: #ffffff; border: 1px solid #e2e8f0; border-top: 3px solid #0f172a; border-radius: 14px; padding: 16px; box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25); display: flex; flex-direction: column; gap: 12px; }
        .ye-confirm-brand { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .ye-confirm-brand-pill { font-size: 11px; font-weight: 800; color: #0f172a; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 3px 9px; border-radius: 999px; }
        .ye-confirm-title { font-size: 15.5px; font-weight: 800; color: #0f172a; }
        .ye-confirm-desc { font-size: 12.5px; color: #475569; }
        .ye-confirm-prod-box { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 9px; background: #f8fafc; border: 1px solid #e2e8f0; }
        .ye-confirm-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 2px; }
        .ye-btn-cancel-modal { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; padding: 8px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
        .ye-btn-confirm-del { background: #dc2626; color: #ffffff; border: none; padding: 8px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 800; cursor: pointer; }

        /* Dark Mode */
        .ye-admin-dark { background: #0b1120; color: #f8fafc; }
        .ye-admin-dark .ye-tab-bar { background: #1e293b; }
        .ye-admin-dark .ye-tab-btn { color: #94a3b8; }
        .ye-admin-dark .ye-tab-btn.active { background: #0f172a; color: #f8fafc; }
        .ye-admin-dark .ye-admin-card,
        .ye-admin-dark .ye-pm-card,
        .ye-admin-dark .ye-prod-card,
        .ye-admin-dark .ye-confirm-card { background: #111827; border-color: #1f2937; color: #f8fafc; }
        .ye-admin-dark .ye-pm-title,
        .ye-admin-dark .ye-confirm-title { color: #f8fafc; }
        .ye-admin-dark .ye-admin-input,
        .ye-admin-dark .ye-search-input,
        .ye-admin-dark .ye-select,
        .ye-admin-dark .ye-page-btn { background: #1e293b; color: #f8fafc; border-color: #334155; }
        .ye-admin-dark .ye-img-slot-box,
        .ye-admin-dark .ye-confirm-prod-box { background: #0f172a; border-color: #334155; }
        .ye-admin-dark .ye-img-slot-preview,
        .ye-admin-dark .ye-prod-thumb { background: #1e293b; border-color: #334155; }

        @media (max-width: 720px) {
          .ye-img-slots-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .ye-admin-root { padding-bottom: calc(84px + env(safe-area-inset-bottom, 0px)); gap: 10px; }
          .ye-admin-two-col { grid-template-columns: 1fr; }
          .ye-filter-row { gap: 6px; }
          .ye-select { max-width: 126px; }
        }
      `}</style>

      {/* Top Utility Row: Refresh & Export PDF on left, Logout icon on far right */}
      <div className="ye-admin-utility-row">
        <div className="ye-utility-left">
          <button type="button" onClick={handleRefreshProductsClick} className="ye-btn-edit">
            {refreshingProducts ? 'Refreshing...' : 'Refresh'}
          </button>
          <button type="button" onClick={exportProductsPDF} className="ye-btn-primary">
            Export PDF
          </button>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="ye-logout-icon-btn"
            aria-label="Logout"
            title="Logout"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        )}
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
          <div className="ye-pm-card">
            <div className="ye-admin-top-bar">
              <div className="ye-pm-title-wrap">
                <strong className="ye-pm-title">
                  {editingId ? 'Edit Product (3 Images / Specs)' : 'Product Management'}
                </strong>
              </div>
              <div className="ye-admin-toolbar-actions">
                <button type="button" onClick={() => setShowAddForm((v) => !v)} className="ye-btn-black">
                  <span>{showAddForm ? '−' : '+'}</span>
                  <span>{showAddForm ? 'Hide Form' : 'Add Product'}</span>
                </button>
              </div>
            </div>

            {showAddForm && (
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
                <input required className="ye-admin-input" placeholder="Product Name *" value={name} onChange={(e) => setName(e.target.value)} />

                <div className="ye-admin-two-col">
                  <input className="ye-admin-input" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
                  <input className="ye-admin-input" placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
                </div>

                <div className="ye-admin-two-col">
                  <input className="ye-admin-input" placeholder="Price (e.g. ₹8,500 / Unit)" value={price} onChange={(e) => setPrice(e.target.value)} style={{ fontWeight: 700 }} />
                  <select className="ye-admin-input" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="live">Live</option>
                    <option value="in_stock">In Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="draft">Draft</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>

                {/* 3 Image Upload Slots (Max 2MB each, no crop, no extra KB badge) */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6, color: '#475569' }}>
                    Product Images (3 Slots • Front / Back / Side)
                  </div>
                  <div className="ye-img-slots-grid">
                    {imageSlots.map((slot, idx) => {
                      const activePreview = slot.preview || slot.existingUrl;
                      return (
                        <div key={idx} className="ye-img-slot-box">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, fontWeight: 700 }}>
                            <span>Image {idx + 1}</span>
                          </div>

                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleSlotFileChange(idx, e)}
                            style={{ fontSize: 11 }}
                          />

                          {activePreview && (
                            <>
                              <img src={activePreview} alt={`Slot ${idx + 1}`} className="ye-img-slot-preview" />
                              <div style={{ display: 'flex', gap: 5 }}>
                                <button type="button" onClick={() => clearSlot(idx)} className="ye-btn-del" style={{ flex: 1 }}>
                                  Clear
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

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

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" disabled={submitting} className="ye-btn-amber" style={{ flex: 1 }}>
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
            <div className="ye-filter-row">
              <input
                className="ye-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
              />
              <select className="ye-select" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} aria-label="Category filter">
                {categories.map((c) => (
                  <option key={c} value={c}>{c === 'All' ? `All (${products.length})` : `${c} (${categoriesList[c]})`}</option>
                ))}
              </select>
            </div>

            <div style={{ fontSize: 13.5, fontWeight: 800 }}>
              Live Products ({filteredProducts.length})
            </div>

            <div className="ye-prod-list">
              {paginatedProducts.map((p) => (
                <div key={p.id || p._id} className="ye-prod-card">
                  <div className="ye-prod-left">
                    <img src={p.imageUrl || p.image || (Array.isArray(p.images) ? p.images[0] : '') || ''} alt={p.name} className="ye-prod-thumb" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {p.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 1, display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                        {p.price && <span style={{ fontWeight: 700 }}>{String(p.price).includes('₹') ? p.price : `₹${p.price}`}</span>}
                        <span>• {p.category || 'Control Panels'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="ye-prod-right">
                    <div className="ye-action-row">
                      <button type="button" onClick={() => startEdit(p)} className="ye-btn-edit">Edit</button>
                      <button type="button" onClick={() => setDeleteTarget(p)} className="ye-btn-del">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length > 0 && (
              <div className="ye-pagination-bar" role="navigation" aria-label="Products pagination">
                <button type="button" className="ye-page-btn" disabled={safePage <= 1} onClick={() => goToPage(safePage - 1)}>
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`ye-page-btn ${pageNum === safePage ? 'active' : ''}`}
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}
                <button type="button" className="ye-page-btn" disabled={safePage >= totalPages} onClick={() => goToPage(safePage + 1)}>
                  Next →
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 2: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="ye-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 14.5 }}>Inquiries Inbox ({filteredInquiries.length})</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={loadInquiries} className="ye-btn-edit">{loadingInquiries ? 'Syncing...' : 'Refresh'}</button>
              <button type="button" onClick={exportInquiriesPDF} className="ye-btn-primary">Export PDF</button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input className="ye-search-input" value={inquirySearch} onChange={(e) => setInquirySearch(e.target.value)} placeholder="Search" />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['All', 'New', 'Contacted', 'Quoted', 'Won', 'Closed'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setInquiryFilter(f)}
                  style={{
                    padding: '4px 9px',
                    borderRadius: 999,
                    border: inquiryFilter === f ? '1px solid #0f172a' : '1px solid #cbd5e1',
                    background: inquiryFilter === f ? '#0f172a' : '#fff',
                    color: inquiryFilter === f ? '#fff' : '#334155',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="ye-prod-list">
            {filteredInquiries.map((inq) => {
              const id = inq.id || inq._id;
              const clickedLabel = inq.type === 'call' ? 'Call' : 'Get Best Price';
              const clickedTime = formatClickTime(inq.clickedAt || inq.createdAt);
              return (
                <div key={id} className="ye-prod-card" style={{ alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, display: 'grid', gap: 3 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 13 }}>{inq.name || 'Website Visitor'}</strong>
                      {inq.phone && <span style={{ fontSize: 12, fontWeight: 700, color: '#0f766e' }}>• {inq.phone}</span>}
                      <span className="ye-kpi-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>{clickedLabel}</span>
                      <span className="ye-kpi-badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>{inq.status || 'new'}</span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{inq.productName || 'General Inquiry'}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>Clicked at: {clickedTime}</div>
                  </div>
                  <div className="ye-action-row">
                    {inq.phone && <a href={`tel:${inq.phone.replace(/\s+/g, '')}`} className="ye-btn-call">Call Now</a>}
                    <select className="ye-select" style={{ width: 'auto' }} value={inq.status || 'new'} onChange={(e) => updateInquiryStatus(id, e.target.value)}>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="quoted">Quoted</option>
                      <option value="won">Won</option>
                      <option value="closed">Closed</option>
                    </select>
                    <button type="button" onClick={() => handleDeleteInquiry(id)} className="ye-btn-del">Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="ye-admin-card">
          <strong style={{ fontSize: 14.5 }}>Live Categories ({Object.keys(categoriesList).length})</strong>
          <div className="ye-prod-list">
            {Object.entries(categoriesList).map(([catName, count]) => (
              <div key={catName} className="ye-prod-card" style={{ padding: '8px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>{catName}</strong>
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
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={saveSettings} className="ye-admin-card">
          <strong style={{ fontSize: 14.5 }}>Company Info, Quote Disclaimer & Admin Credentials</strong>

          <div className="ye-admin-two-col">
            <input className="ye-admin-input" placeholder="Phone" value={settingsForm.phone} onChange={(e) => setSettingsForm((s) => ({ ...s, phone: e.target.value }))} />
            <input className="ye-admin-input" placeholder="WhatsApp" value={settingsForm.whatsapp} onChange={(e) => setSettingsForm((s) => ({ ...s, whatsapp: e.target.value }))} />
          </div>

          <input className="ye-admin-input" placeholder="Support Email" value={settingsForm.email} onChange={(e) => setSettingsForm((s) => ({ ...s, email: e.target.value }))} />
          <input className="ye-admin-input" placeholder="Address" value={settingsForm.address} onChange={(e) => setSettingsForm((s) => ({ ...s, address: e.target.value }))} />
          <textarea rows="3" className="ye-admin-input" placeholder="Quote Disclaimer" value={settingsForm.disclaimer} onChange={(e) => setSettingsForm((s) => ({ ...s, disclaimer: e.target.value }))} />

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 12.5, fontWeight: 600 }}>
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

          {settingsMsg && <div style={{ fontSize: 12, color: '#059669', fontWeight: 700 }}>{settingsMsg}</div>}
          <button type="submit" className="ye-btn-primary">Save Settings</button>
        </form>
      )}

      {/* Top Branded Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="ye-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ye-delete-title"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div className="ye-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="ye-confirm-brand">
              <span className="ye-confirm-brand-pill">{brandDisplayName}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#dc2626' }}>CONFIRM DELETE</span>
            </div>

            <div id="ye-delete-title" className="ye-confirm-title">
              Are you sure you want to delete?
            </div>
            <div className="ye-confirm-desc">
              Confirm करने के बाद यह product catalog से हट जाएगा।
            </div>

            <div className="ye-confirm-prod-box">
              {(deleteTarget.imageUrl || deleteTarget.image) && (
                <img src={deleteTarget.imageUrl || deleteTarget.image} alt={deleteTarget.name} className="ye-prod-thumb" />
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {deleteTarget.name}
                </div>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>
                  {deleteTarget.category || 'Control Panels'}
                  {deleteTarget.price ? ` • ${String(deleteTarget.price).includes('₹') ? deleteTarget.price : `₹${deleteTarget.price}`}` : ''}
                </div>
              </div>
            </div>

            <div className="ye-confirm-actions">
              <button type="button" disabled={deleting} onClick={() => setDeleteTarget(null)} className="ye-btn-cancel-modal">
                Cancel
              </button>
              <button type="button" disabled={deleting} onClick={confirmDeleteProduct} className="ye-btn-confirm-del">
                {deleting ? 'Deleting...' : 'OK, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;