import { useState } from 'react';
import Head from 'next/head';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { api } from '@/lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'loading', message: '' });
    try {
      const res = await api.submitContact(form);
      setStatus({ state: 'success', message: res.message });
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setStatus({ state: 'error', message: err.message || 'Something went wrong. Please try again.' });
    }
  };

  return (
    <>
      <Head><title>Contact & Location — MCP Mall</title></Head>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-14">
        <span className="font-mono text-xs uppercase tracking-widest text-maroon">Get in touch</span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink dark:text-night-ink">Contact & Location</h1>

        <div className="mt-10 grid gap-10 md:grid-cols-2">
          {/* Map + address */}
          <div>
            <div className="overflow-hidden rounded-xl2 border border-border dark:border-white/10">
              <iframe
                title="MCP Mall location"
                src="https://www.google.com/maps?q=Malang City Point, Jl. Terusan Dieng No. 32, Mall No.8A Lt. GS, Pisang Candi, Kec. Sukun, Kota Malang, Jawa Timur 65115,Indonesia&output=embed"
                width="100%"
                height="320"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="mt-6 space-y-3 text-sm text-ink-soft dark:text-night-ink/70">
              <p><span className="font-medium text-ink dark:text-night-ink">Address:</span> Malang City Point, Jl. Terusan Dieng No. 32, Mall No.8A, Pisang Candi, Kec. Sukun, Kota Malang, Jawa Timur 65115</p>
              <p>
                <span className="font-medium text-ink dark:text-night-ink">Phone:</span>{' '}
                <a href="tel:+6281230035761" className="text-maroon hover:underline">
                  +62 812-3003-5761 (Cinthya)
                </a>
              </p>
              <p>
                <span className="font-medium text-ink dark:text-night-ink">WhatsApp:</span>{' '}
                <a href="https://wa.me/6281230035761" target="_blank" rel="noreferrer" className="text-maroon hover:underline">
                  Chat with us
                </a>
              </p>
              <p><span className="font-medium text-ink dark:text-night-ink">Hours:</span> 10:00 – 22:00, Daily</p>
            </div>
          </div>

          {/* Contact form */}
          <form onSubmit={handleSubmit} className="space-y-4 rounded-xl2 border border-border p-6 dark:border-white/10">
            <Field label="Full name" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
            <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
            <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} />
            <div>
              <label htmlFor="contact-message" className="mb-1 block text-xs font-medium text-ink-soft dark:text-night-ink/60">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                value={form.message}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink
                           focus:border-maroon dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
              />
            </div>

            <button
              type="submit"
              disabled={status.state === 'loading'}
              className="w-full rounded-full bg-maroon px-6 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-maroon-dark disabled:opacity-60"
            >
              {status.state === 'loading' ? 'Sending…' : 'Send message'}
            </button>

            {status.state === 'success' && <p className="text-sm text-maroon">{status.message}</p>}
            {status.state === 'error' && <p className="text-sm text-red-500">{status.message}</p>}
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}

function Field({ label, name, value, onChange, type = 'text', autoComplete, required }) {
  const inputId = `contact-${name}`;
  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-xs font-medium text-ink-soft dark:text-night-ink/60">
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        name={name}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink
                   focus:border-maroon dark:border-white/10 dark:bg-night-surface dark:text-night-ink"
      />
    </div>
  );
}
