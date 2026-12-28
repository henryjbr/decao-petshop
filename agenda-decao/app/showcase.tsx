import { useEffect, useState } from "react";
import {
  Bath,
  CalendarDays,
  Check,
  Clock3,
  Droplets,
  LayoutGrid,
  MapPin,
  Menu,
  Phone,
  Scissors,
  ScissorsLineDashed,
  X,
} from "lucide-react";
import { demo, durationLabel, quote, services, sizes, team } from "./agenda";

const sections = [
  ["inicio", "Início"],
  ["servicos", "Serviços"],
  ["profissionais", "Profissionais"],
  ["espaco", "Nosso espaço"],
];
export const mapLink =
  "https://www.google.com/maps/search/?api=1&query=Av.+Durval+Nicolau%2C+956%2C+S%C3%A3o+Jo%C3%A3o+da+Boa+Vista%2C+SP";
const insta = "https://www.instagram.com/clinicadecao/";

function Instagram() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r=".45" />
    </svg>
  );
}

function Paw() {
  return (
    <svg className="paw" aria-hidden="true" viewBox="0 0 54 52" fill="currentColor">
      <ellipse cx="7" cy="20.8" rx="6" ry="8.5" transform="rotate(-26 7 21)" />
      <ellipse cx="19.7" cy="10.5" rx="6.5" ry="9.5" transform="rotate(-10 20 11)" />
      <ellipse cx="35" cy="10.5" rx="6.5" ry="9.5" transform="rotate(11 35 11)" />
      <ellipse cx="47" cy="21" rx="6" ry="8.5" transform="rotate(26 47 21)" />
      <path
        fillRule="evenodd"
        d="M27 21C20 21 7 34 7 42c0 7 6 10 12 8 4-1 5-2 8-2s4 1 8 2c6 2 12-1 12-8 0-8-13-21-20-21Zm0 22c-2-2-9-6-8-10 1-5 6-4 8-1 3-3 8-4 9 1 1 4-6 8-9 10Z"
      />
    </svg>
  );
}
function Logo() {
  return (
    <a className="logo" href="#inicio" aria-label="DeCão, início">
      <Paw />
      DeCão
    </a>
  );
}

export function Header({ onMine, count }: { onMine: () => void; count: number }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("inicio");
  useEffect(() => {
    const track = () => {
      const section = sections
        .filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 180)
        .pop();
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setCurrent(bottom ? "espaco" : (section?.[0] ?? "inicio"));
    };
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);
  return (
    <header className="main-head">
      <div className="wrap nav-bar">
        <div onClick={() => setOpen(false)}>
          <Logo />
        </div>
        <nav aria-label="Menu principal" className={open ? "visible" : ""} id="links">
          {sections.map(([id, title]) => (
            <a
              href={"#" + id}
              key={id}
              aria-current={current === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {title}
            </a>
          ))}
        </nav>
        <button
          className="outline mine"
          aria-label="Meus agendamentos"
          onClick={() => {
            setOpen(false);
            onMine();
          }}
        >
          <CalendarDays />
          <span>Meus agendamentos</span>
          <span className="short-label">Minha agenda</span>
          {count > 0 && <b>{count}</b>}
        </button>
        <button
          className="bare mobile-nav"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <button className="scrim" tabIndex={-1} aria-label="Fechar menu" onClick={() => setOpen(false)} />
      )}
    </header>
  );
}

export function Hero({ assets = "/assets" }: { assets?: string }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <div className="intro">
          <a href="#espaco" className="city">
            <MapPin />
            São João da Boa Vista, SP
          </a>
          <h1 id="hero-title">
            Banho e tosa
            <br />
            com{" "}
            <span>
              carinho.
              <svg viewBox="0 0 300 25" aria-hidden="true" preserveAspectRatio="none">
                <path
                  fill="#ffbc36"
                  d="M2 18Q113 -9 288 8Q298 9 298 15Q298 18 290 17Q160 6 11 25Q-2 27 2 18"
                />
              </svg>
            </span>
          </h1>
          <p>Deixe seu melhor amigo limpo, cheiroso e feliz. Agende online em poucos cliques.</p>
          <a className="primary hero-cta" href="#servicos">
            <CalendarDays />
            Agendar horário
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="blob" />
          <img
            className="golden"
            src={assets + "/golden.webp"}
            alt=""
            width="1402"
            height="1122"
            fetchPriority="high"
          />
          <svg className="heart" viewBox="0 0 90 82" fill="none">
            <path
              d="M20 76C18 63-9 13 13 7 26 3 34 24 35 34 53 1 91 10 78 36 70 52 47 59 21 76Z"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="6.2"
            />
          </svg>
          <svg
            className="rays"
            viewBox="0 0 90 84"
            fill="none"
            stroke="currentColor"
            strokeWidth="9"
            strokeLinecap="round"
          >
            <path d="m40 49-28-20M61 32l-8-24M31 73 7 75" />
          </svg>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <i key={n} className={"bubble bub" + n} />
          ))}
        </div>
      </div>
      <svg className="wave" preserveAspectRatio="none" viewBox="0 0 1440 72" aria-hidden="true">
        <path d="M0 38C240 92 436 1 711 30c252 27 403 73 729-16v58H0Z" fill="white" />
      </svg>
    </section>
  );
}

