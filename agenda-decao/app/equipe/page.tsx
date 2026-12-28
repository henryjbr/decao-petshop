import { env } from "cloudflare:workers";
import { CalendarDays } from "lucide-react";
import { getChatGPTUser, chatGPTSignInPath } from "../chatgpt-auth";
import { type Booking, dayPlus, hour, label, services, sizes, team, today } from "../agenda";
import "./equipe.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Agenda da equipe • DeCão", robots: { index: false, follow: false } };

export default async function Staff() {
  const user = await getChatGPTUser();
  const allowed =
    env.DECAO_STAFF_EMAILS?.split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean) ?? [];
  const db = env.DB;
  if (!user || !allowed.includes(user.email.toLowerCase()) || !db) {
    return (
      <main className="wrap office">
        <h1>Agenda da equipe</h1>
        <p>Área exclusiva para a equipe autorizada da DeCão.</p>
        {!user && (
          <a className="primary" target="_top" href={chatGPTSignInPath("/equipe")}>
            Entrar
          </a>
        )}
        <a className="outline" href="/">
          Voltar ao site
        </a>
      </main>
    );
  }
  const date = today();
  const { results } = await db
    .prepare(
      "SELECT date, pro, start, duration, price, service, size, pet, tutor, phone FROM appointments WHERE date >= ? AND date < ? ORDER BY date, start, pro",
    )
    .bind(date, dayPlus(date, 60))
    .all<Omit<Booking, "id">>();
  return (
    <main className="wrap office">
      <a className="outline" href="/">
        Voltar ao site
      </a>
      <h1>Agenda da equipe</h1>
      <p>Atendimentos de hoje e dos próximos 59 dias, em horário de Brasília.</p>
      <a href="/equipe" className="primary">
        <CalendarDays />
        Atualizar agenda
      </a>
      {results.length === 0 && <p>Nenhuma reserva neste período.</p>}
      {results.map((b, i) => (
        <div key={b.date + "-" + b.pro + "-" + b.start}>
          {results[i - 1]?.date !== b.date && (
            <h2>{label(b.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h2>
          )}
          <article>
            <div>
              <b>
                {hour(b.start)} – {hour(b.start + b.duration)}
              </b>
              <p>{team[b.pro].name}</p>
            </div>
            <div>
              <b>
                {b.pet} · Porte {sizes[b.size].toLowerCase()}
              </b>
              <p>
                {services[b.service].name} · R$ {b.price},00
              </p>
            </div>
            <div>
              <b>{b.tutor}</b>
              <p>
                <a className="text-btn" href={"tel:+55" + b.phone}>
                  {b.phone}
                </a>
              </p>
            </div>
          </article>
        </div>
      ))}
    </main>
  );
}
