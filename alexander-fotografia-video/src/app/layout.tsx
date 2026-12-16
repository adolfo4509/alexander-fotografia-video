import Header from "@/components/Header";
import "./globals.css";
import React from "react";
export const metadata = {
  title: "Alexander — Fotografía y Video",
  description: "Fotografía, video y galerías para momentos que merecen quedarse.",
};

export default function RootLayout({ children }: { readonly children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Header />
        <main className="site-main">{children}</main>
        <footer className="site-footer">
          <span>© {new Date().getFullYear()} Alexander Fotografía y Video</span>
          <span>Hecho para conservar lo que importa.</span>
        </footer>
      </body>
    </html>
  );
}
