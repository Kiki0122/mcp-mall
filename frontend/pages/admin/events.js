import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import API_URL, { api, getMediaUrl } from '@/lib/api';
import { AdminNav } from './index';

const EMPTY_FORM = { title: '', description: '', location: '', start_date: '', end_date: '', banner_url: '' };

export default function AdminEvents() {
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const isSuperAdmin = admin?.role === 'super_admin';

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

  const loadEvents = async () => setEvents(await api.getEvents());
  useEffect(() => { if (token) loadEvents(); }, [token]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.append('image', file);
    const res = await fetch(`${API_URL}/upload`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body });
    const data = await res.json();
    if (res.ok) setForm((f) => ({ ...f, banner_url: data.url }));
    else setMessage(data.error || 'Upload failed.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!editingId && !isSuperAdmin) {
      setMessage('Only super_admin can create new events.');
      return;
    }
    try {
      if (editingId) {
        await api.updateEvent(editingId, form, token);
        setMessage('Event updated.');
      } else {
        await api.createEvent(form, token);
        setMessage('Event created.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadEvents();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleEdit = (ev) => {
    setEditingId(ev.id);
    setForm({
      ...EMPTY_FORM,
      ...ev,
      start_date: ev.start_date?.slice(0, 16),
      end_date: ev.end_date?.slice(0, 16),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!isSuperAdmin) return;
    if (!confirm('Delete this event?')) return;
    try {
      await api.deleteEvent(id, token);
      loadEvents();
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
      <Head><title>Admin — Events</title></Head>
      <div className="min-h-screen bg-ivory dark:bg-night-bg">
        <AdminNav onLogout={logout} />

        <main className="mx-auto max-w-4xl px-6 py-10">
          {(isSuperAdmin || editingId) && (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink dark:text-night-ink">
                {editingId ? 'Edit Event' : 'Add New Event'}
              </h1>

              <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-xl2 border border-border p-6 dark:border-white/10 md:grid-cols-2">
                <Field label="Title" name="title" value={form.title} onChange={handleChange} required />
                <Field label="Location" name="location" value={form.location} onChange={handleChange} placeholder="Center Court, Ground Floor" />
                <Field label="Start date & time" name="start_date" type="datetime-local" value={form.start_date} onChange={handleChange} required />
                <Field label="End date & time" name="end_date" type="datetime-local" value={form.end_date} onChange={handleChange} required />

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-ink-soft">Description</label>
                  <textarea name="description" rows={3} value={form.description} onChange={handleChange}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink" />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-ink-soft">Banner image</label>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs" />
                  {form.banner_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getMediaUrl(form.banner_url)} alt="Banner preview" className="mt-2 h-24 w-full max-w-xs rounded-lg object-cover border border-border dark:border-white/10" />
                  )}
                </div>

                <div className="md:col-span-2 flex items-center gap-3">
                  <button type="submit" className="rounded-full bg-maroon px-6 py-2.5 text-sm font-medium text-white hover:bg-maroon-dark">
                    {editingId ? 'Save changes' : 'Create event'}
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
            All Events ({events.length})
          </h2>
          <div className="mt-4 space-y-3">
            {events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between rounded-xl2 border border-border p-4 dark:border-white/10">
                <div>
                  <p className="font-medium text-ink dark:text-night-ink">{ev.title}</p>
                  <p className="text-xs text-ink-soft">{new Date(ev.start_date).toLocaleString()} — {new Date(ev.end_date).toLocaleString()}</p>
                </div>
                <div className="flex gap-3 text-sm">
                  <button onClick={() => handleEdit(ev)} className="text-maroon hover:underline">Edit</button>
                  {isSuperAdmin && (
                    <button onClick={() => handleDelete(ev.id)} className="text-red-500 hover:underline">Delete</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-soft">{label}</label>
      <input {...props} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink" />
    </div>
  );
}
