import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { api, getMediaUrl } from '@/lib/api';
import { AdminField, AdminNav, AdminSelectField, useAdminAuth } from '@/components/AdminLayout';

const EMPTY_FORM = {
  title: '',
  tenant_id: '',
  discount: '',
  start_date: '',
  end_date: '',
  description: '',
  banner_url: [],
};

export default function AdminPromotions() {
  const { token, isSuperAdmin, logout } = useAdminAuth();
  const [promotions, setPromotions] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [promosRes, tenantsRes] = await Promise.all([
        api.getPromotions(),
        api.getTenants({ limit: 100 }),
      ]);
      setPromotions(promosRes || []);
      setTenants(tenantsRes.data || []);
    } catch (err) {
      setMessage(err.message || 'Failed to load promotions.');
    }
  }, []);

  useEffect(() => {
    if (token) loadData();
  }, [token, loadData]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const results = await Promise.allSettled(files.map((file) => api.uploadImage(file, token)));
      const uploadedUrls = results
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value.url);
      if (uploadedUrls.length) {
        setForm((f) => ({ ...f, banner_url: [...f.banner_url, ...uploadedUrls] }));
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
    if (!isSuperAdmin) {
      setMessage('Only super_admin can create new promotions.');
      return;
    }

    try {
      await api.createPromotion(
        {
          ...form,
          tenant_id: form.tenant_id ? Number(form.tenant_id) : null,
          banner_url: JSON.stringify(form.banner_url),
        },
        token
      );
      setMessage('Promotion created.');
      setForm(EMPTY_FORM);
      setFileInputKey((k) => k + 1);
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) return;
    if (!confirm('Delete this promotion?')) return;
    try {
      await api.deletePromotion(id, token);
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!token) return null;

  return (
    <>
      <Head><title>Admin — Promotions</title></Head>
      <div className="min-h-screen bg-ivory dark:bg-night-bg">
        <AdminNav onLogout={logout} />

        <main className="mx-auto max-w-4xl px-6 py-10">
          {isSuperAdmin && (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">
                Add New Promotion
              </h1>

              <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-xl2 border border-border p-6 dark:border-white/10 md:grid-cols-2">
                <AdminField label="Title" name="title" value={form.title} onChange={handleChange} required />
                <AdminSelectField
                  label="Tenant (optional)"
                  name="tenant_id"
                  value={form.tenant_id}
                  onChange={handleChange}
                  options={tenants}
                  placeholder="Mall-wide promotion"
                />
                <AdminField label="Discount badge" name="discount" value={form.discount} onChange={handleChange} placeholder="e.g. 20% OFF" />
                <div className="hidden md:block" />
                <AdminField label="Start date" name="start_date" type="date" value={form.start_date} onChange={handleChange} required />
                <AdminField label="End date" name="end_date" type="date" value={form.end_date} onChange={handleChange} required />

                <div className="md:col-span-2">
                  <label htmlFor="promo-description" className="mb-1 block text-xs font-medium text-ink-soft">
                    Description
                  </label>
                  <textarea
                    id="promo-description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="promo-banner" className="mb-1 block text-xs font-medium text-ink-soft">Banner photos (optional)</label>
                  <input
                    key={`promo-banner-${fileInputKey}`}
                    id="promo-banner"
                    name="banner"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="text-xs"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.banner_url.map((url, index) => (
                      <div key={`${url}-${index}`} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={getMediaUrl(url)} alt={`Banner ${index + 1}`} className="h-24 w-32 rounded-lg border border-border object-cover dark:border-white/10" />
                        <button
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, banner_url: f.banner_url.filter((_, i) => i !== index) }))}
                          aria-label={`Remove banner photo ${index + 1}`}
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
                    Create promotion
                  </button>
                  {message && <span className="text-sm text-maroon">{message}</span>}
                </div>
              </form>
            </>
          )}

          {!isSuperAdmin && message && (
            <p className="mb-4 text-sm text-maroon">{message}</p>
          )}

          <h2 className={`${isSuperAdmin ? 'mt-12' : ''} font-display text-2xl font-semibold text-ink dark:text-night-ink`}>
            All Promotions ({promotions.length})
          </h2>
          <div className="mt-4 space-y-3">
            {promotions.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl2 border border-border p-4 dark:border-white/10">
                <div>
                  <p className="font-medium text-ink dark:text-night-ink">
                    {p.title}{' '}
                    {p.discount && <span className="ml-2 rounded-full bg-gold-soft px-2 py-0.5 font-mono text-xs text-gold">{p.discount}</span>}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {p.tenant_name || 'Mall-wide'} · {new Date(p.start_date).toLocaleDateString()} — {new Date(p.end_date).toLocaleDateString()}
                  </p>
                </div>
                {isSuperAdmin && (
                  <button type="button" onClick={() => handleDelete(p.id)} className="text-sm text-red-500 hover:underline">
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}
