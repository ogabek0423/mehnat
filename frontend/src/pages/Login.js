import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Kirish muvaffaqiyatsiz bo\'ldi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconWrap}>📉</div>
          <h1 style={styles.title}>Mehnat Bozori</h1>
          <p style={styles.sub}>Statistika axborot tizimi</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email manzil</label>
            <input
              type="email" name="email" required
              value={form.email} onChange={handleChange}
              style={styles.input} placeholder="admin@example.com"
              autoComplete="email"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Parol</label>
            <input
              type="password" name="password" required
              value={form.password} onChange={handleChange}
              style={styles.input} placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Kirilmoqda...' : 'Tizimga kirish'}
          </button>
        </form>

        <p style={styles.footer}>
          Hisobingiz yo'qmi?{' '}
          <Link to="/register" style={styles.link}>Ro'yxatdan o'ting</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', background: '#0d1b2a',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24,
    backgroundImage: 'radial-gradient(circle at 20% 50%, #1a3c5e22 0%, transparent 50%)',
  },
  card: {
    background: '#f5f0e8', borderRadius: 12,
    padding: '40px 36px', width: '100%', maxWidth: 420,
    boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
  },
  header: { textAlign: 'center', marginBottom: 28 },
  iconWrap: {
    width: 52, height: 52, background: '#c8401a', borderRadius: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, margin: '0 auto 12px',
  },
  title: {
    fontFamily: "'Georgia', serif", fontSize: 24, fontWeight: 700,
    color: '#0d1b2a', margin: 0,
  },
  sub: { fontSize: 12, color: '#888', marginTop: 4, fontFamily: 'monospace' },
  error: {
    background: '#fde8e0', border: '1px solid #c8401a',
    color: '#c8401a', borderRadius: 6, padding: '10px 14px',
    fontSize: 13, marginBottom: 16,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 11, fontWeight: 600, color: '#555', letterSpacing: '0.08em', textTransform: 'uppercase' },
  input: {
    padding: '10px 14px', border: '1.5px solid #d0c8bc',
    borderRadius: 6, fontSize: 14, background: '#fff',
    outline: 'none', fontFamily: 'inherit',
  },
  btn: {
    padding: '12px', background: '#c8401a', color: '#fff',
    border: 'none', borderRadius: 6, fontSize: 14, fontWeight: 700,
    cursor: 'pointer', marginTop: 4, letterSpacing: '0.04em',
  },
  footer: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#888' },
  link: { color: '#c8401a', fontWeight: 600, textDecoration: 'none' },
};
