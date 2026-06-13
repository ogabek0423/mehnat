// src/pages/Profile.js

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';

export default function Profile() {
  const { user, fetchMe } = useAuth();

  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  });
  const [passForm, setPassForm] = useState({
    old_password: '',
    new_password: '',
    new_password_confirm: '',
  });

  const [profileMsg, setProfileMsg] = useState(null);
  const [passMsg, setPassMsg] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  // ── Profil yangilash ──
  const handleProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg(null);
    try {
      await api.patch('/auth/me/', profileForm);
      await fetchMe();
      setProfileMsg({ type: 'ok', text: 'Profil muvaffaqiyatli yangilandi.' });
    } catch (err) {
      const errs = err.response?.data?.errors;
      setProfileMsg({
        type: 'err',
        text: errs
          ? Object.values(errs).flat().join(' ')
          : err.response?.data?.message || 'Xatolik yuz berdi.',
      });
    } finally {
      setProfileLoading(false);
    }
  };

  // ── Parol o'zgartirish ──
  const handlePassword = async (e) => {
    e.preventDefault();
    if (passForm.new_password !== passForm.new_password_confirm) {
      setPassMsg({ type: 'err', text: 'Yangi parollar mos kelmaydi.' });
      return;
    }
    setPassLoading(true);
    setPassMsg(null);
    try {
      await api.post('/auth/change-password/', passForm);
      setPassForm({ old_password: '', new_password: '', new_password_confirm: '' });
      setPassMsg({ type: 'ok', text: 'Parol muvaffaqiyatli o\'zgartirildi.' });
    } catch (err) {
      const errs = err.response?.data?.errors;
      setPassMsg({
        type: 'err',
        text: errs
          ? Object.values(errs).flat().join(' ')
          : err.response?.data?.message || 'Xatolik yuz berdi.',
      });
    } finally {
      setPassLoading(false);
    }
  };

  const initials = user?.full_name
    ?.split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ── Avatar + umumiy ma'lumot ── */}
        <div style={s.heroCard}>
          <div style={s.avatar}>{initials}</div>
          <div>
            <div style={s.heroName}>{user?.full_name}</div>
            <div style={s.heroEmail}>{user?.email}</div>
            <div style={s.heroBadge}>
              {user?.is_admin ? '👑 Administrator' : '👁 Kuzatuvchi'}
            </div>
          </div>
          <div style={s.heroMeta}>
            <MetaItem label="A'zo bo'lgan sana"
              value={user?.created_at
                ? new Date(user.created_at).toLocaleDateString('uz-UZ')
                : '—'} />
            <MetaItem label="Rol" value={user?.role} />
          </div>
        </div>

        <div style={s.cols}>

          {/* ── Profil ma'lumotlari ── */}
          <div style={s.card}>
            <div style={s.cardHeader}>
              <span style={s.cardIcon}>👤</span>
              <span style={s.cardTitle}>Shaxsiy ma'lumotlar</span>
            </div>

            {profileMsg && <Msg data={profileMsg} />}

            <form onSubmit={handleProfile} style={s.form}>
              <Field
                label="To'liq ism"
                type="text"
                value={profileForm.full_name}
                onChange={v => setProfileForm(p => ({ ...p, full_name: v }))}
                placeholder="Alisher Navoiy"
                required
              />
              <Field
                label="Email manzil"
                type="email"
                value={profileForm.email}
                onChange={v => setProfileForm(p => ({ ...p, email: v }))}
                placeholder="email@example.com"
                required
              />
              <button
                type="submit"
                disabled={profileLoading}
                style={s.btnPrimary}
              >
                {profileLoading ? '⏳ Saqlanmoqda...' : '✓ Saqlash'}
              </button>
            </form>
          </div>

          {/* ── Parol o'zgartirish ── */}
          <div style={s.card}>
            <div style={s.cardHeader}>
              <span style={s.cardIcon}>🔒</span>
              <span style={s.cardTitle}>Parolni o'zgartirish</span>
            </div>

            {passMsg && <Msg data={passMsg} />}

            <form onSubmit={handlePassword} style={s.form}>
              <Field
                label="Joriy parol"
                type="password"
                value={passForm.old_password}
                onChange={v => setPassForm(p => ({ ...p, old_password: v }))}
                placeholder="••••••••"
                required
              />
              <Field
                label="Yangi parol"
                type="password"
                value={passForm.new_password}
                onChange={v => setPassForm(p => ({ ...p, new_password: v }))}
                placeholder="••••••••"
                hint="Kamida 8 ta belgi"
                required
              />
              <Field
                label="Yangi parolni tasdiqlang"
                type="password"
                value={passForm.new_password_confirm}
                onChange={v => setPassForm(p => ({ ...p, new_password_confirm: v }))}
                placeholder="••••••••"
                required
              />

              {/* Parol kuchi indikatori */}
              <PasswordStrength password={passForm.new_password} />

              <button
                type="submit"
                disabled={passLoading}
                style={s.btnDanger}
              >
                {passLoading ? '⏳ Yuklanmoqda...' : '🔑 Parolni o\'zgartirish'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

// ── Kichik komponentlar ───────────────────────

function Field({ label, type, value, onChange, placeholder, hint, required }) {
  return (
    <div style={s.field}>
      <label style={s.label}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        style={s.input}
      />
      {hint && <span style={s.hint}>{hint}</span>}
    </div>
  );
}

function Msg({ data }) {
  return (
    <div style={{
      ...s.msg,
      background: data.type === 'ok' ? '#e8f5ee' : '#fde8e0',
      borderColor: data.type === 'ok' ? '#1a7a4a' : '#c8401a',
      color: data.type === 'ok' ? '#1a7a4a' : '#c8401a',
    }}>
      {data.type === 'ok' ? '✓ ' : '✕ '}{data.text}
    </div>
  );
}

function MetaItem({ label, value }) {
  return (
    <div style={s.metaItem}>
      <span style={s.metaLabel}>{label}</span>
      <span style={s.metaVal}>{value}</span>
    </div>
  );
}

function PasswordStrength({ password }) {
  if (!password) return null;

  const checks = [
    { label: '8+ belgi', ok: password.length >= 8 },
    { label: 'Katta harf', ok: /[A-Z]/.test(password) },
    { label: 'Raqam', ok: /\d/.test(password) },
    { label: 'Belgi (!@#...)', ok: /[^a-zA-Z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#1a7a4a'];
  const labels = ['Juda zaif', 'Zaif', 'O\'rtacha', 'Kuchli'];

  return (
    <div style={s.strength}>
      <div style={s.strengthBar}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{
            ...s.strengthSeg,
            background: i < score ? colors[score - 1] : '#e8e0d4',
          }} />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
        {checks.map(c => (
          <span key={c.label} style={{
            fontSize: 10, fontFamily: 'monospace',
            color: c.ok ? '#1a7a4a' : '#bbb',
          }}>
            {c.ok ? '✓' : '○'} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────

const s = {
  page: {
    background: '#f5f0e8',
    minHeight: 'calc(100vh - 62px)',
    padding: '32px 24px 60px',
  },
  inner: { maxWidth: 900, margin: '0 auto' },

  // Hero
  heroCard: {
    background: '#0d1b2a',
    borderRadius: 10,
    padding: '28px 32px',
    display: 'flex',
    alignItems: 'center',
    gap: 24,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  avatar: {
    width: 72, height: 72, borderRadius: '50%',
    background: '#c8401a',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, fontWeight: 700, color: '#fff',
    flexShrink: 0,
    border: '3px solid #1a3c5e',
  },
  heroName: {
    fontSize: 20, fontWeight: 700, color: '#f5f0e8',
    fontFamily: "'Georgia', serif",
  },
  heroEmail: { fontSize: 12, color: '#888', marginTop: 3, fontFamily: 'monospace' },
  heroBadge: {
    display: 'inline-block',
    marginTop: 8, padding: '3px 10px',
    background: '#1a3c5e', borderRadius: 20,
    fontSize: 11, color: '#aaa', fontFamily: 'monospace',
  },
  heroMeta: {
    marginLeft: 'auto', display: 'flex', flexDirection: 'column', gap: 8,
  },
  metaItem: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end' },
  metaLabel: { fontSize: 9, color: '#555', fontFamily: 'monospace',
               textTransform: 'uppercase', letterSpacing: '0.1em' },
  metaVal: { fontSize: 12, color: '#aaa', fontFamily: 'monospace' },

  // Cards
  cols: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  card: {
    background: '#fff', border: '1px solid #e8e0d4',
    borderRadius: 8, padding: '22px 24px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    display: 'flex', flexDirection: 'column', gap: 16,
  },
  cardHeader: { display: 'flex', alignItems: 'center', gap: 8,
                paddingBottom: 12, borderBottom: '1px solid #f0ebe0' },
  cardIcon: { fontSize: 18 },
  cardTitle: { fontSize: 14, fontWeight: 700, color: '#0d1b2a' },

  // Form
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: {
    fontSize: 10, fontWeight: 600, color: '#888',
    letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'monospace',
  },
  input: {
    padding: '9px 12px', border: '1.5px solid #d0c8bc',
    borderRadius: 6, fontSize: 13, background: '#faf8f4',
    fontFamily: 'inherit', outline: 'none',
    transition: 'border-color 0.15s',
  },
  hint: { fontSize: 10, color: '#aaa', fontFamily: 'monospace' },

  // Buttons
  btnPrimary: {
    padding: '10px', background: '#1a6bc8', color: '#fff',
    border: 'none', borderRadius: 6, fontSize: 13,
    fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
    marginTop: 4,
  },
  btnDanger: {
    padding: '10px', background: '#c8401a', color: '#fff',
    border: 'none', borderRadius: 6, fontSize: 13,
    fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
    marginTop: 4,
  },

  // Msg
  msg: {
    border: '1px solid', borderRadius: 6,
    padding: '10px 14px', fontSize: 12, fontWeight: 500,
  },

  // Password strength
  strength: { marginTop: -4 },
  strengthBar: { display: 'flex', gap: 4 },
  strengthSeg: {
    flex: 1, height: 4, borderRadius: 2,
    transition: 'background 0.3s',
  },
};