const icons = [Bath, Scissors, ScissorsLineDashed, Droplets];
export function Services({
  size,
  changeSize,
  selected,
  choose,
}: {
  size: number;
  changeSize: (n: number) => void;
  selected: number | null;
  choose: (n: number) => void;
}) {
  return (
    <section id="servicos" className="wrap services" aria-labelledby="service-title">
      <div className="section-line">
        <h2 id="service-title">
          Nossos serviços <Paw />
        </h2>
        <div className="size-picker">
          <span>Porte do pet</span>
          <div className="segment" role="group" aria-label="Porte do pet">
            {sizes.map((s, i) => (
              <button type="button" key={s} aria-pressed={size === i} onClick={() => changeSize(i)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="tiles" aria-live="polite">
        {services.map((s, i) => {
          const Icon = icons[i];
          const { duration, price } = quote(i, size);
          return (
            <button
              className={"tile card" + i}
              key={s.name}
              aria-pressed={selected === i}
              onClick={() => choose(i)}
            >
              <span aria-hidden="true" className="badge">
                <Icon />
              </span>
              <span className="tile-name">{s.name}</span>
              <span className="time">
                <Clock3 />
                {durationLabel(duration)}
              </span>
              <span className="price">R$ {price}</span>
              <span className="dog-shot" aria-hidden="true" />
              {selected === i && (
                <span className="checked">
                  <Check />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="hint">
        {demo ? "Preços e horários de demonstração. " : ""}Selecione um serviço para escolher o profissional e
        o horário.
      </p>
    </section>
  );
}

export function Team({ pick }: { pick: (i: number) => void }) {
  return (
    <section id="profissionais" className="wrap team">
      <h2>
        Nossos profissionais <Paw />
      </h2>
      <div className="team-grid">
        {team.map((p, i) => (
          <article key={p.name}>
            <div
              className={"portrait photo" + i}
              role="img"
              aria-label={"Retrato ilustrativo de " + p.name}
            />
            <div className="team-info">
              <h3>{p.name}</h3>
              <p>{p.specialty}</p>
              <button className="outline" onClick={() => pick(i)}>
                <CalendarDays />
                Agendar com {p.name.split(" ")[0]}
              </button>
            </div>
          </article>
        ))}
      </div>
      {demo && <p className="hint">Nomes, especialidades e imagens da equipe são ilustrativos.</p>}
    </section>
  );
}
export function Place({ fileMode = false }: { fileMode?: boolean }) {
  return (
    <>
      <section id="espaco" className="place">
        <div className="wrap location-grid">
          <figure>
            <div
              role="img"
              className="portrait photo3"
              aria-label="Ilustração de um pátio de creche com área de recreação para cães"
            />
            {demo && <figcaption>Imagem ilustrativa</figcaption>}
          </figure>
          <div className="address">
            <h2>Nosso espaço</h2>
            <p>
              Além do banho e tosa, a DeCão tem loja, clínica veterinária, creche e hotel para cães. Conheça o
              dia a dia da nossa equipe no{" "}
              <a href={insta} target="_blank" rel="noreferrer">
                Instagram
              </a>
              .
            </p>
            <a className="contact" href={mapLink} target="_blank" rel="noreferrer">
              <MapPin />
              <span>
                Av. Durval Nicolau, 956
                <br />
                São João da Boa Vista, SP
              </span>
            </a>
            <div className="contact">
              <Phone />
              <span>
                <a href="tel:+551936315515">(19) 3631-5515</a> ou{" "}
                <a href="tel:+551936336269">(19) 3633-6269</a>
              </span>
            </div>
            <a className="primary" href={mapLink} target="_blank" rel="noreferrer">
              <MapPin />
              Como chegar
            </a>
          </div>
        </div>
      </section>
      <footer className="wrap footer">
        <Logo />
        <span>Pet Shop e Clínica Veterinária</span>
        <a className="ig" href={fileMode ? "#inicio" : "/acessos.html"}>
          <LayoutGrid />
          {fileMode ? "Voltar ao início" : "Todos os acessos"}
        </a>
        <a className="ig" href={insta} target="_blank" rel="noreferrer">
          <Instagram />
          @clinicadecao
        </a>
      </footer>
    </>
  );
}
