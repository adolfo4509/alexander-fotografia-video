"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import { getPublicGalleryCover, getPublicSessions } from "@/services/catalog";
import { GalleryMedia } from "@/services/gallery";
import { Session } from "@/services/sessions";

export default function CatalogPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [previews, setPreviews] = useState<Record<string, GalleryMedia | undefined>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const publicSessions = await getPublicSessions();
        const coverEntries = await Promise.all(
          publicSessions.map(async (session) => {
            const cover = await getPublicGalleryCover(session.id);
            return [session.id, cover && (!cover.contentType || cover.contentType.startsWith("image/")) ? cover : undefined] as const;
          })
        );
        if (active) {
          setSessions(publicSessions);
          setPreviews(Object.fromEntries(coverEntries));
        }
      } catch {
        if (active) setError("No se pudieron cargar las galerías. Intenta de nuevo más tarde.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <header>
        <p className="eyebrow">Una colección de momentos</p>
        <h1 className="page-heading">Galerías</h1>
        <p className="page-description">Historias reales, reunidas en un solo lugar. Abre una colección para descubrirla.</p>
      </header>
      {loading && <p className="page-description" role="status">Cargando galerías...</p>}
      {error && <p role="alert" className="status-message status-message-error">{error}</p>}
      {!loading && !error && sessions.length === 0 && (
        <p className="empty-state">Aún no hay galerías públicas disponibles.</p>
      )}
      <div className="portfolio-grid">
        {sessions.map((session, index) => {
          const cover = previews[session.id];
          return (
            <Link key={session.id} href={`/catalog/${session.id}`} className="portfolio-card">
              <div className="portfolio-cover">
                {cover && (
                  <Image
                    unoptimized
                    src={cover.url}
                    alt=""
                    fill
                    sizes="(max-width: 700px) 90vw, (max-width: 1000px) 45vw, 30vw"
                    className="portfolio-cover-image"
                  />
                )}
                <span className="portfolio-card-index">{String(index + 1).padStart(2, "0")} / COLECCIÓN</span>
              </div>
              <div className="portfolio-card-content">
                <h2>{session.clientName}</h2>
                <p>{session.date}</p>
                <span className="portfolio-card-link">Descubrir la historia <span aria-hidden="true">↗</span></span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
