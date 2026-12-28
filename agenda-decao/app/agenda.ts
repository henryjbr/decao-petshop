// Catálogo de demonstração. Os índices identificam as opções nas reservas.
export const demo = true;
export const sizes = ["Pequeno", "Médio", "Grande"];
export const services = [
  {
    name: "Banho",
    prices: [55, 75, 100],
    minutes: [60, 75, 90],
    description: "Lavagem, secagem e escovação da pelagem.",
  },
  {
    name: "Banho e tosa",
    prices: [90, 120, 155],
    minutes: [90, 120, 150],
    description: "Banho completo e corte de acordo com a pelagem do seu cão.",
  },
  {
    name: "Tosa higiênica",
    prices: [35, 45, 55],
    minutes: [30, 45, 60],
    description: "Aparo dos pelos das patinhas, barriga e região íntima.",
  },
  {
    name: "Hidratação",
    prices: [75, 95, 130],
    minutes: [75, 90, 105],
    description: "Banho com máscara hidratante, secagem e escovação.",
  },
];
export const team = [
  { name: "Marina Costa", specialty: "Banho e hidratação" },
  { name: "Rafael Santos", specialty: "Tosa na tesoura" },
  { name: "Júlia Alves", specialty: "Tosa higiênica" },
];

export type Busy = { date: string; pro: number; start: number; duration: number };
export type NewBooking = {
  date: string;
  pro: number;
  start: number;
  service: number;
  size: number;
  pet: string;
  tutor: string;
  phone: string;
};
export type Booking = NewBooking & { id: string; duration: number; price: number };
export type CalendarData = { signedIn: boolean; busy: Busy[]; mine: Booking[] };
export const horizon = 60;

export function quote(service: number, size: number) {
  return { price: services[service].prices[size], duration: services[service].minutes[size] };
}

const spClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function clock() {
  const [date, time] = spClock.format(new Date()).split(" ");
  const [hour, minute] = time.split(":").map(Number);
  return { date, minute: hour * 60 + minute };
}

export function today() {
  return clock().date;
}
export function dayPlus(date: string, offset: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
export function label(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(date + "T12:00:00Z").toLocaleDateString("pt-BR", { ...options, timeZone: "UTC" });
}
export function hour(value: number) {
  return String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
}
export function durationLabel(minutes: number) {
  if (minutes < 60) return minutes + " min";
  return Math.floor(minutes / 60) + "h" + (minutes % 60 ? " " + (minutes % 60) + " min" : "");
}

// Os horários são expressos em minutos desde a meia-noite em São Paulo.
// Pausa para almoço nos dias úteis. Sábado só de manhã. Domingo fechado.
export function slots(date: string, pro: number, duration: number, now = clock()) {
  const weekday = new Date(date + "T12:00:00Z").getUTCDay();
  if (!weekday || date < now.date || date >= dayPlus(now.date, horizon)) return [];
  const shifts =
    weekday === 6
      ? [[480, 780]]
      : [
          [480, 720],
          [780, 1080],
        ];
  const result: number[] = [];
  for (const [open, close] of shifts) {
    const first = open === 480 && pro === 1 ? 540 : open;
    for (let start = first; start + duration <= close; start += 30) {
      if (date !== now.date || start >= now.minute + 30) result.push(start);
    }
  }
  return result;
}

export function validSlot(b: NewBooking) {
  const { service, size, pro, date, start } = b;
  if (
    ![service, size, pro, start].every(Number.isInteger) ||
    !services[service] ||
    !sizes[size] ||
    !team[pro] ||
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  )
    return false;
  const parsed = new Date(date + "T12:00:00Z");
  if (!Number.isFinite(parsed.valueOf()) || dayPlus(date, 0) !== date) return false;
  return slots(date, pro, quote(service, size).duration).includes(start);
}

export function available(
  date: string,
  pro: number,
  duration: number,
  busy: Busy[],
  now: ReturnType<typeof clock>,
  editing?: Booking,
) {
  const taken = busy.filter(
    (b) =>
      b.pro === pro &&
      b.date === date &&
      !(editing && b.date === editing.date && b.start === editing.start && b.pro === editing.pro),
  );
  return slots(date, pro, duration, now).filter(
    (start) => !taken.some((b) => start < b.start + b.duration && b.start < start + duration),
  );
}
