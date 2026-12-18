"use client";

import { logout } from "@/services/auth";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AnimatedLogo from "./AnimatedLogo";
export default function Header() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
    });

    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    await logout();
    await fetch("/api/logout", { method: "POST" });
    setMenuOpen(false);
    router.push("/");
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link
          href="/"
          className="site-brand"
          aria-label="Alexander Fotografía y Video, inicio"
          onClick={() => setMenuOpen(false)}
        >
          {/* <span className="brand-mark" aria-hidden="true">AF</span>
          <span>
            <span className="brand-name">ALEXANDER</span>
            <span className="brand-caption">Fotografía · Video</span>
          </span> */}
          {}
          {<AnimatedLogo />}
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav
          id="primary-navigation"
          className={`site-nav${menuOpen ? " is-open" : ""}`}
          aria-label="Navegación principal"
        >
          <Link
            href="/"
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Inicio
          </Link>
          <Link
            href="/catalog"
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Galerías
          </Link>
          {isLoggedIn && (
            <>
              <Link
                href="/sessions"
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                Sesiones
              </Link>
              <Link
                href="/agenda"
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                Agenda
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="nav-link-button"
              >
                Cerrar sesión
              </button>
            </>
          )}
          {!isLoggedIn && (
            <Link
              href="/login"
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              Acceso administrador
            </Link>
          )}
          <Link
            href="/reservar"
            className="nav-cta"
            onClick={() => setMenuOpen(false)}
          >
            Reservar sesión
          </Link>
        </nav>
      </div>
    </header>
  );
}
