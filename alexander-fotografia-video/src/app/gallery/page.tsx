"use client";

import Link from "next/link";
import { useSessions } from "@/hooks/useSessions";

export default function GalleryPage() {
  const { sessions, loading } = useSessions();

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="eyebrow">Estudio · Administración</p>
          <h1 className="page-heading">Administrar galerías</h1>
          <p className="page-description">Elige una sesión para subir o eliminar fotos y videos.</p>
        </div>
      </header>
      {loading ? <p className="page-description" role="status">Cargando sesiones...</p> : (
        <ul className="admin-list">
          {sessions.map((session) => (
            <li key={session.id} className="session-card session-picker-card">
              <div>
                <h2>{session.clientName}</h2>
                <p>{session.date}</p>
              </div>
              <Link href={`/gallery/${session.id}`} className="secondary-button">Abrir galería</Link>
            </li>
          ))}
          {sessions.length === 0 && <li className="empty-state">Crea una sesión antes de administrar su galería.</li>}
        </ul>
      )}
    </section>
  );
}