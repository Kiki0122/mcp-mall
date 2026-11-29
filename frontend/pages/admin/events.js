import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { api, getMediaUrl } from '@/lib/api';
import { AdminField, AdminNav, toLocalDatetimeInput, useAdminAuth } from '@/components/AdminLayout';

const EMPTY_FORM = {
  title: '',
  description: '',
  location: '',
  start_date: '',
  end_date: '',
  banner_url: '',
};

export default function AdminEvents() {
  const { token, isSuperAdmin, logout } = useAdminAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);

  const loadEvents = useCallback(async () => {
    try {
      const data = await api.getEvents();
      setEvents(data || []);
    } catch (err) {
      setMessage(err.message || 'Failed to load events.');
    }
  }, []);

  useEffect(() => {
    if (token) loadEvents();
  }, [token, loadEvents]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await api.uploadImage(file, token);
      setForm((f) => ({ ...f, banner_url: data.url }));
    } catch (err) {
      setMessage(err.message || 'Upload failed.');
    }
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
      setFileInputKey((k) => k + 1);
      loadEvents();
    } catch (err) {
      setMessage(err.message);
    }
  };

  // Coalesce nullable fields and format timestamps in local time for datetime-local inputs
  const handleEdit = (ev) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title ?? '',
      description: ev.description ?? '',
      location: ev.location ?? '',
      start_date: toLocalDatetimeInput(ev.start_date),
      end_date: toLocalDatetimeInput(ev.end_date),
      banner_url: ev.banner_url ?? '',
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
                <AdminField label="Title" name="title" value={form.title} onChange={handleChange} required />
                <AdminField label="Location" name="location" value={form.location} onChange={handleChange} placeholder="Center Court, Ground Floor" />
                <AdminField label="Start date & time" name="start_date" type="datetime-local" value={form.start_date} onChange={handleChange} required />
                <AdminField label="End date & time" name="end_date" type="datetime-local" value={form.end_date} onChange={handleChange} required />

                <div className="md:col-span-2">
                  <label htmlFor="event-description" className="mb-1 block text-xs font-medium text-ink-soft">
                    Description
                  </label>
                  <textarea
                    id="event-description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="event-banner" className="mb-1 block text-xs font-medium text-ink-soft">Banner image</label>
                  <input
                    key={`banner-${fileInputKey}`}
                    id="event-banner"
                    name="banner"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="text-xs"
                  />
                  {form.banner_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getMediaUrl(form.banner_url)}
                      alt="Banner preview"
                      className="mt-2 h-24 w-full max-w-xs rounded-lg border border-border object-cover dark:border-white/10"
                    />
                  )}
                </div>

                <div className="flex items-center gap-3 md:col-span-2">
                  <button type="submit" className="rounded-full bg-maroon px-6 py-2.5 text-sm font-medium text-white hover:bg-maroon-dark">
                    {editingId ? 'Save changes' : 'Create event'}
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
            All Events ({events.length})
          </h2>
          <div className="mt-4 space-y-3">
            {events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between rounded-xl2 border border-border p-4 dark:border-white/10">
                <div>
                  <p className="font-medium text-ink dark:text-night-ink">{ev.title}</p>
                  <p className="text-xs text-ink-soft">
                    {new Date(ev.start_date).toLocaleString()} — {new Date(ev.end_date).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-3 text-sm">
                  <button type="button" onClick={() => handleEdit(ev)} className="text-maroon hover:underline">
                    Edit
                  </button>
                  {isSuperAdmin && (
                    <button type="button" onClick={() => handleDelete(ev.id)} className="text-red-500 hover:underline">
                      Delete
                    </button>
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
