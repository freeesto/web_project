import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './NotesPage.css';

const PRIORITIES  = ['basse', 'moyenne', 'haute'];
const MAX_CONTENT = 500;

/* ════════════════════════════════════════
   Instance Axios — token automatique
   ════════════════════════════════════════ */
const api = axios.create();

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* ════════════════════════════════════════
   Toast container
   ════════════════════════════════════════ */
function ToastContainer({ toasts }) {
  return (
    <div className="np-toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`np-toast ${t.type} ${t.hiding ? 'hide' : ''}`}>
          {t.type === 'success' ? '✓' : '✗'} {t.message}
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════
   Note card
   ════════════════════════════════════════ */
function NoteCard({ note, onEdit, onDelete, index }) {
  const date = new Date(note.updated_at || note.created_at).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
  return (
    <div
      className={`np-note-card priority-${note.priority}`}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="np-note-body">
        <div className="np-note-title">{note.title}</div>
        {note.content
          ? <div className="np-note-content">{note.content}</div>
          : <div className="np-note-content np-note-content-empty">Aucun contenu</div>
        }
      </div>
      <div className="np-note-footer">
        <span className={`np-badge ${note.priority}`}>
          {note.priority === 'basse'   && '● '}
          {note.priority === 'moyenne' && '▲ '}
          {note.priority === 'haute'   && '■ '}
          {note.priority.charAt(0).toUpperCase() + note.priority.slice(1)}
        </span>
        <span className="np-note-date">{date}</span>
        <div className="np-note-actions">
          <button className="np-btn-edit"   type="button" title="Modifier"   onClick={() => onEdit(note)}>&#9998;</button>
          <button className="np-btn-delete" type="button" title="Supprimer"  onClick={() => onDelete(note)}>&#128465;</button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   Form panel (create / edit)
   ════════════════════════════════════════ */
function FormPanel({ editing, onClose, onSaved, addToast }) {
  const [title,    setTitle]    = useState(editing?.title    ?? '');
  const [content,  setContent]  = useState(editing?.content  ?? '');
  const [priority, setPriority] = useState(editing?.priority ?? 'basse');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSave = async () => {
    setError('');
    if (!title.trim()) { setError('Le titre est requis.'); return; }
    if (content.length > MAX_CONTENT) {
      setError(`Contenu trop long (max ${MAX_CONTENT} caractères).`); return;
    }
    setLoading(true);
    try {
      const payload = { title: title.trim(), content, priority };
      const { data } = editing
        ? await api.put(`/api/notes/${editing.id}`, payload)
        : await api.post('/api/notes', payload);
      addToast(editing ? 'Note modifiée avec succès.' : 'Note créée avec succès.', 'success');
      onSaved(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="np-form-panel">
      <div className="np-form-header">
        <span>{editing ? 'Modifier la note' : 'Nouvelle note'}</span>
        <button className="np-form-close" type="button" onClick={onClose}>&#215;</button>
      </div>
      <div className="np-form-body">
        {error && (
          <div className="np-error" style={{ marginBottom: 16 }}>&#9888; {error}</div>
        )}

        <div className="np-field">
          <label className="np-label" htmlFor="np-title">Titre</label>
          <input
            id="np-title"
            className="np-input"
            type="text"
            placeholder="Titre de la note"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
          />
        </div>

        <div className="np-field">
          <label className="np-label" htmlFor="np-content">Contenu</label>
          <textarea
            id="np-content"
            className="np-textarea"
            placeholder="Rédigez votre note ici…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className={`np-char-count ${content.length > MAX_CONTENT ? 'over' : ''}`}>
            {content.length} / {MAX_CONTENT}
          </div>
        </div>

        <div className="np-field">
          <label className="np-label" htmlFor="np-priority">Priorité</label>
          <select
            id="np-priority"
            className="np-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="np-form-actions">
          <button
            className="np-btn-save"
            type="button"
            disabled={loading}
            onClick={handleSave}
          >
            {loading && <span className="np-spinner" />}
            {loading ? 'Sauvegarde...' : editing ? 'Mettre à jour' : 'Créer la note'}
          </button>
          <button className="np-btn-cancel" type="button" onClick={onClose}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   Confirm delete modal
   ════════════════════════════════════════ */
function ConfirmModal({ note, onConfirm, onCancel, loading }) {
  return (
    <div className="np-overlay" onClick={onCancel}>
      <div className="np-modal" onClick={(e) => e.stopPropagation()}>
        <div className="np-modal-header">
          <h3>Confirmer la suppression</h3>
        </div>
        <div className="np-modal-body">
          <p>
            Voulez-vous vraiment supprimer la note{' '}
            <strong>« {note.title} »</strong> ?{' '}
            Cette action est irréversible.
          </p>
          <div className="np-modal-actions">
            <button className="np-btn-cancel-modal" type="button" onClick={onCancel}>
              Annuler
            </button>
            <button
              className="np-btn-confirm-del"
              type="button"
              disabled={loading}
              onClick={onConfirm}
            >
              {loading ? 'Suppression...' : 'Supprimer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   Skeleton loader
   ════════════════════════════════════════ */
function Skeletons() {
  return (
    <div className="np-skeleton-grid">
      {[1, 2, 3].map((i) => (
        <div key={i} className="np-skeleton">
          <div className="np-skeleton-line" style={{ height: 18, width: '60%' }} />
          <div className="np-skeleton-line" style={{ height: 12, width: '90%' }} />
          <div className="np-skeleton-line" style={{ height: 12, width: '75%' }} />
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════
   Page principale
   ════════════════════════════════════════ */
export default function NotesPage() {
  const navigate = useNavigate();

  const [notes,      setNotes]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showForm,   setShowForm]   = useState(false);
  const [editing,    setEditing]    = useState(null);
  const [toDelete,   setToDelete]   = useState(null);
  const [delLoading, setDelLoading] = useState(false);
  const [search,     setSearch]     = useState('');
  const [filterPrio, setFilterPrio] = useState('all');
  const [toasts,     setToasts]     = useState([]);

  const user = (() => {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  })();

  /* ── Toast helper ── */
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type, hiding: false }]);
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, hiding: true } : t)));
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 350);
    }, 3000);
  }, []);

  /* ── Logout ── */
  const handleLogout = useCallback(async () => {
    try {
      await api.post('/api/logout');
    } catch { /* silencieux */ }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  /* ── Fetch notes ── */
  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/notes');
      setNotes(Array.isArray(data) ? data : (data.data ?? []));
    } catch (err) {
      if (err.response?.status === 401) { handleLogout(); return; }
      addToast('Impossible de charger les notes.', 'error');
    } finally {
      setLoading(false);
    }
  }, [handleLogout, addToast]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  /* ── Après sauvegarde ── */
  const handleSaved = (savedNote) => {
    setNotes((prev) => {
      const idx = prev.findIndex((n) => n.id === savedNote.id);
      return idx >= 0
        ? prev.map((n) => (n.id === savedNote.id ? savedNote : n))
        : [savedNote, ...prev];
    });
    setShowForm(false);
    setEditing(null);
  };

  /* ── Supprimer ── */
  const handleDelete = async () => {
    if (!toDelete) return;
    setDelLoading(true);
    try {
      await api.delete(`/api/notes/${toDelete.id}`);
      setNotes((prev) => prev.filter((n) => n.id !== toDelete.id));
      addToast('Note supprimée.', 'success');
      setToDelete(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Erreur lors de la suppression.', 'error');
    } finally {
      setDelLoading(false);
    }
  };

  /* ── Filtres ── */
  const filtered = notes
    .filter((n) => filterPrio === 'all' || n.priority === filterPrio)
    .filter((n) =>
      !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      (n.content && n.content.toLowerCase().includes(search.toLowerCase()))
    );

  /* ════════════════════ RENDER ════════════════════ */
  return (
    <div className="np-wrapper">

      {/* ── Header ── */}
      <header className="np-header">
        <div className="np-header-inner">
          <div className="np-header-left">
            <div className="np-header-icon">&#128221;</div>
            <div className="np-header-text">
              <p>Application de Notes</p>
              <p>Gestion personnelle s&#233;curis&#233;e</p>
            </div>
          </div>
          <button className="np-logout-btn" type="button" onClick={handleLogout}>
            <span className="np-logout-icon">&#9211;</span>
            D&#233;connexion
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="np-main">

        {/* Brand */}
        <div className="np-brand">
          <h1>Notes<span>.app</span></h1>
          <p>Votre espace personnel</p>
        </div>

        {/* User box */}
        <div className="np-user-box">
          <div className="np-user-box-inner">
            <div>
              <div className="np-user-name">
                Bienvenue, <span>{user?.name ?? 'Utilisateur'}</span>
              </div>
              <div className="np-user-email">{user?.email ?? ''}</div>
            </div>
            <div className="np-note-count">
              <span className="np-note-count-num">{notes.length}</span>
              <span className="np-note-count-label">Note{notes.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Formulaire slide-down */}
        {showForm && (
          <FormPanel
            editing={editing}
            onClose={() => { setShowForm(false); setEditing(null); }}
            onSaved={handleSaved}
            addToast={addToast}
          />
        )}

        {/* Toolbar */}
        <div className="np-toolbar">
          <div className="np-toolbar-left">
            {!showForm && (
              <button
                className="np-btn-add"
                type="button"
                onClick={() => { setEditing(null); setShowForm(true); }}
              >
                + Nouvelle note
              </button>
            )}
            <div className="np-filter-wrap">
              <select
                className="np-filter"
                value={filterPrio}
                onChange={(e) => setFilterPrio(e.target.value)}
              >
                <option value="all">Toutes les priorit&#233;s</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="np-search-wrap">
            <span className="np-search-icon">&#128269;</span>
            <input
              className="np-search"
              type="search"
              placeholder="Rechercher&#8230;"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Grille */}
        {loading ? (
          <Skeletons />
        ) : (
          <div className="np-notes-grid">
            {filtered.length === 0 ? (
              <div className="np-empty">
                <div className="np-empty-icon">&#128221;</div>
                <p>
                  {search || filterPrio !== 'all'
                    ? 'Aucune note ne correspond à vos critères.'
                    : "Vous n'avez pas encore de notes."}
                </p>
                {!search && filterPrio === 'all' && (
                  <p className="np-empty-hint">
                    Cliquez sur «&#8201;Nouvelle note&#8201;» pour commencer.
                  </p>
                )}
              </div>
            ) : (
              filtered.map((note, i) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  index={i}
                  onEdit={(n) => {
                    setEditing(n);
                    setShowForm(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onDelete={(n) => setToDelete(n)}
                />
              ))
            )}
          </div>
        )}

      </main>

      {/* ── Footer ── */}
      <footer className="np-footer">
         <strong>Notes Personnelles</strong> &mdash; POWERED BY : IDI FIRAS &middot; CPI2 &middot; 2025/2026
      </footer>

      {/* ── Modal suppression ── */}
      {toDelete && (
        <ConfirmModal
          note={toDelete}
          loading={delLoading}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}

      {/* ── Toasts ── */}
      <ToastContainer toasts={toasts} />

    </div>
  );
}