import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { api, getImageUrls, getMediaUrl } from '@/lib/api';
import { AdminField, AdminNav, AdminSelectField, useAdminAuth } from '@/components/AdminLayout';

const EMPTY_FORM = {
  name: '',
  category_id: '',
  description: '',
  floor: '',
  unit_number: '',
  opening_hours: '',
  phone: '',
  is_featured: false,
  rating: 4.5,
  logo_url: '',
  cover_url: [],
};

export default function AdminTenants() {
  const { token, isSuperAdmin, logout } = useAdminAuth();
  const [tenants, setTenants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [tenantsRes, categoriesRes] = await Promise.all([
        api.getTenants({ limit: 100 }),
        api.getCategories(),
      ]);
      setTenants(tenantsRes.data || []);
      setCategories(categoriesRes || []);
    } catch (err) {
      setMessage(err.message || 'Failed to load tenants.');
    }
  }, []);

  useEffect(() => {
    if (token) loadData();
  }, [token, loadData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  // Uploads an image file to the backend and stores the returned URL on the form field
  const handleImageUpload = async (e, field) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      if (field === 'logo_url') {
        const data = await api.uploadImage(files[0], token);
        setForm((f) => ({ ...f, [field]: data.url }));
        return;
      }

      const results = await Promise.allSettled(files.map((file) => api.uploadImage(file, token)));
      const uploadedUrls = results
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value.url);
      if (uploadedUrls.length) {
        setForm((f) => ({ ...f, [field]: [...f[field], ...uploadedUrls] }));
      }
      const failedUploads = results.filter((result) => result.status === 'rejected');
      if (failedUploads.length) setMessage(failedUploads[0].reason.message || 'Some images failed to upload.');
    } catch (err) {
      setMessage(err.message || 'Upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!editingId && !isSuperAdmin) {
      setMessage('Only super_admin can create new tenants.');
      return;
    }

    try {
      const payload = { ...form, cover_url: JSON.stringify(form.cover_url) };
      if (editingId) {
        await api.updateTenant(editingId, payload, token);
        setMessage('Tenant updated.');
      } else {
        await api.createTenant(payload, token);
        setMessage('Tenant created.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      setFileInputKey((k) => k + 1);
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  };

  // Coalesce nullable database fields to empty strings so controlled React inputs stay valid
  const handleEdit = (t) => {
    setEditingId(t.id);
    setForm({
      name: t.name ?? '',
      category_id: t.category_id ?? '',
      description: t.description ?? '',
      floor: t.floor ?? '',
      unit_number: t.unit_number ?? '',
      opening_hours: t.opening_hours ?? '',
      phone: t.phone ?? '',
      is_featured: Boolean(t.is_featured),
      rating: t.rating ?? 4.5,
      logo_url: t.logo_url ?? '',
      cover_url: getImageUrls(t.cover_url),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) return;
    if (!confirm('Delete this tenant? This cannot be undone.')) return;
    try {
      await api.deleteTenant(id, token);
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!token) return null;

  return (
    <>
      <Head><title>Admin — Tenants</title></Head>
      <div className="min-h-screen bg-ivory dark:bg-night-bg">
        <AdminNav onLogout={logout} />

        <main className="mx-auto max-w-6xl px-6 py-10">
          {(isSuperAdmin || editingId) && (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">
                {editingId ? 'Edit Tenant' : 'Add New Tenant'}
              </h1>

              <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-xl2 border border-border p-6 dark:border-white/10 md:grid-cols-2">
                <AdminField label="Name" name="name" value={form.name} onChange={handleChange} required />
                <AdminSelectField
                  label="Category"
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  options={categories}
                  placeholder="Select category…"
                  required
                />
                <AdminField label="Floor" name="floor" value={form.floor} onChange={handleChange} placeholder="e.g. Ground Floor" />
                <AdminField label="Unit number" name="unit_number" value={form.unit_number} onChange={handleChange} placeholder="e.g. G-12" />
                <AdminField label="Opening hours" name="opening_hours" value={form.opening_hours} onChange={handleChange} placeholder="10:00 - 22:00 Daily" />
                <AdminField label="Phone" name="phone" value={form.phone} onChange={handleChange} />
                <AdminField label="Rating" name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={handleChange} />
                <label className="flex items-center gap-2 text-sm text-ink dark:text-night-ink">
                  <input type="checkbox" name="is_featured" checked={!!form.is_featured} onChange={handleChange} />
                  Featured tenant
                </label>

                <div className="md:col-span-2">
                  <label htmlFor="tenant-description" className="mb-1 block text-xs font-medium text-ink-soft">
                    Description
                  </label>
                  <textarea
                    id="tenant-description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
                  />
                </div>

                <div>
                  <label htmlFor="tenant-logo" className="mb-1 block text-xs font-medium text-ink-soft">Logo image</label>
                  <input
                    key={`logo-${fileInputKey}`}
                    id="tenant-logo"
                    name="logo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'logo_url')}
                    className="text-xs"
                  />
                  {form.logo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getMediaUrl(form.logo_url)}
                      alt="Logo preview"
                      className="mt-2 h-16 w-16 rounded-lg border border-border object-contain dark:border-white/10"
                    />
                  )}
                </div>
                <div>
                  <label htmlFor="tenant-cover" className="mb-1 block text-xs font-medium text-ink-soft">Cover photos</label>
                  <input
                    key={`cover-${fileInputKey}`}
                    id="tenant-cover"
                    name="cover"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'cover_url')}
                    className="text-xs"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.cover_url.map((url, index) => (
                      <div key={`${url}-${index}`} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={getMediaUrl(url)} alt={`Cover ${index + 1}`} className="h-16 w-28 rounded-lg border border-border object-cover dark:border-white/10" />
                        <button
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, cover_url: f.cover_url.filter((_, i) => i !== index) }))}
                          aria-label={`Remove cover photo ${index + 1}`}
                          className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-xs text-white"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 md:col-span-2">
                  <button type="submit" className="rounded-full bg-maroon px-6 py-2.5 text-sm font-medium text-white hover:bg-maroon-dark">
                    {editingId ? 'Save changes' : 'Create tenant'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => { setEditingId(null); setForm(EMPTY_FORM); setFileInputKey((k) => k + 1); }}
                      className="text-sm text-ink-soft hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                  {message && <span className="text-sm text-maroon">{message}</span>}
                </div>
              </form>
            </>
          )}

          {!isSuperAdmin && !editingId && message && (
            <p className="mb-4 text-sm text-maroon">{message}</p>
          )}

          <h2 className={`${isSuperAdmin || editingId ? 'mt-12' : ''} font-display text-2xl font-semibold text-ink dark:text-night-ink`}>
            All Tenants ({tenants.length})
          </h2>
          <div className="mt-4 overflow-x-auto rounded-xl2 border border-border dark:border-white/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-maroon-soft text-ink-soft dark:bg-white/5">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Floor</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id} className="border-t border-border dark:border-white/10">
                    <td className="px-4 py-3 font-medium text-ink dark:text-night-ink">{t.name}</td>
                    <td className="px-4 py-3 text-ink-soft">{t.category}</td>
                    <td className="px-4 py-3 text-ink-soft">{t.floor}</td>
                    <td className="px-4 py-3 text-ink-soft">★ {Number(t.rating || 0).toFixed(1)}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => handleEdit(t)} className="mr-3 text-maroon hover:underline">
                        Edit
                      </button>
                      {isSuperAdmin && (
                        <button type="button" onClick={() => handleDelete(t.id)} className="text-red-500 hover:underline">
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </>
  );
}
