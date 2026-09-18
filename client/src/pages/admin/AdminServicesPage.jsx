import { useEffect, useState } from 'react';
import { Layers, Plus, Search, Edit2, Trash2, CheckCircle2, AlertCircle, RefreshCw, FolderPlus } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/format';

export default function AdminServicesPage() {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('CATEGORIES'); // 'CATEGORIES' | 'SERVICES'

  // Modal State for Category creation / editing
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('');
  const [modalSubmitting, setModalSubmitting] = useState(false);

  // Search & Filters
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

  const filteredCategories = safeCategories.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.description?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredServices = safeServices.filter((s) =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.provider?.businessName?.toLowerCase().includes(search.toLowerCase()) ||
    s.category?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Layers className="h-6 w-6 text-brand" /> Marketplace Services & Categories
          </h1>
          <p className="text-sm text-muted mt-1">
            Manage service category taxonomies, icons, and inspect provider listings across Nepal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted hover:text-ink hover:bg-surface transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand/90 transition-all shadow-xs"
          >
            <Plus className="h-4 w-4" /> Add New Category
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          {error}
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex border-b border-transparent gap-2">
          <button
            onClick={() => setActiveTab('CATEGORIES')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'CATEGORIES'
                ? 'bg-brand text-white'
                : 'bg-card text-muted hover:text-ink border border-border'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            onClick={() => setActiveTab('SERVICES')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'SERVICES'
                ? 'bg-brand text-white'
                : 'bg-card text-muted hover:text-ink border border-border'
            }`}
          >
            Service Listings ({services.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTab.toLowerCase()}…`}
            className="w-full rounded-lg border border-border bg-card py-1.5 pl-9 pr-4 text-xs text-ink focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      ) : activeTab === 'CATEGORIES' ? (
        /* Categories Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-border bg-card p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand px-2 py-0.5 rounded-md bg-brand/10">
                    {cat.slug}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(cat)}
                      className="p-1 rounded-md text-muted hover:text-ink hover:bg-surface"
                      title="Edit Category"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-1 rounded-md text-muted hover:text-red-600 hover:bg-red-50"
                      title="Delete Category"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-ink text-base">{cat.name}</h3>
                <p className="text-xs text-muted line-clamp-2">{cat.description || 'No description provided.'}</p>
              </div>

              <div className="border-t border-border pt-3 flex items-center justify-between text-xs text-muted">
                <span>Services offering:</span>
                <span className="font-bold text-ink">{cat._count?.services || 0} services</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Services List Table */
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface text-muted uppercase text-[10px] font-bold border-b border-border">
                <tr>
                  <th className="px-5 py-3">Service Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Base Price</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredServices.map((svc) => (
                  <tr key={svc.id} className="hover:bg-surface/50 transition-colors">
                    <td className="px-5 py-3 font-semibold text-ink">{svc.name}</td>
                    <td className="px-4 py-3 text-muted">{svc.category?.name || 'Uncategorized'}</td>
                    <td className="px-4 py-3 font-medium text-ink">{svc.provider?.businessName || '—'}</td>
                    <td className="px-4 py-3 font-bold text-brand">{formatPrice(svc.price)}</td>
                    <td className="px-4 py-3">
                      {svc.isActive !== false ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200">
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

      {/* Category Creation / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCategorySubmit}
            className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl space-y-4"
          >
            <h3 className="text-lg font-bold text-ink">
              {editingCategory ? 'Edit Category' : 'Create New Category'}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Category Name</label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Electrical Services"
                className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">URL Slug</label>
              <input
                type="text"
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder="e.g. electrical-services"
                className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Description</label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Brief category description..."
                className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-ink hover:bg-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={modalSubmitting}
                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand/90 disabled:opacity-60"
              >
                {modalSubmitting ? 'Saving…' : editingCategory ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
