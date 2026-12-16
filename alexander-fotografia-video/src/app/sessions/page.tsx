'use client';

import { useSessions } from '@/hooks/useSessions';
import { useState } from 'react';
import Link from 'next/link';
import { updateSession } from '@/services/sessions';
export default function SessionsPage() {
  const { sessions, loading, addSession, refreshSessions } = useSessions();
  const [clientName, setClientName] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await addSession(clientName, date);
      setClientName('');
      setDate('');
    } catch {
      setError("No se pudo crear la sesión.");
    }
  };

  async function toggleGallery(sessionId: string, isPublic: boolean) {
    setError('');
    try {
      await updateSession(sessionId, { public: !isPublic });
      await refreshSessions();
    } catch {
      setError("No se pudo actualizar la visibilidad de la galería.");
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="eyebrow">Estudio · Administración</p>
          <h1 className="page-heading">Sesiones</h1>
          <p className="page-description">Crea colecciones para organizar y compartir fotos y videos con tus clientes.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="session-create-form">
        <label className="form-label">
          Nombre del cliente
          <input required maxLength={100} className="form-field" placeholder="Nombre completo" value={clientName} onChange={e => setClientName(e.target.value)} />
        </label>
        <label className="form-label">
          Fecha de la sesión
          <input required type="date" className="form-field" value={date} onChange={e => setDate(e.target.value)} />
        </label>
        <button className="primary-button" type="submit">Crear sesión</button>
      </form>

      {error && <p role="alert" className="status-message status-message-error">{error}</p>}
      <div className="sessions-list-heading">
        <h2>Colecciones</h2>
        <span>{sessions.length} {sessions.length === 1 ? "sesión" : "sesiones"}</span>
      </div>
      {loading ? (
        <p className="page-description" role="status">Cargando sesiones...</p>
      ) : (
        <ul className="admin-list">
          {sessions.map(s => (
            <li key={s.id} className="session-card">
              <div className="session-card-heading">
                <div>
                  <p className="eyebrow">{s.public ? "Galería compartida" : "Galería privada"}</p>
                  <h3>{s.clientName}</h3>
                  <p>{s.date}</p>
                </div>
                <span className={`slot-badge${s.public ? "" : " is-muted"}`}>{s.public ? "Pública" : "Privada"}</span>
              </div>
              <div className="session-card-actions">
                <Link href={`/gallery/${s.id}`} className="text-link">Administrar archivos <span aria-hidden="true">↗</span></Link>
                <button type="button" onClick={() => void toggleGallery(s.id, s.public)} className="text-link-button">
                  {s.public ? "Dejar de compartir" : "Compartir galería"}
                </button>
                {s.public && <Link href={`/catalog/${s.id}`} className="text-link" target="_blank">Ver galería pública ↗</Link>}
              </div>
            </li>
            
          ))}
          {!sessions.length && <li className="empty-state">Todavía no hay sesiones. Crea la primera colección con el formulario.</li>}
        </ul>
      )}

    </section>
  );
}
