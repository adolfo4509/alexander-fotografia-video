"use client";

import { useState } from "react";
import { login } from "@/services/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setLoading(true);

  try {
    const userCredential = await login(email, password);

    // Obtener el token del usuario
    const token = await userCredential?.user.getIdToken();

    // Enviar token al servidor para crear cookie HTTPOnly
    const sessionResponse = await fetch("/api/setSessions", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
    });

    if (!sessionResponse.ok) {
      throw new Error("No fue posible iniciar la sesión");
    }

    router.push("/sessions");
  } catch {
    setError("Credenciales incorrectas");
  } finally {
    setLoading(false);
  }
};

  return (
    <section className="login-wrap">
      <div className="login-card">
        <p className="eyebrow">Panel del estudio</p>
        <h1 className="page-heading">Bienvenido.</h1>
        <p className="page-description">Inicia sesión para administrar tus colecciones y agenda.</p>

        <form className="login-form" onSubmit={handleLogin}>
          <label className="form-label">
            Correo electrónico
            <input required type="email" autoComplete="email" placeholder="tu@estudio.com" className="form-field" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="form-label">
            Contraseña
            <input required type="password" autoComplete="current-password" placeholder="Tu contraseña" className="form-field" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p role="alert" className="status-message status-message-error">{error}</p>}
          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? "Entrando..." : "Iniciar sesión"}
          </button>
        </form>
      </div>
    </section>
  );
}
