import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', full_name: '', password: '', password_confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirm) {
      setError('Parollar mos kelmaydi.');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/login', { state: { msg: 'Ro\'yxatdan o\'tdingiz. Iltimos, kiring.' } });
    } catch (err) {
      const errs = err.response?.data?.errors;
      if (errs) {
        setError(Object.values(errs).flat().join(' '));
      } else {
        setError(err.response?.data?.message || 'Xatolik yuz berdi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'full_name', label: 'To\'liq ism', type: 'text', placeholder: 'Alisher Navoiy' },
    { name: 'email', label: 'Email manzil', type: 'email', placeholder: 'email@example.com' },
    { name: 'password', label: 'Parol', type: 'password', placeholder: '••••••••' },
    { name: 'password_confirm', label: 'Parolni tasdiqlang', type: 'password', placeholder: '••••••••' },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconWrap}>📉</div>
          <h1 style={styles.title}>Ro'yxatdan o'tish</h1>
          <p style={styles.sub}>Mehnat bozori statistika tizimi</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {fields.map((f) => (
            <div key={f.name} style={styles.field}>
              <label style={styles.label}>{f.label}</label>
              <input
                type={f.type} name={f.name} required
                value={form[f.name]} onChange={handleChange}
                style={styles.input} placeholder={f.placeholder}
              />
            </div>
          ))}
          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Yuklanmoqda...' : 'Ro\'yxatdan o\'tish'}
          </button>
        </form>

        <p style={styles.footer}>
          Hisobingiz bormi?{' '}
          <Link to="/login" style={styles.link}>Kirish</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', background: '#0d1b2a',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
  },
  card: {
    background: '#f5f0e8', borderRadius: 12,
    padding: '40px 36px', width: '100%', maxWidth: 440,
    boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
  },
  header: { textAlign: 'center', marginBottom: 24 },
  iconWrap: {
    width: 52, height: 52, background: '#c8401a', borderRadius: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, margin: '0 auto 12px',
  },
  title: { fontFamily: "'Georgia', serif", fontSize: 22, fontWeight: 700, color: '#0d1b2a', margin: 0 },
  sub: { fontSize: 12, color: '#888', marginTop: 4, fontFamily: 'monospace' },
  error: {
    background: '#fde8e0', border: '1px solid #c8401a',
    color: '#c8401a', borderRadius: 6, padding: '10px 14px',
    fontSize: 13, marginBottom: 16,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: { fontSize: 11, fontWeight: 600, color: '#555', letterSpacing: '0.08em', textTransform: 'uppercase' },
  input: {
    padding: '10px 14px', border: '1.5px solid #d0c8bc',
    borderRadius: 6, fontSize: 14, background: '#fff',
    outline: 'none', fontFamily: 'inherit',
  },
  btn: {
    padding: '12px', background: '#1a6bc8', color: '#fff',
    border: 'none', borderRadius: 6, fontSize: 14, fontWeight: 700,
    cursor: 'pointer', marginTop: 4,
  },
  footer: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#888' },
  link: { color: '#c8401a', fontWeight: 600, textDecoration: 'none' },
};
