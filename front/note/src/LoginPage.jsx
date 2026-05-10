import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post('/api/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/notes');
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lp-wrapper">

      {/* ── Header ── */}
      <header className="lp-header">
        <div className="lp-header-inner">
          <div className="lp-header-left">
            <div className="lp-header-icon">&#128221;</div>
            <div className="lp-header-text">
              <p>Application de Notes</p>
              <p>Gestion personnelle s&#233;curis&#233;e</p>
            </div>
          </div>
          <div className="lp-header-badge">CPI2 &middot; 2025/2026</div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="lp-main">

        <div className="lp-brand">
          <div className="lp-brand-icon">&#10022;</div>
          <h1>Notes<span>.app</span></h1>
          <p>Gestion de notes personnelles</p>
        </div>

        <div className="lp-card">
          <div className="lp-card-header">
            <span>Connexion s&#233;curis&#233;e</span>
            <div className="lp-secure-badge">&#128274; Sanctum</div>
          </div>

          <div className="lp-form-body">
            {error && <div className="lp-error">&#9888; {error}</div>}

            <div className="lp-field">
              <label className="lp-label" htmlFor="lp-email">Adresse e-mail</label>
              <input
                id="lp-email"
                className="lp-input"
                type="email"
                placeholder="nom@exemple.tn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="lp-field">
              <label className="lp-label" htmlFor="lp-password">Mot de passe</label>
              <input
                id="lp-password"
                className="lp-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
              />
            </div>

            <button
              className="lp-btn-submit"
              type="button"
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading && <span className="lp-spinner" />}
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </div>

          <div className="lp-card-footer">
            <span>Pas encore de compte ?</span>
            <button className="lp-link" type="button" onClick={() => navigate('/register')}>
              Cr&#233;er un compte
            </button>
          </div>
        </div>

      </main>

      {/* ── Footer ── */}
      <footer className="lp-footer">
         <strong>Notes Personnelles</strong> &mdash; POWERED BY : IDI FIRAS &middot; CPI2 &middot; 2025/2026
      </footer>

    </div>
  );
}