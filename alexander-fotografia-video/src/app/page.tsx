"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getPublicGalleryCover, getPublicSessions } from "@/services/catalog";
import { GalleryMedia } from "@/services/gallery";

const services = [
  {
    number: "01",
    title: "Sesiones",
    description: "Retratos, historias y momentos capturados con intención.",
  },
  {
    number: "02",
    title: "Fotografía",
    description: "Imágenes cuidadas, listas para volver a disfrutarse.",
  },
  {
    number: "03",
    title: "Video",
    description: "Recuerdos en movimiento con una mirada cinematográfica.",
  },
];

export default function HomePage() {
  const [featuredMedia, setFeaturedMedia] = useState<GalleryMedia | null>(null);

  useEffect(() => {
    let active = true;
    async function loadFeaturedMedia() {
      try {
        const sessions = await getPublicSessions();
        const covers = await Promise.all(
          sessions.map((session) => getPublicGalleryCover(session.id)),
        );
        const featured = covers.find(
          (cover) =>
            cover &&
            (!cover.contentType || cover.contentType.startsWith("image/")),
        );
        if (active && featured) {
          setFeaturedMedia(featured);
        }
      } catch {
        if (active) setFeaturedMedia(null);
      }
    }

    void loadFeaturedMedia();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="home-page">
        <div className="home-copy">
          <p className="eyebrow">Estudio creativo · Fotografía & video</p>
          <h1 className="home-title">
            Historias que merecen <em>quedarse.</em>
          </h1>
          <p className="home-intro">
            Una mirada sensible para celebrar tus momentos importantes. Creamos
            imágenes y películas que se sienten tan vivas como el día en que
            ocurrieron.
          </p>
          <div className="home-actions">
            <Link href="/reservar" className="primary-button">
              Agenda tu sesión
            </Link>
            <Link href="/catalog" className="secondary-button">
              Explora el portafolio
            </Link>
          </div>
        </div>

        <div
          className="home-art"
          aria-label="Fotografía destacada del portafolio"
        >
          <div className="home-art-frame">
            {featuredMedia && (
              <Image
                unoptimized
                src={featuredMedia.url}
                alt={
                  featuredMedia.name || "Fotografía del portafolio Alexander"
                }
                fill
                sizes="(max-width: 700px) 90vw, 48vw"
                className="home-art-image"
                priority
              />
            )}
            <div className="home-art-overlay" />
            <div className="home-art-caption">
              <span>Alexander · Portafolio</span>
              <strong>Instantes, para siempre.</strong>
            </div>
          </div>
          <span className="home-art-index">
            UNA MIRADA AUTÉNTICA · DESDE EL 2006
          </span>
          <span className="home-art-stamp">
            Hecho con
            <br />
            intención
          </span>
        </div>
      </section>

      <section className="home-services" aria-label="Servicios">
        {services.map((service) => (
          <article key={service.number} className="home-service">
            <span className="home-service-number">{service.number}</span>
            <h2>{service.title}</h2>
            <p>{service.description}</p>
          </article>
        ))}
      </section>
    </>
  );
}
