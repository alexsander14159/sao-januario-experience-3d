import { Component, lazy, Suspense, useState, type ReactNode } from "react";

import { motion } from "framer-motion";
import {
  Sun,
  Moon,
  Maximize,
  Plus,
  Minus,
  RotateCcw,
  Compass,
  Ticket,
  ArrowRight,
  ArrowLeft,
  Columns2,
  Landmark,
  Box,
  X,
  Mouse,
  CalendarDays,
  Download,
  ChevronRight,
  Minimize,
  MapPin,
} from "lucide-react";
import { date, match, sectors, historyPoints, source } from "./data";
import { getLocation, locationLabel, type SeatChoice } from "./locations";
import { SeatPicker } from "./SeatPicker";
import "@fontsource-variable/manrope";
import "@fontsource/barlow-condensed/700.css";
import "./style.css";
// Carrega a cena 3D sob demanda, mantendo a interface leve no primeiro acesso.
const Scene = lazy(() => import("./Scene"));
// Preserva a interface quando o navegador não suporta a renderização 3D.
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
function Cross() {
  return (
    <svg width="40" viewBox="0 0 40 40" aria-hidden>
      <path
        fill="#dc1433"
        d="M10 1h20l-4 13 13-4v20l-13-4 4 13H10l4-13-13 4V10l13 4z"
      />
      <path stroke="white" strokeWidth="3" d="M20 7v26M7 20h26" />
    </svg>
  );
}
function Teams() {
  return (
    <div className="teams flex">
      <svg width="43" viewBox="0 0 44 50">
        <path
          d="M3 4L21 1l20 3v24Q39 41 22 48 5 41 3 28Z"
          stroke="white"
          strokeWidth="2"
          fill="black"
        />
        <path fill="white" d="M4 34L34 4l6 1v8L11 41Z" />
        <path
          fill="#ce1126"
          d="M10 8h9l-2 5 5-2v9l-5-2 2 5h-9l2-5-5 2v-9l5 2z"
        />
        <path fill="white" d="M22 34h13l-5 5h-6zm3-2 6-7v7z" />
      </svg>
      <svg width="42" viewBox="0 0 44 50">
        <path
          d="M2 6Q12 8 22 1Q32 8 42 6V23Q42 39 22 48Q2 39 2 23Z"
          fill="black"
          stroke="white"
          strokeWidth="2.5"
        />
        <path
          fill="white"
          d="M22 9l3.5 10h11L28 26l3 10-9-6-9 6 3-10-8.5-7h11z"
        />
      </svg>
    </div>
  );
}
// Detecta WebGL 2 antes de montar o canvas.
function available() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}
export default function App() {
  const [web, setWeb] = useState(available),
    [night, setNight] = useState(false),
    [view, setView] = useState(-1),
    [other, setOther] = useState(2),
    [mode, setMode] = useState("map"),
    [panel, setPanel] = useState(""),
    [point, setPoint] = useState(0),
    [qty, setQty] = useState(1),
    [code, setCode] = useState(""),
    [action, setAction] = useState({ kind: "reset" }),
    [full, setFull] = useState(false),
    [choices, setChoices] = useState<Record<number, SeatChoice>>({});
  // As duas perspectivas podem ser selecionadas independentemente por setor.
  function choose(id: number, choice: SeatChoice) {
    setChoices(previous => ({ ...previous, [id]: choice }));
  }
  const compare = mode === "compare",
    seat = view >= 0,
    s = sectors[view],
    article = historyPoints[point];
  // Centraliza a transição entre as áreas e limpa a seleção anterior.
  function change(next = "map", id = -1) {
    setMode(next);
    setView(id);
    setPanel("");
    setAction({ kind: "reset" });
    setQty(1);
  }
  // Marcadores têm funções diferentes nos modos de história e ingressos.
  function pick(id: number, choice?: SeatChoice) {
    if (mode === "history") {
      setPoint(id);
      setPanel("article");
    } else {
      if (choice) choose(id, choice);
      change("map", id);
    }
  }
  // Inicia apenas uma compra demonstrativa, sem pagamento ou reserva reais.
  function checkout(id: number) {
    change("map", id);
    setPanel("buy");
  }
  const nav = [
    ["map", "Estádio", Box],
    ["compare", "Comparar", Columns2],
    ["history", "História", Landmark],
  ] as const;
  return (
    <main className={night ? "night" : ""}>
      <header className="flex items-center justify-between">
        <button className="brand flex items-center" onClick={() => change()}>
          <Cross />
          <div>
            SÃO JANUÁRIO<small>EXPERIENCE 3D</small>
          </div>
        </button>
        <nav className="flex">
          {nav.map(([id, name, Icon]) => (
            <button
              key={id}
              className={mode === id ? "active" : ""}
              onClick={() => {
                change(id, id === "compare" ? 0 : -1);
                setOther(2);
              }}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <div className="switch flex">
            {[Sun, Moon].map((Icon, i) => (
              <button
                key={i}
                aria-label={i ? "Noite" : "Dia"}
                className={night === !!i ? "on" : ""}
                onClick={() => setNight(!!i)}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
          <button
            className="expand"
            aria-label="Tela cheia"
            onClick={async () => {
              if (document.fullscreenElement) await document.exitFullscreen();
              else await document.documentElement.requestFullscreen();
              setFull(!!document.fullscreenElement);
            }}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </header>
      <div className={"stage " + (compare ? "split" : "")}>
        {(compare ? [view, other] : [view]).map((id, i) => (
          <section key={i} className="relative flex-1 min-h-0">
            {web ? (
              <Boundary fail={() => setWeb(false)}>
                <Suspense
                  fallback={
                    <div className="fallback">Preparando São Januário…</div>
                  }
                >
                  <Scene
                    {...{
                      night,
                      mode,
                      view: id,
                      location: id >= 0 ? getLocation(id, choices[id]) : undefined,
                      select: pick,
                      action,
                      compare,
                    }}
                  />
                </Suspense>
              </Boundary>
            ) : (
              <div className="fallback">
                3D indisponível neste dispositivo.
                {!compare && !seat && (
                  <>
                    {(mode === "history" ? historyPoints : sectors).map(
                      (p, j) => (
                        <button key={j} onClick={() => pick(j)}>
                          {p.name} →
                        </button>
                      ),
                    )}
                  </>
                )}
              </div>
            )}
            {id >= 0 && <SeatPicker sector={id} choice={choices[id]} onChange={choice => choose(id, choice)} suffix={compare ? " — setor " + (i + 1) : ""} />}
            {compare && (
              <div className="compare bar">
                <select
                  aria-label={"Setor " + (i + 1)}
                  value={id}
                  onChange={(e) =>
                    (i ? setOther : setView)(Number(e.target.value))
                  }
                >
                  {sectors.map((p, j) => (
                    <option
                      key={j}
                      disabled={j === (i ? view : other)}
                      value={j}
                    >
                      {p.name}
                    </option>
                  ))}
                </select>
                <button className="red" onClick={() => checkout(id)}>
                  R$ {sectors[id].price} <Ticket />
                </button>
              </div>
            )}
          </section>
        ))}
      </div>
      {web && !seat && (
        <>
          <aside>
            <div>
              <button
                aria-label="Aproximar"
                onClick={() => setAction({ kind: "+" })}
              >
                <Plus />
              </button>
              <button
                aria-label="Afastar"
                onClick={() => setAction({ kind: "-" })}
              >
                <Minus />
              </button>
            </div>
            <button
              aria-label="Restaurar câmera"
              onClick={() => setAction({ kind: "reset" })}
            >
              <RotateCcw />
            </button>
            <button
              aria-label="Exploração livre"
              title="Exploração livre"
              className={mode === "free" ? "selected" : ""}
              onClick={() => (mode === "free" ? change() : setMode("free"))}
            >
              <Compass />
            </button>
          </aside>
          <div className="hint">
            {mode === "free" ? (
              "Exploração livre"
            ) : mode === "history" ? (
              "Selecione um ponto histórico"
            ) : (
              <>
                <Mouse size={16} />
                Arraste para girar
                <span />
                Role para aproximar
              </>
            )}
          </div>
        </>
      )}
      {!compare && (
        <div className="bottom bar">
          {seat ? (
            <>
              <button className="back" onClick={() => change()}>
                <ArrowLeft /> Voltar
              </button>
              <div>
                <small>VISÃO DO SETOR</small>
                <strong>{s.name}</strong>
                <small>{locationLabel(getLocation(view, choices[view]))}</small>
              </div>
              <b>R$ {s.price}</b>
            </>
          ) : (
            <>
              <Teams />
              <div>
                <small>BRASILEIRÃO SÉRIE A</small>
                <strong>{match}</strong>
              </div>
              <div className="date">
                <CalendarDays />
                {date}
              </div>
            </>
          )}
          <button
            className="red"
            onClick={() => setPanel(seat ? "buy" : "list")}
          >
            <Ticket />
            {seat ? "Escolher ingresso" : "Ingressos"}
            <ArrowRight />
          </button>
        </div>
      )}
      <footer>
        Projeto independente e não oficial • Simulação sem venda real
      </footer>
      {panel && (
        <div className="shade" onClick={() => setPanel("")}>
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              aria-label="Fechar"
              onClick={() => setPanel("")}
            >
              <X />
            </button>
            <small>
              SÃO JANUÁRIO • {panel === "article" ? "MEMÓRIA" : "SIMULAÇÃO"}
            </small>
            {panel === "article" ? (
              <>
                <h2>{article.name}</h2>
                <p>{article.body}</p>
                <a href={source} target="_blank" rel="noreferrer">
                  Fonte · ge, São Januário 90 anos ↗
                </a>
              </>
            ) : panel === "list" ? (
              <>
                <h2>Escolha seu setor</h2>
                {sectors.map((p, i) => (
                  <button className="row" key={i} onClick={() => pick(i)}>
                    <div>
                      {p.name}
                      <small>{p.left} disponíveis</small>
                    </div>
                    R$ {p.price}
                    <ChevronRight />
                  </button>
                ))}
              </>
            ) : (
              <>
                <h2>{panel === "buy" ? match : "Ingresso digital"}</h2>
                <p>
                  {panel === "done" && match + " • "}
                  {date}
                </p>
                <div className="row">
                  <MapPin />
                  <div>{s.name}<small>{locationLabel(getLocation(view, choices[view]))} • posição visual</small></div>
                  <b>R$ {s.price}</b>
                </div>
                {panel === "buy" ? (
                  <>
                    <div className="row">
                      Quantidade
                      <div className="flex items-center gap-4">
                        <button
                          aria-label="Diminuir quantidade"
                          disabled={qty === 1}
                          onClick={() => setQty(qty - 1)}
                        >
                          <Minus />
                        </button>
                        {qty}
                        <button
                          aria-label="Aumentar quantidade"
                          disabled={qty === 4}
                          onClick={() => setQty(qty + 1)}
                        >
                          <Plus />
                        </button>
                      </div>
                    </div>
                    <p>{s.left} disponíveis • Limite de 4 por compra</p>
                    <button
                      className="red"
                      onClick={() => {
                        setCode(
                          "SJ-" +
                            crypto
                              .getRandomValues(new Uint32Array(1))[0]
                              .toString(16)
                              .toUpperCase(),
                        );
                        setPanel("done");
                      }}
                    >
                      Simular compra • R$ {qty * s.price}
                      <ArrowRight />
                    </button>
                  </>
                ) : (
                  <>
                    <p>
                      {qty} ingresso(s) • Total R$ {qty * s.price}
                    </p>
                    <div className="barcode" />
                    <p>{code} • Sem validade para acesso</p>
                    <button className="red" onClick={() => window.print()}>
                      <Download />
                      Imprimir ou salvar PDF
                    </button>
                  </>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </main>
  );
}
