"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getPublicGallery } from "@/services/catalog";
import { GalleryMedia } from "@/services/gallery";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function PublicGallery() {
  const { id } = useParams<{ id: string }>();
  const [photos, setPhotos] = useState<GalleryMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublicGallery(id)
      .then(setPhotos)
      .catch(() => setPhotos([]))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <section>
      <header className="album-header">
        <div>
          <p className="eyebrow">Galería compartida</p>
          <h1 className="page-heading">Una historia en imágenes</h1>
          <p className="page-description">Fotografías y videos seleccionados para volver a este momento.</p>
        </div>
        <Link href="/catalog" className="secondary-button">Todas las galerías</Link>
      </header>

      <div className="album-grid">
        {photos.map((photo, i) => (
          <article key={photo.id} className="album-item">
            {photo.contentType?.startsWith("video/") ? (
              <video src={photo.url} controls preload="metadata" aria-label={photo.name || `Video ${i + 1}`} />
            ) : (
              <Image unoptimized src={photo.url} alt={photo.name || `Fotografía ${i + 1}`} width={1000} height={1400} />
            )}
          </article>
        ))}
      </div>
      {loading && <p className="page-description" role="status">Preparando la galería...</p>}
      {!loading && photos.length === 0 && <p className="empty-state">Esta galería no existe o aún no ha sido compartida.</p>}
    </section>
  );
}
