"use client";

import { useState, useEffect } from "react";
import { uploadMedia } from "@/services/photos";
import { savePhotoUrl, getPhotos, deletePhoto } from "@/services/gallery";
import Link from "next/link";
import Image from "next/image";

export default function GalleryComponent({sessionId}) {
  
  const [photos, setPhotos] = useState([]);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
 
  useEffect(() => {
    let active = true;
    getPhotos(sessionId)
      .then((data) => {
        if (active) setPhotos(data);
      })
      .catch(() => {
        if (active) setError("No se pudo cargar la galería.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId]);
  const handleUpload = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const media = await uploadMedia(sessionId, file);
      await savePhotoUrl(sessionId, media);
      setPhotos(await getPhotos(sessionId));
      setFile(null);
    } catch {
      setError("No se pudo subir el archivo. Verifica el formato, tamaño y conexión.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (photo) => {
    if (!window.confirm("¿Eliminar este archivo de forma permanente?")) return;
    setBusy(true);
    setError("");
    try {
      await deletePhoto(photo);
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
    } catch {
      setError("No se pudo eliminar el archivo. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="eyebrow">Estudio · Administración</p>
          <h1 className="page-heading">Galería de la sesión</h1>
          <p className="page-description">Sube y organiza los recuerdos de esta colección. Los cambios se reflejan en su enlace compartido.</p>
        </div>
        <Link href={`/catalog/${sessionId}`} className="secondary-button">Vista pública</Link>
      </header>

      <div className="upload-panel">
        <div className="upload-panel-copy">
          <h2>Añadir a la colección</h2>
          <p>Selecciona fotografías o videos en alta calidad. Máximo recomendado: 100 MB por archivo.</p>
        </div>
        <div className="upload-tools">
          <input
            key={file ? file.name : "empty"}
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="upload-file-input"
            aria-label="Seleccionar foto o video"
          />
          <button type="button" onClick={handleUpload} disabled={!file || busy} className="primary-button">
            {busy ? "Procesando..." : "Subir archivo"}
          </button>
        </div>
      </div>

      {error && <p role="alert" className="status-message status-message-error">{error}</p>}

      {loading ? <p className="page-description" role="status">Cargando archivos...</p> : photos.length === 0 ? (
        <p className="empty-state">Esta galería aún está vacía. Añade el primer recuerdo desde el panel superior.</p>
      ) : <div className="media-grid">
        {photos.map((p) => (
          <article key={p.id} className="media-card">
            {p.contentType?.startsWith("video/") ? (
              <video src={p.url} controls preload="metadata" className="media-preview" />
            ) : (
              <Image unoptimized src={p.url} alt={p.name || `Fotografía ${p.id}`} className="media-preview" width={800} height={600} />
            )}
            <div className="media-card-footer">
              <p title={p.name || "Archivo"}>{p.name || "Archivo"}</p>
              <button type="button" disabled={busy} onClick={() => void handleDelete(p)} className="danger-link">Eliminar</button>
            </div>
          </article>
        ))}
      </div>}
    </section>
  );
}
