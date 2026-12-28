"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  MapPin,
  X,
} from "lucide-react";
import {
  type Booking,
  type CalendarData,
  type NewBooking,
  available,
  clock,
  dayPlus,
  demo,
  durationLabel,
  horizon,
  hour,
  label,
  quote,
  services,
  sizes,
  team,
} from "./agenda";
import { Header, Hero, mapLink, Place, Services, Team } from "./showcase";
import type { Change, FileAgenda } from "./agenda-arquivo";

type Panel = "mine" | "details" | "success" | "cancel" | "removed";
type Details = Pick<NewBooking, "pet" | "tutor" | "phone">;
const empty: Details = { pet: "", tutor: "", phone: "" };
const days = Array.from({ length: horizon }, (_, i) => i);
const longDate = (value: string) => label(value, { weekday: "long", day: "numeric", month: "long" });
const shortDate = (value: string) => label(value, { day: "2-digit", month: "2-digit", year: "numeric" });
function shortMonth(value: string) {
  const name = label(value, { month: "short" }).replace(".", "");
  return name[0].toUpperCase() + name.slice(1) + "/" + value.slice(2, 4);
}

function maskPhone(value: string) {
  const v = value.replace(/\D/g, "").slice(0, 11);
  if (v.length <= 2) return v;
  const middle = v.length > 10 ? 7 : 6;
  return "(" + v.slice(0, 2) + ") " + v.slice(2, middle) + (v.length > middle ? "-" + v.slice(middle) : "");
}
function go(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
}

type Selection = Pick<NewBooking, "service" | "size" | "pro" | "date"> & {
  start: number | null;
  mine: boolean;
};

function rememberSelection(pick: Selection) {
  try {
    sessionStorage.setItem("decao.selection", JSON.stringify({ ...pick, expires: Date.now() + 900000 }));
  } catch {
    /* O login também funciona sem sessionStorage. */
  }
}

