import {
  type Booking,
  type CalendarData,
  type NewBooking,
  available,
  clock,
  quote,
  services,
  sizes,
  team,
  validSlot,
} from "./agenda";

export type Change = (NewBooking & { id?: string }) | { id: string };
const key = "decao.agendamentos.v1";

function isBooking(b: Booking) {
  return (
    b &&
    typeof b.id === "string" &&
    typeof b.pet === "string" &&
    typeof b.tutor === "string" &&
    typeof b.phone === "string" &&
    typeof b.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(b.date) &&
    [b.start, b.duration, b.price, b.pro, b.service, b.size].every(Number.isInteger) &&
    b.duration > 0 &&
    team[b.pro] &&
    services[b.service] &&
    sizes[b.size]
  );
}

function read() {
  const saved = localStorage.getItem(key);
  const rows: Booking[] = saved === null ? [] : JSON.parse(saved);
  // Preserve o conteúdo original se o navegador não puder ler uma reserva.
  if (!Array.isArray(rows) || !rows.every(isBooking)) throw new Error("Reservas ilegíveis.");
  const now = clock();
  const mine = rows
    .filter((b) => b.date > now.date || (b.date === now.date && b.start > now.minute))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  // Um atendimento que já começou ainda ocupa o profissional até o fim.
  const busy = rows.filter(
    (b) => b.date > now.date || (b.date === now.date && b.start + b.duration > now.minute),
  );
  return { signedIn: true, mine, busy } satisfies CalendarData;
}

function commit(change: Change) {
  const { mine, busy } = read();
  if (change.id !== undefined && !mine.some((b) => b.id === change.id)) {
    return Response.json({ error: "Essa reserva já foi cancelada ou encerrada." }, { status: 404 });
  }
  const remaining = busy.filter((b) => b.id !== change.id);
  if ("start" in change) {
    if (!validSlot(change)) {
      return Response.json({ error: "Escolha um horário disponível." }, { status: 409 });
    }
    const { price, duration } = quote(change.service, change.size);
    const free = available(change.date, change.pro, duration, remaining, clock());
    if (!free.includes(change.start)) {
      return Response.json({ error: "Horário indisponível." }, { status: 409 });
    }
    remaining.push({ ...change, id: change.id ?? crypto.randomUUID(), price, duration });
  }
  localStorage.setItem(key, JSON.stringify(remaining));
  return Response.json({ ok: true });
}

async function save(change: Change) {
  // Ao usar duas abas, releia os horários dentro da mesma operação de escrita.
  return navigator.locks ? navigator.locks.request(key, () => commit(change)) : commit(change);
}

export const fileAgenda = { read, save, fromDisk: window.location.protocol === "file:" };
export type FileAgenda = typeof fileAgenda;
