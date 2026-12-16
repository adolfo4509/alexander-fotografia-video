"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AppointmentSlot,
  BookingDetails,
  createBooking,
  getSlotsBetween,
  isAllowedAppointmentSlot,
} from "@/services/appointments";
import { localMonthInput } from "@/lib/dates";

function monthBounds(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(year, monthNumber, 0).getDate();
  return { start: `${month}-01`, end: `${month}-${String(lastDay).padStart(2, "0")}` };
}

const emptyDetails: BookingDetails = {
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  notes: "",
};

export default function BookingPage() {
  const [month, setMonth] = useState(localMonthInput);
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [details, setDetails] = useState(emptyDetails);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const bounds = useMemo(() => monthBounds(month), [month]);

  useEffect(() => {
    let active = true;
    getSlotsBetween(bounds.start, bounds.end)
      .then((data) => {
        if (active) {
          setSlots(data.filter((slot) => slot.status === "available" && isAllowedAppointmentSlot(slot.date, slot.time)));
        }
      })
      .catch(() => {
        if (active) setError("No se pudieron consultar los horarios. Intenta de nuevo más tarde.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [bounds.start, bounds.end]);

  const days = new Map<string, AppointmentSlot[]>();
  for (const slot of slots) {
    const daySlots = days.get(slot.date) ?? [];
    daySlots.push(slot);
    days.set(slot.date, daySlots);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSlot) {
      setError("Selecciona un horario disponible.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await createBooking(selectedSlot, details);
      setSuccess(true);
      setDetails(emptyDetails);
      setSelectedSlot("");
      setSlots((current) => current.filter((slot) => slot.id !== selectedSlot));
    } catch (reason) {
      const slotWasTaken = reason instanceof Error && reason.message.includes("ya no está disponible");
      setError(reason instanceof Error ? reason.message : "No se pudo completar la reserva.");
      if (slotWasTaken) {
        setSlots((current) => current.filter((slot) => slot.id !== selectedSlot));
        setSelectedSlot("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="booking-page">
      <header className="booking-page-header">
        <p className="eyebrow">Una fecha para recordar</p>
        <h1 className="page-heading">Agenda tu sesión</h1>
        <p className="page-description">Elige un horario disponible y cuéntanos un poco sobre lo que quieres crear. Nos pondremos en contacto para confirmar los detalles.</p>
      </header>

      {success && <p role="status" className="status-message">¡Solicitud recibida! Tu horario quedó reservado. Nos pondremos en contacto contigo para confirmar los detalles.</p>}
      {error && <p role="alert" className="status-message status-message-error">{error}</p>}

      <div className="booking-layout">
        <section className="booking-panel">
          <div className="booking-panel-heading">
            <div>
              <p className="eyebrow">Disponibilidad</p>
              <h2>Selecciona una fecha</h2>
              <p className="form-note">Turnos de 30 min, de lunes a viernes. Último inicio a las 17:00; pausa de almuerzo de 12:00 a 14:00.</p>
            </div>
            <input aria-label="Mes disponible" type="month" min={localMonthInput()} value={month} onChange={(event) => { const value = event.target.value; if (value) { setLoading(true); setSelectedSlot(""); setError(""); setMonth(value); } }} className="form-field booking-month" />
          </div>

          {loading ? <p className="page-description" role="status">Consultando horarios...</p> : days.size === 0 ? (
            <p className="empty-state">No hay horarios disponibles este mes. Prueba otro mes.</p>
          ) : (
            <div className="booking-slots">
              {[...days.entries()].map(([day, daySlots]) => (
                <section key={day} className="booking-day">
                  <h3 className="booking-day-title">{new Date(`${day}T12:00:00`).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}</h3>
                  <div className="booking-times">
                    {daySlots.map((slot) => (
                      <button key={slot.id} type="button" aria-pressed={selectedSlot === slot.id} onClick={() => setSelectedSlot(slot.id)} className="booking-time">
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>

        <form onSubmit={handleSubmit} className="booking-panel booking-form">
          <div>
            <p className="eyebrow">Tu sesión</p>
            <h2 className="booking-form-heading">Tus datos</h2>
            <p className="form-note">{selectedSlot ? "Completa tus datos para apartar el horario elegido." : "Primero selecciona uno de los horarios disponibles."}</p>
          </div>
          <label className="form-label">
            Nombre completo
            <input required maxLength={100} autoComplete="name" placeholder="¿Cómo te llamas?" value={details.clientName} onChange={(event) => setDetails({ ...details, clientName: event.target.value })} className="form-field" />
          </label>
          <label className="form-label">
            Correo electrónico
            <input required type="email" maxLength={254} autoComplete="email" placeholder="nombre@correo.com" value={details.clientEmail} onChange={(event) => setDetails({ ...details, clientEmail: event.target.value })} className="form-field" />
          </label>
          <label className="form-label">
            Teléfono / WhatsApp
            <input required type="tel" maxLength={30} autoComplete="tel" placeholder="Tu número de contacto" value={details.clientPhone} onChange={(event) => setDetails({ ...details, clientPhone: event.target.value })} className="form-field" />
          </label>
          <label className="form-label">
            Cuéntanos tu idea <span className="optional-label">Opcional</span>
            <textarea maxLength={500} placeholder="Tipo de sesión, ocasión o cualquier detalle útil." value={details.notes} onChange={(event) => setDetails({ ...details, notes: event.target.value })} className="form-field form-textarea" rows={3} />
          </label>
          <button disabled={!selectedSlot || submitting} className="primary-button booking-submit">
            {submitting ? "Reservando..." : "Solicitar cita"}
          </button>
          <p className="form-footnote">Al reservar, el horario se aparta y el estudio te contactará para confirmar.</p>
        </form>
      </div>
    </section>
  );
}
