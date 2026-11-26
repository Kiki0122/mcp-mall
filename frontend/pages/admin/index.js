import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import API_URL, { api, getMediaUrl } from '@/lib/api';

const EMPTY_FORM = {
  name: '', category_id: '', description: '', floor: '', unit_number: '',
  opening_hours: '', phone: '', is_featured: false, rating: 4.5, logo_url: '', cover_url: '',
};

export default function AdminTenants() {
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const isSuperAdmin = admin?.role === 'super_admin';

  // Guard: require a logged-in admin
  useEffect(() => {
    const t = window.localStorage.getItem('mcp-mall-token');
    if (!t) { router.replace('/admin/login'); return; }
    try {
      const storedAdmin = window.localStorage.getItem('mcp-mall-admin');
      setAdmin(storedAdmin ? JSON.parse(storedAdmin) : null);
    } catch {
      setAdmin(null);
    }
    setToken(t);
  }, [router]);

  const loadData = async () => {
    const [tenantsRes, categoriesRes] = await Promise.all([
      api.getTenants({ limit: 100 }),
      api.getCategories(),
    ]);
    setTenants(tenantsRes.data);
    setCategories(categoriesRes);
  };

  useEffect(() => { if (token) loadData(); }, [token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  // Uploads an image file to the backend and stores the returned URL on the form field
  const handleImageUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.append('image', file);
    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
    const data = await res.json();
    if (res.ok) setForm((f) => ({ ...f, [field]: data.url }));
    else setMessage(data.error || 'Upload failed.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!editingId && !isSuperAdmin) {
      setMessage('Only super_admin can create new tenants.');
      return;
    }
    try {
      if (editingId) {
        await api.updateTenant(editingId, form, token);
        setMessage('Tenant updated.');
      } else {
        await api.createTenant(form, token);
        setMessage('Tenant created.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleEdit = (t) => {
    setEditingId(t.id);
    setForm({ ...EMPTY_FORM, ...t, category_id: t.category_id || '' });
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

  const logout = () => {
    window.localStorage.removeItem('mcp-mall-token');
    window.localStorage.removeItem('mcp-mall-admin');
    router.push('/admin/login');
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
                <TextField label="Name" name="name" value={form.name} onChange={handleChange} required />
                <SelectField label="Category" name="category_id" value={form.category_id} onChange={handleChange} options={categories} required />
                <TextField label="Floor" name="floor" value={form.floor} onChange={handleChange} placeholder="e.g. Ground Floor" />
                <TextField label="Unit number" name="unit_number" value={form.unit_number} onChange={handleChange} placeholder="e.g. G-12" />
                <TextField label="Opening hours" name="opening_hours" value={form.opening_hours} onChange={handleChange} placeholder="10:00 - 22:00 Daily" />
                <TextField label="Phone" name="phone" value={form.phone} onChange={handleChange} />
                <TextField label="Rating" name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={handleChange} />
                <label className="flex items-center gap-2 text-sm text-ink dark:text-night-ink">
                  <input type="checkbox" name="is_featured" checked={!!form.is_featured} onChange={handleChange} />
                  Featured tenant
                </label>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-ink-soft">Description</label>
                  <textarea
                    name="description" rows={3} value={form.description} onChange={handleChange}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-soft">Logo image</label>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logo_url')} className="text-xs" />
                  {form.logo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getMediaUrl(form.logo_url)} alt="Logo preview" className="mt-2 h-16 w-16 rounded-lg object-contain border border-border dark:border-white/10" />
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-soft">Cover image</label>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'cover_url')} className="text-xs" />
                  {form.cover_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getMediaUrl(form.cover_url)} alt="Cover preview" className="mt-2 h-16 w-28 rounded-lg object-cover border border-border dark:border-white/10" />
                  )}
                </div>

                <div className="md:col-span-2 flex items-center gap-3">
                  <button type="submit" className="rounded-full bg-maroon px-6 py-2.5 text-sm font-medium text-white hover:bg-maroon-dark">
                    {editingId ? 'Save changes' : 'Create tenant'}
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }} className="text-sm text-ink-soft hover:underline">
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
                    <td className="px-4 py-3 text-ink-soft">★ {Number(t.rating).toFixed(1)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleEdit(t)} className="mr-3 text-maroon hover:underline">Edit</button>
                      {isSuperAdmin && (
                        <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:underline">Delete</button>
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

export function AdminNav({ onLogout }) {
  return (
    <header className="border-b border-border bg-surface dark:border-white/10 dark:bg-night-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <p className="font-display font-semibold text-ink dark:text-night-ink">MCP Mall Admin</p>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/admin" className="text-ink-soft hover:text-maroon">Tenants</Link>
          <Link href="/admin/events" className="text-ink-soft hover:text-maroon">Events</Link>
          <Link href="/" className="text-ink-soft hover:text-maroon">View site</Link>
          <button onClick={onLogout} className="text-red-500 hover:underline">Log out</button>
        </nav>
      </div>
    </header>
  );
}

function TextField({ label, ...props }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-soft">{label}</label>
      <input {...props} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink" />
    </div>
  );
}

function SelectField({ label, options, ...props }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-soft">{label}</label>
      <select {...props} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink">
        <option value="">Select category…</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </div>
  );
}