export default function Home({
  initialClock,
  fileAgenda,
}: {
  initialClock: ReturnType<typeof clock>;
  fileAgenda?: FileAgenda;
}) {
  const [now, setNow] = useState(initialClock);
  const [calendar, setCalendar] = useState<CalendarData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [serviceChoice, setService] = useState<number | null>(null);
  const [size, setSize] = useState(0);
  const [pro, setPro] = useState(0);
  const [chosenDay, setDay] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const [editing, setEditing] = useState<Booking>();
  const [target, setTarget] = useState<Booking>();
  const [details, setDetails] = useState<Details>(empty);
  const [formError, setFormError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [saving, setSaving] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const version = useRef(0);
  const service = serviceChoice ?? 0;
  const { price, duration } = quote(service, size);

  const refresh = useCallback(async () => {
    const request = ++version.current;
    try {
      let result: CalendarData;
      if (fileAgenda) {
        result = fileAgenda.read();
      } else {
        const res = await fetch("/api/agenda", { cache: "no-store" });
        if (!res.ok) throw new Error();
        result = await res.json();
      }
      if (request === version.current) {
        setCalendar(result);
        setLoadError(false);
      }
    } catch {
      if (request === version.current) setLoadError(true);
    }
  }, [fileAgenda]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      // Só as escolhas da agenda atravessam o redirecionamento de login.
      const key = "decao.selection";
      try {
        const saved = !fileAgenda && sessionStorage.getItem(key);
        if (saved) {
          sessionStorage.removeItem(key);
          const pick = JSON.parse(saved);
          if (pick.expires > Date.now() && services[pick.service] && team[pick.pro] && sizes[pick.size]) {
            setService(pick.service);
            setSize(pick.size);
            setPro(pick.pro);
            setDay(pick.date);
            setStart(pick.start);
            if (pick.mine) setPanel("mine");
          }
        }
      } catch {
        /* Navegadores sem armazenamento continuam com a agenda padrão. */
      }
      if (window.location.hash === "#meus-agendamentos") {
        setPanel("mine");
        // O atalho já foi usado. Atualizar a página não deve reabrir a janela.
        window.history.replaceState(window.history.state, "", window.location.href.split("#")[0]);
      } else if (fileAgenda && window.location.hash) {
        // A página estática cria as seções após o navegador processar o link.
        go(window.location.hash.slice(1));
      }
      sync();
    });
    function sync() {
      if (!document.hidden) {
        setNow(clock());
        void refresh();
      }
    }
    const timer = window.setInterval(sync, 60000);
    document.addEventListener("visibilitychange", sync);
    if (fileAgenda) window.addEventListener("storage", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      if (fileAgenda) window.removeEventListener("storage", sync);
    };
  }, [refresh, fileAgenda]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (panel) {
      if (!el.open) el.showModal();
      el.scrollTop = 0;
      el.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    } else el.close();
  }, [panel]);

  const mine = (calendar?.mine || []).filter(
    (b) => b.date > now.date || (b.date === now.date && b.start > now.minute),
  );
  const dates = days.map((i) => dayPlus(now.date, i));
  const options = dates.map((d) => available(d, pro, duration, calendar?.busy ?? [], now, editing));
  const first = options.findIndex((t) => t.length > 0);
  const dayIndex = dates.indexOf(chosenDay);
  const index = dayIndex >= 0 ? dayIndex : Math.max(first, 0);
  const date = dates[index];
  const times = options[index];
  const validTime = start !== null && times.includes(start) && !loadError && !!calendar;
  const page = 7 * Math.floor(index / 7);
  const last = Math.min(page + 6, horizon - 1);
  const month = label(dates[page], { month: "long", year: "numeric" });
  const endMonth = label(dates[last], { month: "long", year: "numeric" });
  const rangeTitle = month === endMonth ? month : shortMonth(dates[page]) + " – " + shortMonth(dates[last]);

  function pickDay(day: string) {
    setDay(day);
    setStart(null);
    setBookingError("");
  }
  function pickWeek(direction: number) {
    const from = page + 7 * direction;
    const free = options.slice(from, from + 7).findIndex((t) => t.length);
    pickDay(dates[from + Math.max(free, 0)]);
  }
  function choosePro(i: number) {
    setPro(i);
    setStart(null);
    setBookingError("");
  }
  function show(next: Panel | null) {
    setFormError("");
    setPanel(next);
    if (next === "mine") void refresh();
  }
  function clearChoice() {
    setEditing(undefined);
    setDetails(empty);
    setService(null);
    setPro(0);
    pickDay("");
  }
  function reschedule(b: Booking) {
    setEditing(b);
    setDetails({ pet: b.pet, tutor: b.tutor, phone: maskPhone(b.phone) });
    setSize(b.size);
    setService(b.service);
    setPro(b.pro);
    pickDay(b.date);
    show(null);
    go("agenda");
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;
    const deleting = panel === "cancel";
    const tutor = details.tutor.trim();
    const pet = details.pet.trim();
    const phone = details.phone.replace(/\D/g, "");
    let payload: Change;
    if (deleting) {
      if (!target) return;
      payload = { id: target.id };
    } else {
      if (tutor.length < 2 || !pet || !/^\d{10,11}$/.test(phone)) {
        setFormError("Confira os nomes e informe o telefone com DDD.");
        return;
      }
      if (!validTime) {
        setFormError("O horário ficou indisponível. Volte à agenda e escolha outro.");
        return;
      }
      payload = { id: editing?.id, date, start, pro, size, service, phone, pet, tutor };
    }
    setFormError("");
    setSaving(true);
    try {
      const result = fileAgenda
        ? await fileAgenda.save(payload)
        : await fetch("/api/agenda", {
            method: deleting ? "DELETE" : editing ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      if (!result.ok) {
        const reason = (await result.json().catch(() => ({}))) as { error?: string } | null;
        if (!deleting && result.status === 409) {
          setStart(null);
          setBookingError("Esse horário acabou de ser reservado. Escolha outro horário.");
          show(null);
          go("agenda");
          await refresh();
        } else setFormError(reason?.error || "Não foi possível salvar. Tente outra vez.");
        return;
      }
      await refresh();
      if (deleting) {
        if (editing?.id === target?.id) clearChoice();
        show("removed");
      } else show("success");
    } catch {
      setFormError(
        fileAgenda
          ? "Não foi possível salvar neste navegador. Confira o espaço e as permissões de armazenamento."
          : "A conexão falhou. Consulte Meus agendamentos antes de tentar de novo.",
      );
    } finally {
      setSaving(false);
    }
  }
  function close() {
    if (saving) return;
    if (panel === "success") clearChoice();
    show(null);
  }

  const signIn = (
    <a
      className="primary"
      href="/signin-with-chatgpt?return_to=/%23agenda"
      target="_top"
      onClick={() => rememberSelection({ service, size, pro, date, start, mine: panel === "mine" })}
    >
      {panel === "mine" ? "Entrar para ver meus horários" : "Entrar para agendar"}
    </a>
  );
  const retry = (
    <p className="error" role="alert">
      {fileAgenda
        ? "Não foi possível ler as reservas neste navegador. Confira as permissões de armazenamento."
        : "Não foi possível consultar a agenda."}{" "}
      <button type="button" className="text-btn" onClick={refresh}>
        Tentar novamente
      </button>
    </p>
  );
  const summary = (
    <div className="summary">
      <div>
        <strong>{services[service].name}</strong>
        <span>
          Porte {sizes[size].toLowerCase()} · {durationLabel(duration)}
        </span>
      </div>
      <div>
        <span>Profissional</span>
        <strong>{team[pro].name}</strong>
      </div>
      <div>
        <span>Data e horário</span>
        <strong>
          {shortDate(date)} · {validTime ? hour(start) : "Escolha a hora"}
        </strong>
      </div>
      <div className="total">
        <strong>Total</strong>
        <strong>R$ {price},00</strong>
      </div>
    </div>
  );

  return (
    <div id="inicio">
      <Header onMine={() => show("mine")} count={mine.length} />
      <main>
        <Hero assets={fileAgenda?.fromDisk ? "../public/assets" : "/assets"} />
        <Services
          size={size}
          changeSize={(i) => {
            setSize(i);
            setStart(null);
          }}
          selected={serviceChoice}
          choose={(i) => {
            setService(i);
            setStart(null);
            setBookingError("");
            go("agenda");
          }}
        />
        <section className="agenda" id="agenda" aria-labelledby="agenda-title">
          <div className="wrap">
            <div className="section-line">
              <h2 id="agenda-title">{editing ? "Remarcar horário" : "Agende seu horário"}</h2>
              {editing && (
                <button className="text-btn" onClick={clearChoice}>
                  Sair da remarcação
                </button>
              )}
            </div>
            <div className="scheduler">
              <div className="calendar">
                <div className="row-head">
                  <h3>Profissional</h3>
                  <a className="text-btn" href="#profissionais">
                    Conhecer a equipe
                  </a>
                </div>
                <div className="pros" role="group" aria-label="Profissional">
                  {team.map((p, i) => (
                    <button key={p.name} aria-pressed={pro === i} onClick={() => choosePro(i)}>
                      <span className={"portrait photo" + i} />
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
                <div className="row-head">
                  <h3>Data</h3>
                  <div className="range">
                    <button
                      className="bare"
                      disabled={page === 0}
                      onClick={() => pickWeek(-1)}
                      aria-label="Semana anterior"
                    >
                      <ChevronLeft />
                    </button>
                    <span aria-live="polite">{rangeTitle}</span>
                    <button
                      className="bare"
                      disabled={last === horizon - 1}
                      onClick={() => pickWeek(1)}
                      aria-label="Próxima semana"
                    >
                      <ChevronRight />
                    </button>
                  </div>
                </div>
                <div className="days" role="group" aria-label="Dias disponíveis">
                  {dates.slice(page, last + 1).map((d, i) => (
                    <button
                      key={d}
                      aria-label={longDate(d)}
                      title={longDate(d)}
                      disabled={!options[i + page].length}
                      aria-pressed={date === d}
                      onClick={() => pickDay(d)}
                    >
                      <span>{d === now.date ? "Hoje" : label(d, { weekday: "short" }).replace(".", "")}</span>
                      <b>{d.slice(-2)}</b>
                    </button>
                  ))}
                </div>
                <div className="row-head">
                  <h3>Horários disponíveis</h3>
                </div>
                {!calendar && !loadError ? (
                  <p role="status">Consultando horários…</p>
                ) : loadError ? (
                  retry
                ) : !times.length ? (
                  <p role="status">Sem horários para esse dia. Escolha outra data ou outro profissional.</p>
                ) : (
                  <div className="times" role="group" aria-label={"Horários para " + longDate(date)}>
                    {times.map((time) => (
                      <button
                        key={time}
                        aria-pressed={start === time}
                        onClick={() => {
                          setStart(time);
                          setDay(date);
                          setBookingError("");
                        }}
                      >
                        {hour(time)}
                      </button>
                    ))}
                  </div>
                )}
                {bookingError && (
                  <p role="alert" className="error">
                    {bookingError}
                  </p>
                )}
              </div>
              <aside className="booking-card">
                <div className="row-head">
                  <h3>Seu agendamento</h3>
                  <a href="#servicos" className="text-btn">
                    Alterar serviço
                  </a>
                </div>
                <p>{services[service].description}</p>
                {summary}
                {calendar && !calendar.signedIn ? (
                  signIn
                ) : (
                  <button className="primary" disabled={!validTime} onClick={() => show("details")}>
                    <CalendarCheck />
                    Continuar
                  </button>
                )}
                {demo && (
                  <p className="hint">
                    {fileAgenda
                      ? "Agenda de demonstração. As reservas ficam só neste navegador e não são enviadas à loja."
                      : "Agenda de demonstração. As reservas ficam neste site e não são enviadas à loja."}
                  </p>
                )}
              </aside>
            </div>
          </div>
        </section>
        <Team
          pick={(i) => {
            choosePro(i);
            pickDay("");
            go("agenda");
          }}
        />
        <Place fileMode={fileAgenda?.fromDisk} />
      </main>

      <dialog
        ref={dialog}
        aria-labelledby="panel-title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="dialog-body">
          <button className="bare close" aria-label="Fechar" onClick={close} disabled={saving}>
            <X />
          </button>
          <h2 id="panel-title" tabIndex={-1}>
            {panel === "mine"
              ? "Meus agendamentos"
              : panel === "details"
                ? "Seus dados"
                : panel === "cancel"
                  ? "Cancelar agendamento?"
                  : panel === "removed"
                    ? "Agendamento cancelado"
                    : editing
                      ? "Horário remarcado!"
                      : "Horário agendado!"}
          </h2>
          {panel === "mine" && (
            <>
              {loadError ? (
                retry
              ) : !calendar ? (
                <p>Consultando agenda…</p>
              ) : !calendar.signedIn ? (
                signIn
              ) : !mine.length ? (
                <div className="empty">
                  <CalendarDays />
                  <p>Você ainda não tem agendamentos futuros.</p>
                  <button
                    className="primary"
                    onClick={() => {
                      close();
                      go("servicos");
                    }}
                  >
                    Agendar horário
                  </button>
                </div>
              ) : (
                mine.map((b) => (
                  <article key={b.id} className="reservation">
                    <h3>
                      {b.pet} · {services[b.service].name}
                    </h3>
                    <p>
                      <Clock3 />
                      {shortDate(b.date)} às {hour(b.start)} · {durationLabel(b.duration)}
                    </p>
                    <p>
                      {team[b.pro].name} · Porte {sizes[b.size].toLowerCase()} · R$ {b.price},00
                    </p>
                    <div className="actions">
                      <button className="outline" onClick={() => reschedule(b)}>
                        Remarcar
                      </button>
                      <button
                        className="text-btn danger"
                        onClick={() => {
                          setTarget(b);
                          show("cancel");
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </article>
                ))
              )}
              {demo && <p className="hint">Somente agendamentos de demonstração.</p>}
            </>
          )}
          {panel === "details" && (
            <form onSubmit={save}>
              <label>
                Nome do pet
                <input
                  required
                  maxLength={60}
                  value={details.pet}
                  placeholder="Ex. Mel"
                  autoComplete="off"
                  onChange={(e) => setDetails({ ...details, pet: e.target.value })}
                />
              </label>
              <label>
                Seu nome
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={details.tutor}
                  placeholder="Nome do tutor"
                  autoComplete="name"
                  onChange={(e) => setDetails({ ...details, tutor: e.target.value })}
                />
              </label>
              <label>
                Telefone com DDD
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  value={details.phone}
                  autoComplete="tel-national"
                  placeholder="(19) 99999-9999"
                  onChange={(e) => setDetails({ ...details, phone: maskPhone(e.target.value) })}
                />
              </label>
              {summary}
              {demo && (
                <p className="notice">Use dados de exemplo. Este teste não reserva um horário na loja.</p>
              )}
              {formError && (
                <p role="alert" className="error">
                  {formError}
                </p>
              )}
              <button className="primary" disabled={saving}>
                <Check />
                {saving ? "Salvando…" : editing ? "Confirmar remarcação" : "Confirmar agendamento"}
              </button>
            </form>
          )}
          {panel === "success" && (
            <>
              <div className="result">
                <CircleCheck />
                <p>
                  <b>{details.pet.trim()}</b> · {services[service].name} com {team[pro].name}
                </p>
                <strong>
                  {longDate(date)} às {hour(start ?? 0)}
                </strong>
                <a className="contact" href={mapLink} target="_blank" rel="noreferrer">
                  <MapPin />
                  Av. Durval Nicolau, 956
                </a>
              </div>
              {demo && (
                <p className="notice">
                  {fileAgenda
                    ? "Agendamento de teste salvo neste navegador."
                    : "Agendamento de teste salvo no site."}{" "}
                  Para atendimento real, entre em contato com a DeCão.
                </p>
              )}
              <button
                className="primary"
                onClick={() => {
                  clearChoice();
                  show("mine");
                }}
              >
                Ver meus agendamentos
              </button>
            </>
          )}
          {panel === "cancel" && target && (
            <form onSubmit={save}>
              <p>
                O horário de {target.pet} em {shortDate(target.date)} às {hour(target.start)} ficará
                disponível para uma nova reserva.
              </p>
              {formError && (
                <p role="alert" className="error">
                  {formError}
                </p>
              )}
              <div className="actions">
                <button className="outline" disabled={saving} type="button" onClick={() => show("mine")}>
                  Manter horário
                </button>
                <button className="text-btn danger" disabled={saving}>
                  {saving ? "Cancelando…" : "Sim, cancelar"}
                </button>
              </div>
            </form>
          )}
          {panel === "removed" && (
            <button className="primary" onClick={() => show("mine")}>
              Ver meus agendamentos
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
