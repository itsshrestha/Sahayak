import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/format';

export default function AdminServicesPage() {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('CATEGORIES');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('');
  const [modalSubmitting, setModalSubmitting] = useState(false);

  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError('');
    try {
      const [catRes, svcRes] = await Promise.all([
        api.get('/categories'),
        api.get('/services?limit=50'),
      ]);
      const catList = Array.isArray(catRes.data?.data)
        ? catRes.data.data
        : catRes.data?.data?.items || [];
      const svcList = Array.isArray(svcRes.data?.data)
        ? svcRes.data.data
        : svcRes.data?.data?.items || [];

      setCategories(catList);
      setServices(svcList);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load services data.');
    } finally {
      setLoading(false);
    }
  }

  function handleOpenCreateModal() {
    setEditingCategory(null);
    setCatName('');
    setCatSlug('');
    setCatDesc('');
    setCatIcon('Wrench');
    setModalOpen(true);
  }

  function handleOpenEditModal(cat) {
    setEditingCategory(cat);
    setCatName(cat.name || '');
    setCatSlug(cat.slug || '');
    setCatDesc(cat.description || '');
    setCatIcon(cat.icon || 'Wrench');
    setModalOpen(true);
  }

  async function handleCategorySubmit(e) {
    e.preventDefault();
    setModalSubmitting(true);
    try {
      const payload = {
        name: catName,
        slug: catSlug || catName.toLowerCase().replace(/\s+/g, '-'),
        description: catDesc,
        icon: catIcon,
      };

      if (editingCategory) {
        await api.patch(`/categories/${editingCategory.id}`, payload);
      } else {
        await api.post('/categories', payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setModalSubmitting(false);
    }
  }

  async function handleDeleteCategory(catId) {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await api.delete(`/categories/${catId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete category.');
    }
  }

  const safeCategories = Array.isArray(categories) ? categories : [];
  const safeServices = Array.isArray(services) ? services : [];

  const filteredCategories = safeCategories.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredServices = safeServices.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.provider?.businessName?.toLowerCase().includes(search.toLowerCase()) ||
      s.category?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">
            Services &amp; categories
          </h1>
          <p className="text-sm text-muted mt-1">
            Manage category taxonomies and inspect provider listings across Nepal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchData}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>Add category</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('CATEGORIES')}
            className={`h-9 px-4 text-xs font-medium rounded-lg transition-colors duration-150 tabular-nums ${
              activeTab === 'CATEGORIES'
                ? 'bg-brand text-[#fdfbf7]'
                : 'bg-card text-ink-secondary hover:text-ink border border-border-strong'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('SERVICES')}
            className={`h-9 px-4 text-xs font-medium rounded-lg transition-colors duration-150 tabular-nums ${
              activeTab === 'SERVICES'
                ? 'bg-brand text-[#fdfbf7]'
                : 'bg-card text-ink-secondary hover:text-ink border border-border-strong'
            }`}
          >
            Service listings ({services.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTab.toLowerCase()}`}
            className="h-9 w-full rounded-lg border border-border-strong bg-card pl-9 pr-4 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      ) : activeTab === 'CATEGORIES' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-border bg-card p-5 card-rest hover:border-border-strong transition-colors duration-150 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-brand-dark px-2 py-0.5 rounded-md border border-brand/20 bg-brand-soft">
                    {cat.slug}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(cat)}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink hover:bg-surface transition-colors duration-150"
                      title="Edit category"
                    >
                      <Edit2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-red-700 hover:bg-red-50 transition-colors duration-150"
                      title="Delete category"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <h3 className="font-medium text-ink text-base">{cat.name}</h3>
                <p className="text-xs text-ink-secondary line-clamp-2">
                  {cat.description || 'No description provided.'}
                </p>
              </div>

              <div className="border-t border-border pt-3 flex items-center justify-between text-xs text-muted">
                <span>Listings</span>
                <span className="font-mono font-medium tabular-nums text-ink">
                  {cat._count?.services || 0} services
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card card-rest">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface/60 text-muted text-xs font-medium border-b border-border">
                <tr>
                  <th className="px-5 py-3">Service name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Base price</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredServices.map((svc) => (
                  <tr key={svc.id} className="hover:bg-surface/40 transition-colors duration-150">
                    <td className="px-5 py-3.5 font-medium text-ink">{svc.name}</td>
                    <td className="px-4 py-3.5 text-ink-secondary">
                      {svc.category?.name || 'Uncategorized'}
                    </td>
                    <td className="px-4 py-3.5 text-ink">{svc.provider?.businessName || '—'}</td>
                    <td className="px-4 py-3.5 font-mono font-medium tabular-nums text-brand">
                      {formatPrice(svc.price)}
                    </td>
                    <td className="px-4 py-3.5">
                      {svc.isActive !== false ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803d] bg-[#eef7f0] px-2 py-0.5 rounded-md border border-[#bbf7d0]">
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-xs font-medium text-muted bg-surface px-2 py-0.5 rounded-md border border-border">
                          Inactive
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleCategorySubmit}
            className="w-full max-w-md rounded-xl bg-card border border-border-strong p-6 popover-shadow space-y-4"
          >
            <h3 className="text-base font-semibold text-ink">
              {editingCategory ? 'Edit category' : 'Create category'}
            </h3>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Category name</label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Electrical services"
                className="h-10 w-full rounded-lg border border-border-strong px-3 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">URL slug</label>
              <input
                type="text"
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder="electrical-services"
                className="h-10 w-full rounded-lg border border-border-strong px-3 font-mono text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Description</label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Brief category description"
                className="w-full rounded-lg border border-border-strong p-3 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-lg border border-border-strong bg-surface px-4 text-xs font-medium text-ink hover:bg-canvas transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={modalSubmitting}
                className="h-9 rounded-lg bg-brand px-4 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-60 transition-colors duration-150"
              >
                {modalSubmitting ? 'Saving…' : editingCategory ? 'Save changes' : 'Create category'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
