import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { clock, dayPlus, horizon, quote, validSlot, type NewBooking } from "@/app/agenda";

export const dynamic = "force-dynamic";

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
const fail = (error: string, status = 400) => reply({ error }, status);
const offline = () => fail("Não foi possível acessar a agenda. Tente novamente.", 503);

export async function GET() {
  const db = env.DB;
  if (!db) return offline();
  const user = await getChatGPTUser();
  const { date } = clock();
  try {
    const busy = db
      .prepare("SELECT date, pro, start, duration FROM appointments WHERE date >= ? AND date < ?")
      .bind(date, dayPlus(date, horizon));
    if (!user) return reply({ signedIn: false, busy: (await busy.all()).results, mine: [] });
    const owned = db
      .prepare(
        "SELECT id, date, pro, start, duration, price, service, size, pet, tutor, phone FROM appointments WHERE owner = ? AND date >= ? ORDER BY date, start",
      )
      .bind(user.userId, date);
    const [slots, bookings] = await db.batch([busy, owned]);
    return reply({ signedIn: true, busy: slots.results, mine: bookings.results });
  } catch {
    return offline();
  }
}

// No D1, a verificação de disponibilidade e a escrita compartilham a mesma
// instrução. Uma segunda reserva não pode ocupar parte do mesmo intervalo.
const noConflict = `NOT EXISTS (
  SELECT 1 FROM appointments WHERE date = ? AND pro = ? AND id <> ?
  AND start < ? AND start + duration > ?
)`;
const canChange = "id = ? AND owner = ? AND (date > ? OR (date = ? AND start > ?))";

async function mutate(req: Request) {
  const db = env.DB;
  if (!db) return offline();
  const user = await getChatGPTUser();
  if (!user) return fail("Entre para acessar seus agendamentos.", 401);
  const origin = req.headers.get("origin");
  if (req.headers.get("sec-fetch-site") === "cross-site" || (origin && origin !== new URL(req.url).origin))
    return fail("Origem inválida.", 403);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return fail("Envie dados em JSON.", 415);
  const data = (await req.json().catch(() => null)) as (NewBooking & { id?: string }) | null;
  if (!data || typeof data !== "object" || Array.isArray(data)) return fail("Dados inválidos.");
  const id = req.method === "POST" ? crypto.randomUUID() : data.id;
  if (typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id)) return fail("Reserva inválida.");
  const now = clock();
  const owner = [id, user.userId, now.date, now.date, now.minute];
  try {
    if (req.method === "DELETE") {
      const removed = await db
        .prepare("DELETE FROM appointments WHERE " + canChange)
        .bind(...owner)
        .run();
      return removed.meta.changes
        ? reply({ ok: true })
        : fail("Reserva não encontrada ou já encerrada.", 404);
    }
    if (!validSlot(data)) return fail("Selecione um serviço, uma data e um horário disponíveis.");
    const { date, pro, start, service, size, phone } = data;
    const tutor = typeof data.tutor === "string" ? data.tutor.trim() : "";
    const pet = typeof data.pet === "string" ? data.pet.trim() : "";
    if (
      !pet ||
      pet.length > 60 ||
      tutor.length < 2 ||
      tutor.length > 80 ||
      typeof phone !== "string" ||
      !/^\d{10,11}$/.test(phone)
    )
      return fail("Confira os nomes e o telefone com DDD.");
    const { price, duration } = quote(service, size);
    const values = [date, pro, start, duration, price, service, size, tutor, pet, phone];
    const conflict = [date, pro, id, start + duration, start];
    const statement =
      req.method === "POST"
        ? db
            .prepare(
              `INSERT INTO appointments (id,owner,date,pro,start,duration,price,service,size,tutor,pet,phone)
          SELECT ?,?,?,?,?,?,?,?,?,?,?,? WHERE ${noConflict}`,
            )
            .bind(id, user.userId, ...values, ...conflict)
        : db
            .prepare(
              `UPDATE appointments SET date=?,pro=?,start=?,duration=?,price=?,service=?,size=?,tutor=?,pet=?,phone=?
          WHERE ${canChange} AND ${noConflict}`,
            )
            .bind(...values, ...owner, ...conflict);
    const result = await statement.run();
    if (!result.meta.changes) return fail("Horário ou reserva indisponível.", 409);
    return reply({ ok: true }, req.method === "POST" ? 201 : 200);
  } catch {
    return offline();
  }
}

export { mutate as POST, mutate as PATCH, mutate as DELETE };
