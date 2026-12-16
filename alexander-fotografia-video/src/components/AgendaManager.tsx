"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AppointmentSlot,
  Booking,
  appointmentStartTimes,
  cancelBooking,
  createAvailableSlot,
  deleteAvailableSlot,
  subscribeToBookingsBetween,
  subscribeToSlotsBetween,
} from "@/services/appointments";
import { localDateInput, localMonthInput } from "@/lib/dates";

function monthBounds(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(year, monthNumber, 0).getDate();
  return {
    start: `${month}-01`,
    end: `${month}-${String(lastDay).padStart(2, "0")}`,
  };
}

export default function AgendaManager() {
  const [month, setMonth] = useState(localMonthInput);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<"connecting" | "live" | "error">(
    "connecting",
  );

  const bounds = useMemo(() => monthBounds(month), [month]);

  useEffect(() => {
    let active = true;
    let slotsLoaded = false;
    let bookingsLoaded = false;
    let listenerFailed = false;
    const handleError = () => {
      if (active) {
        listenerFailed = true;
        setSyncStatus("error");
        setError(
          "Se perdió la conexión en tiempo real con la agenda. Verifica Firebase e inténtalo de nuevo.",
        );
        setLoading(false);
      }
    };
    const markLoaded = () => {
      if (slotsLoaded && bookingsLoaded && active) {
        if (!listenerFailed) setSyncStatus("live");
        setLoading(false);
      }
    };

    const unsubscribeSlots = subscribeToSlotsBetween(
      bounds.start,
      bounds.end,
      (monthSlots) => {
        if (!active) return;
        setSlots(monthSlots);
        slotsLoaded = true;
        markLoaded();
      },
      handleError,
    );
    const unsubscribeBookings = subscribeToBookingsBetween(
      bounds.start,
      bounds.end,
      (monthBookings) => {
        if (!active) return;
        setBookings(monthBookings);
        bookingsLoaded = true;
        markLoaded();
      },
      handleError,
    );

    return () => {
      active = false;
      unsubscribeSlots();
      unsubscribeBookings();
    };
  }, [bounds.start, bounds.end]);

  const bookingBySlot = new Map(
    bookings.map((booking) => [booking.slotId, booking]),
  );
  const days = new Map<string, AppointmentSlot[]>();
  for (const slot of slots) {
    const daySlots = days.get(slot.date) ?? [];
    daySlots.push(slot);
    days.set(slot.date, daySlots);
  }

  async function handleCreateSlot(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await createAvailableSlot(date, time);
      setDate("");
      setTime("");
      setNotice("Horario añadido a la agenda.");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo guardar el horario.",
      );
    }
  }

  async function handleDeleteSlot(slotId: string) {
    setError("");
    try {
      await deleteAvailableSlot(slotId);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo eliminar el horario.",
      );
    }
  }

  async function copyBookingLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/reservar`);
      setNotice("Enlace de reservas copiado.");
    } catch {
      setError("No se pudo copiar. Comparte este enlace: /reservar");
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="eyebrow">Estudio · Administración</p>
          <h1 className="page-heading">Agenda mensual</h1>
          <p className="page-description">
            Publica horarios disponibles y revisa las solicitudes de tus
            clientes.
          </p>
          <span className={`sync-status is-${syncStatus}`} role="status">
            <span aria-hidden="true" />
            {syncStatus === "live"
              ? "Sincronización en tiempo real"
              : syncStatus === "error"
                ? "Sin conexión en tiempo real"
                : "Conectando agenda…"}
          </span>
        </div>
        <button className="secondary-button" onClick={copyBookingLink}>
          Copiar enlace para clientes
        </button>
      </header>

      <form onSubmit={handleCreateSlot} className="agenda-create-form">
        <label className="form-label">
          Fecha
          <input
            required
            type="date"
            min={localDateInput()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="form-field"
          />
          <span className="form-note">Solo de lunes a viernes.</span>
        </label>
        <label className="form-label">
          Hora de inicio
          <select
            required
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="form-field"
          >
            <option value="" disabled>
              Selecciona un horario
            </option>
            {appointmentStartTimes.map((startTime) => (
              <option key={startTime} value={startTime}>
                {startTime}
              </option>
            ))}
          </select>
          <span className="form-note">
            Turnos de 30 min. Último turno a las 17:00; almuerzo de 12:00 a
            14:00.
          </span>
        </label>
        <button className="primary-button">Añadir horario</button>
      </form>

      {error && (
        <p role="alert" className="status-message status-message-error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="status-message">
          {notice}
        </p>
      )}

      <div className="agenda-toolbar">
        <div>
          <p className="eyebrow">Disponibilidad</p>
          <h2>Horarios y citas</h2>
        </div>
        <label className="form-label agenda-month-label">
          Mes
          <input
            aria-label="Mes de la agenda"
            type="month"
            value={month}
            onChange={(event) => {
              const value = event.target.value;
              if (value) {
                setLoading(true);
                setError("");
                setSyncStatus("connecting");
                setMonth(value);
              }
            }}
            className="form-field"
          />
        </label>
      </div>

      {loading ? (
        <p className="page-description" role="status">
          Cargando agenda...
        </p>
      ) : days.size === 0 ? (
        <p className="empty-state">Todavía no hay horarios en este mes.</p>
      ) : (
        <div className="agenda-days">
          {[...days.entries()].map(([day, daySlots]) => (
            <section key={day} className="agenda-day">
              <h3>
                {new Date(`${day}T12:00:00`).toLocaleDateString("es-MX", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </h3>
              <ul className="agenda-slots">
                {daySlots.map((slot) => {
                  const booking = bookingBySlot.get(slot.id);
                  return (
                    <li key={slot.id} className="agenda-slot">
                      <div className="agenda-slot-info">
                        <div className="agenda-slot-title">
                          <strong>{slot.time}</strong>
                          <span
                            className={`slot-badge${booking ? " is-booked" : ""}`}
                          >
                            {booking ? "Reservada" : "Disponible"}
                          </span>
                        </div>
                        {booking && (
                          <>
                            <p>
                              {booking.clientName} · {booking.clientPhone}
                            </p>
                            <p>{booking.clientEmail}</p>
                            {booking.notes && <p>{booking.notes}</p>}
                          </>
                        )}
                      </div>
                      {booking ? (
                        <button
                          onClick={async () => {
                            if (
                              !window.confirm(
                                `¿Cancelar la cita de ${booking.clientName}?`,
                              )
                            )
                              return;
                            try {
                              await cancelBooking(slot.id, booking.id);
                            } catch (reason) {
                              setError(
                                reason instanceof Error
                                  ? reason.message
                                  : "No se pudo cancelar la cita.",
                              );
                            }
                          }}
                          className="danger-link"
                        >
                          Cancelar cita
                        </button>
                      ) : (
                        <button
                          onClick={() => void handleDeleteSlot(slot.id)}
                          className="danger-link"
                        >
                          Eliminar horario
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
