import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './RegisterPage.css';

/* ── Force du mot de passe ── */
function getStrength(pwd) {
  if (!pwd) return { score: 0, label: '', color: '#eee' };
  let score = 0;
  if (pwd.length >= 8)           score++;
  if (/[A-Z]/.test(pwd))        score++;
  if (/[0-9]/.test(pwd))        score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const levels = [
    { label: '',       color: '#eee'     },
    { label: 'Faible', color: '#e74c3c' },
    { label: 'Moyen',  color: '#e67e22' },
    { label: 'Bon',    color: '#f1c40f' },
    { label: 'Fort',   color: '#27ae60' },
  ];
  return { score, ...levels[score] };
}

export default function RegisterPage() {
  const navigate = useNavigate();

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const strength = getStrength(password);

  const validate = () => {
    if (!name.trim())                 return 'Le nom est requis.';
    if (!email.trim())                return "L'adresse e-mail est requise.";
    if (!/\S+@\S+\.\S+/.test(email)) return 'Adresse e-mail invalide.';
    if (password.length < 8)          return 'Le mot de passe doit contenir au moins 8 caractères.';
    if (password !== confirm)          return 'Les mots de passe ne correspondent pas.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    try {
      await axios.post('/api/register', {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rp-wrapper">

      {/* ── Header ── */}
      <header className="rp-header">
        <div className="rp-header-inner">
          <div className="rp-header-left">
            <div className="rp-header-icon">&#128221;</div>
            <div className="rp-header-text">
              <p>Application de Notes</p>
              <p>Gestion personnelle s&#233;curis&#233;e</p>
            </div>
          </div>
          <div className="rp-header-badge">CPI2 &middot; 2025/2026</div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="rp-main">

        <div className="rp-brand">
          <div className="rp-brand-icon">&#10022;</div>
          <h1>Notes<span>.app</span></h1>
          <p>Créer votre compte</p>
        </div>

        <div className="rp-card">
          <div className="rp-card-header">
            <span>Inscription</span>
            <div className="rp-secure-badge">&#128274; S&#233;curis&#233;</div>
          </div>

          <div className="rp-form-body">
            {error && <div className="rp-error">&#9888; {error}</div>}

            {/* Nom */}
            <div className="rp-field">
              <label className="rp-label" htmlFor="rp-name">Nom complet</label>
              <input
                id="rp-name"
                className="rp-input"
                type="text"
                placeholder="Jean Dupont"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>

            {/* E-mail */}
            <div className="rp-field">
              <label className="rp-label" htmlFor="rp-email">Adresse e-mail</label>
              <input
                id="rp-email"
                className="rp-input"
                type="email"
                placeholder="nom@exemple.tn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            {/* Mot de passe */}
            <div className="rp-field">
              <label className="rp-label" htmlFor="rp-password">Mot de passe</label>
              <input
                id="rp-password"
                className="rp-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              {password && (
                <>
                  <div className="rp-strength">
                    <div
                      className="rp-strength-bar"
                      style={{ width: `${(strength.score / 4) * 100}%`, background: strength.color }}
                    />
                  </div>
                  <span className="rp-strength-label" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </>
              )}
            </div>

            {/* Confirmation */}
            <div className="rp-field">
              <label className="rp-label" htmlFor="rp-confirm">Confirmer le mot de passe</label>
              <input
                id="rp-confirm"
                className="rp-input"
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
              />
            </div>

            <button
              className="rp-btn-submit"
              type="button"
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading && <span className="rp-spinner" />}
              {loading ? 'Inscription...' : 'Créer le compte'}
            </button>
          </div>

          <div className="rp-card-footer">
            <span>D&#233;j&#224; un compte ?</span>
            <button className="rp-link" type="button" onClick={() => navigate('/login')}>
              Se connecter
            </button>
          </div>
        </div>

      </main>

      {/* ── Footer ── */}
      <footer className="rp-footer">
        <strong>Notes Personnelles</strong> &mdash; POWERED BY : IDI FIRAS &middot; CPI2 &middot; 2025/2026
      </footer>

    </div>
  );
}