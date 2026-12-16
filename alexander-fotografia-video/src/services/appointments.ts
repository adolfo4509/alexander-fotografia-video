import { db } from "@/lib/firebase";
import {
  collection,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  Timestamp,
  where,
} from "firebase/firestore";

export type AppointmentSlot = {
  id: string;
  date: string;
  time: string;
  status: "available" | "booked";
  bookingId?: string;
};

export type BookingDetails = {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
};

export type Booking = BookingDetails & {
  id: string;
  slotId: string;
  date: string;
  time: string;
};

export const appointmentStartTimes = Array.from({ length: 19 }, (_, index) => {
  const minutes = 8 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}).filter((time) => {
  const [hours, minutes] = time.split(":").map(Number);
  const totalMinutes = hours * 60 + minutes;
  return totalMinutes <= 17 * 60 && !(totalMinutes >= 12 * 60 && totalMinutes < 14 * 60);
});

function slotsQueryBetween(startDate: string, endDate: string) {
  return query(
    collection(db, "availability"),
    where("date", ">=", startDate),
    where("date", "<=", endDate)
  );
}

function bookingsQueryBetween(startDate: string, endDate: string) {
  return query(
    collection(db, "bookings"),
    where("date", ">=", startDate),
    where("date", "<=", endDate)
  );
}

function sortSlots(slots: AppointmentSlot[]) {
  return slots.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

function sortBookings(bookings: Booking[]) {
  return bookings.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

export function isAllowedAppointmentTime(time: string) {
  return /^(?:[01]\d|2[0-3]):(?:00|30)$/.test(time);
}

export function getIsoWeekday(date: string): number | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return undefined;
  }

  const weekday = parsedDate.getUTCDay();
  return weekday === 0 ? 7 : weekday;
}

export function getAppointmentScheduleError(date: string, time: string) {
  const weekday = getIsoWeekday(date);
  if (weekday === undefined) {
    return "Selecciona una fecha válida.";
  }
  if (weekday > 5) {
    return "Las sesiones solo se pueden agendar de lunes a viernes.";
  }
  if (!isAllowedAppointmentTime(time)) {
    return "Los horarios deben comenzar cada 30 minutos.";
  }

  const [hours, minutes] = time.split(":").map(Number);
  const totalMinutes = hours * 60 + minutes;
  if (totalMinutes < 8 * 60 || totalMinutes > 17 * 60) {
    return "El primer turno inicia a las 8:00 y el último a las 17:00 (termina a las 17:30).";
  }
  if (totalMinutes >= 12 * 60 && totalMinutes < 14 * 60) {
    return "La agenda está cerrada por almuerzo de 12:00 a 14:00.";
  }

  return undefined;
}

export function isAllowedAppointmentSlot(date: string, time: string) {
  return getAppointmentScheduleError(date, time) === undefined;
}

export async function getSlotsBetween(startDate: string, endDate: string) {
  const snapshot = await getDocs(slotsQueryBetween(startDate, endDate));
  return sortSlots(snapshot.docs.map((slot) => ({ id: slot.id, ...slot.data() }) as AppointmentSlot));
}

export async function getBookingsBetween(startDate: string, endDate: string) {
  const snapshot = await getDocs(bookingsQueryBetween(startDate, endDate));
  return sortBookings(snapshot.docs.map((booking) => ({ id: booking.id, ...booking.data() }) as Booking));
}

export function subscribeToSlotsBetween(
  startDate: string,
  endDate: string,
  onUpdate: (slots: AppointmentSlot[]) => void,
  onError: (error: Error) => void
) {
  return onSnapshot(
    slotsQueryBetween(startDate, endDate),
    (snapshot) => {
      onUpdate(sortSlots(snapshot.docs.map((slot) => ({ id: slot.id, ...slot.data() }) as AppointmentSlot)));
    },
    onError
  );
}

export function subscribeToBookingsBetween(
  startDate: string,
  endDate: string,
  onUpdate: (bookings: Booking[]) => void,
  onError: (error: Error) => void
) {
  return onSnapshot(
    bookingsQueryBetween(startDate, endDate),
    (snapshot) => {
      onUpdate(sortBookings(snapshot.docs.map((booking) => ({ id: booking.id, ...booking.data() }) as Booking)));
    },
    onError
  );
}

export async function createAvailableSlot(date: string, time: string) {
  const scheduleError = getAppointmentScheduleError(date, time);
  if (scheduleError) {
    throw new Error(scheduleError);
  }

  const slotId = `${date}_${time.replace(":", "-")}`;
  const slotRef = doc(db, "availability", slotId);
  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(slotRef);
    if (existing.exists()) {
      throw new Error("Ya existe un horario para esa fecha y hora.");
    }
    transaction.set(slotRef, {
      date,
      time,
      status: "available",
      createdAt: Timestamp.now(),
    });
  });
}

export async function deleteAvailableSlot(slotId: string) {
  const slotRef = doc(db, "availability", slotId);
  await runTransaction(db, async (transaction) => {
    const slot = await transaction.get(slotRef);
    if (!slot.exists() || slot.data().status !== "available") {
      throw new Error("Solo se pueden eliminar horarios disponibles.");
    }
    transaction.delete(slotRef);
  });
}

export async function cancelBooking(slotId: string, bookingId: string) {
  const slotRef = doc(db, "availability", slotId);
  const bookingRef = doc(db, "bookings", bookingId);
  await runTransaction(db, async (transaction) => {
    const [slot, booking] = await Promise.all([
      transaction.get(slotRef),
      transaction.get(bookingRef),
    ]);
    if (!slot.exists() || !booking.exists() || slot.data().bookingId !== bookingId) {
      throw new Error("La cita ya no está disponible para cancelar.");
    }
    transaction.delete(bookingRef);
    transaction.update(slotRef, {
      status: "available",
      bookingId: deleteField(),
    });
  });
}

export async function createBooking(slotId: string, details: BookingDetails) {
  const slotRef = doc(db, "availability", slotId);
  const bookingRef = doc(collection(db, "bookings"));

  await runTransaction(db, async (transaction) => {
    const slot = await transaction.get(slotRef);
    if (!slot.exists() || slot.data().status !== "available") {
      throw new Error("Este horario ya no está disponible. Elige otro.");
    }

    const { date, time } = slot.data();
    const scheduleError = getAppointmentScheduleError(date, time);
    if (scheduleError) {
      throw new Error(`Este horario ya no está disponible: ${scheduleError}`);
    }

    transaction.update(slotRef, {
      status: "booked",
      bookingId: bookingRef.id,
    });
    transaction.set(bookingRef, {
      ...details,
      slotId,
      date,
      time,
      createdAt: Timestamp.now(),
    });
  });
}
