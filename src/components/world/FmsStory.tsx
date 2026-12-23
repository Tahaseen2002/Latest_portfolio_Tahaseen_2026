"use client";

// The FMS story: one day in Hyderabad, from the campus gate in the morning
// to a scooty ride late at night. The clock in the bar moves as you scroll.
// Shares its paper sections and headline styles with SchoolStory.

import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as RPointerEvent } from "react";
import { fms } from "@/data/fms";
import { Copy } from "./SchoolStory";
import "@/app/fms.css";

// ---------- The clock in the top bar: 7:00 AM to 2:00 AM ----------
export function DayClock() {
  const ref = useRef<HTMLSpanElement>(null);
  const [time, setTime] = useState("7:00 AM");
  useEffect(() => {
    const el = ref.current;
    const box = el?.closest<HTMLElement>(".place-scroll");
    if (!el || !box) return;
    const on = () => {
      const max = box.scrollHeight - box.clientHeight;
      const p = max > 0 ? Math.min(1, box.scrollTop / max) : 0;
      const mins = Math.round((420 + p * 19 * 60) / 10) * 10;
      const h = Math.floor(mins / 60) % 24;
      el.style.setProperty("--p", String(p));
      setTime(`${h % 12 || 12}:${String(mins % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`);
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, []);
  return (
    <span className="fm-clock" ref={ref} aria-hidden="true">
      <span className="fm-arc">
        <i />
      </span>
      <b>{time}</b>
    </span>
  );
}

// ---------- 1. The gate, and the city behind it ----------
const minaret = (x: number) => `M${x - 9} 330 V128 H${x - 13} V118 H${x - 9} V74 H${x - 13} V65 H${x - 9} V44 Q${x - 11} 30 ${x} 16 Q${x + 11} 30 ${x + 9} 44 V65 H${x + 13} V74 H${x + 9} V118 H${x + 13} V128 H${x + 9} V330 Z`;

function Gate() {
  const t = fms.arrive;
  const [open, setOpen] = useState(false);
  return (
    <section className={`fm-arrive ${open ? "is-open" : ""}`}>
      <div className="fm-arrive-copy">
        <p className="sc-kicker hand">{t.kicker}</p>
        <h1>{t.title}</h1>
        <p className="sc-text">{t.text}</p>
      </div>
      <div className="fm-view">
        <span className="fm-sun" aria-hidden="true" />
        <span className="fm-cityname" aria-hidden="true">
          {t.city}
        </span>
        <svg className="fm-skyline" viewBox="0 0 1400 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g className="fm-far">
            <path d="M0 330 V250 H70 V190 H140 V236 H190 V150 H262 V222 H330 V176 H396 V330 Z M1010 330 V168 H1072 V214 H1120 V130 H1196 V196 H1256 V156 H1322 V228 H1400 V330 Z" />
            <path d="M396 330 Q520 214 640 262 T900 236 T1010 330 Z" />
          </g>
          <g className="fm-mid">
            {/* Domes on the left, glass towers on the right */}
            <path d="M110 330 V262 H126 V246 Q126 196 174 178 V164 V178 Q222 196 222 246 V262 H238 V330 Z M262 330 V282 Q262 250 294 238 Q326 250 326 282 V330 Z" />
            <path d="M1050 330 V120 Q1096 96 1142 120 V330 Z M1160 330 V190 L1236 160 V330 Z M1256 330 V226 H1330 V330 Z" />
            <path className="fm-windows" d="M1062 150 H1130 M1062 176 H1130 M1062 202 H1130 M1062 228 H1130 M1062 254 H1130 M1062 280 H1130 M1172 210 H1224 M1172 236 H1224 M1172 262 H1224 M1172 288 H1224" />
          </g>
          {/* Charminar */}
          <g className="fm-char">
            <path d={`${minaret(592)} ${minaret(668)} ${minaret(732)} ${minaret(808)}`} />
            <path d="M592 330 V176 H808 V330 H758 V262 Q758 214 700 200 Q642 214 642 262 V330 Z" />
            <path d="M600 176 V156 H800 V176 Z" />
            <path className="fm-windows" d="M612 166 H788" strokeDasharray="7 8" />
          </g>
        </svg>
        <div className="fm-wall" aria-hidden="true">
          <span />
          <span />
        </div>
        <button className="fm-gate" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close the campus gate" : t.hint} data-cursor={open ? "Close" : "Open"}>
          <span className="fm-arch">{t.gate}</span>
          <span className="fm-leaf l" />
          <span className="fm-leaf r" />
          {!open && <span className="fm-gate-hint hand">{t.hint}</span>}
        </button>
      </div>
    </section>
  );
}

// ---------- 2. Two lists: assigned, and not assigned ----------
function Lists() {
  const t = fms.intern;
  const [ticked, setTicked] = useState<string[]>([]);
  const toggle = (s: string) => setTicked((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));
  const more = t.assigned.every((a) => ticked.includes(a));
  const row = (s: string) => (
    <button key={s} className="fm-task" aria-pressed={ticked.includes(s)} onClick={() => toggle(s)} data-cursor="Tick">
      <svg viewBox="0 0 34 34" width="30" height="30" aria-hidden="true">
        <rect x="4" y="6" width="24" height="24" rx="4" />
        <motion.path d="M9 18 L15 25 L31 4" initial={false} animate={{ pathLength: ticked.includes(s) ? 1 : 0, opacity: ticked.includes(s) ? 1 : 0 }} transition={{ duration: 0.3, opacity: { duration: 0.05 } }} />
      </svg>
      <span>{s}</span>
    </button>
  );
  return (
    <div className="fm-lists">
      <motion.div className="fm-list" initial={{ opacity: 0, y: 50, rotate: -5 }} whileInView={{ opacity: 1, y: 0, rotate: -1.5 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: "spring", stiffness: 90, damping: 15 }}>
        <p className="fm-list-title">{t.assignedTitle}</p>
        {t.assigned.map(row)}
        {!more && <p className="fm-hint hand">{t.hint}</p>}
      </motion.div>
      <motion.div className="fm-list extra" initial={false} animate={more ? { y: 0, rotate: 2, opacity: 1 } : { y: -190, rotate: 0, opacity: 0 }} transition={{ type: "spring", stiffness: 95, damping: 14 }} inert={!more}>
        <p className="fm-list-title">{t.extraTitle}</p>
        {t.extra.map(row)}
      </motion.div>
    </div>
  );
}

// ---------- 3. The rebuild: flip every screen to Next.js ----------
const TILES = Array.from({ length: 12 }, (_, i) => ((i + Math.floor(i / 4)) % 2 ? "React" : "Angular"));

function Rebuild() {
  const t = fms.poc;
  const [on, setOn] = useState<number[]>([]);
  const flip = (i: number) => setOn((l) => (l.includes(i) ? l : [...l, i]));
  const done = on.length === TILES.length;
  return (
    <motion.div className={`fm-rebuild ${done ? "is-done" : ""}`} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div
        className="fm-tiles"
        onPointerMove={(e) => {
          // A finger stays tied to the first tile it touched: look up the one under it
          const i = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-tile]")?.dataset.tile;
          if (i) flip(Number(i));
        }}
      >
        {TILES.map((n, i) => (
          <button key={i} data-tile={i} className={`fm-tile ${n.toLowerCase()} ${on.includes(i) ? "on" : ""}`} onClick={() => flip(i)} aria-label={on.includes(i) ? "Next.js screen" : `Move this ${n} screen to Next.js`}>
            <span>{n}</span>
            <span>Next.js</span>
          </button>
        ))}
      </div>
      <p className="fm-base">{t.base}</p>
      <p className="fm-hint hand" aria-live="polite">
        {done ? t.done : t.hint}
        {done && (
          <button className="fm-link" onClick={() => setOn([])}>
            Again
          </button>
        )}
      </p>
    </motion.div>
  );
}

// ---------- 4. The offer: sign on the line ----------
const SIGNATURE = "M70 92 C 92 28 126 20 112 62 C 104 92 84 108 98 84 C 118 58 140 58 134 80 C 130 98 150 92 160 74 C 172 52 190 34 184 62 C 180 88 176 104 192 80 C 206 62 220 64 216 80 C 214 94 236 88 250 70 C 268 50 282 66 268 82 C 262 96 300 88 336 66";

function Offer() {
  const t = fms.offer;
  const [path, setPath] = useState("");
  const [signed, setSigned] = useState(false);
  const pad = useRef<SVGSVGElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const length = useRef(0);

  const point = (e: RPointerEvent) => {
    const r = pad.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 400, y: ((e.clientY - r.top) / r.height) * 130 };
  };
  const down = (e: RPointerEvent) => {
    if (signed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    last.current = p;
    setPath((d) => `${d} M${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  };
  const move = (e: RPointerEvent) => {
    if (!last.current || signed) return;
    const p = point(e);
    length.current += Math.hypot(p.x - last.current.x, p.y - last.current.y);
    last.current = p;
    setPath((d) => `${d} L${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  };
  const up = () => {
    last.current = null;
    if (length.current > 160) setSigned(true);
  };

  return (
    <motion.div className="fm-offer" initial={{ opacity: 0, y: 60, rotate: -6 }} whileInView={{ opacity: 1, y: 0, rotate: -1.5 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: "spring", stiffness: 90, damping: 15 }}>
      <p className="fm-role" aria-live="polite">
        <span className={signed ? "was" : ""}>Intern</span>
        <AnimatePresence>
          {signed && (
            <motion.b initial={{ opacity: 0, scale: 1.7, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.35 }}>
              Full-time
            </motion.b>
          )}
        </AnimatePresence>
      </p>
      <svg ref={pad} className="fm-pad" viewBox="0 0 400 130" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-cursor={signed ? undefined : "Sign"} role="img" aria-label="Signature line">
        <path d="M30 108 H370" className="fm-dots" />
        {path === "auto" ? <motion.path d={SIGNATURE} className="fm-ink" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} onAnimationComplete={() => setSigned(true)} /> : path && <path d={path} className="fm-ink" />}
      </svg>
      <p className="fm-hint hand">
        {signed ? t.done : t.hint}
        {path !== "auto" && !signed && (
          <button className="fm-link" onClick={() => setPath("auto")}>
            {t.auto}
          </button>
        )}
      </p>
    </motion.div>
  );
}

// ---------- 5. The portal: a small dashboard on made-up numbers ----------
type Country = "US" | "Canada";
type Measure = "Revenue" | "Sales";
const SAMPLE: Record<Country, Record<Measure, number[]>> = {
  US: { Revenue: [62, 48, 81, 55, 94, 70, 43, 88], Sales: [410, 335, 560, 372, 640, 505, 298, 588] },
  Canada: { Revenue: [38, 57, 44, 71, 52, 33, 66, 49], Sales: [262, 401, 318, 487, 366, 240, 455, 341] },
};
const AXIS: Record<Measure, { max: number; ticks: number[]; fmt: (n: number) => string; unit: string }> = {
  Revenue: { max: 100, ticks: [0, 50, 100], fmt: (n) => (n ? `$${n}k` : "$0"), unit: "Revenue" },
  Sales: { max: 800, ticks: [0, 400, 800], fmt: (n) => String(n), unit: "Orders" },
};

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="fm-choice" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} aria-pressed={o === value} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

function Portal() {
  const [country, setCountry] = useState<Country>("US");
  const [measure, setMeasure] = useState<Measure>("Revenue");
  const [view, setView] = useState<"Graph" | "Table">("Graph");
  const [hover, setHover] = useState<number | null>(null);
  const data = SAMPLE[country][measure];
  const axis = AXIS[measure];
  return (
    <motion.div className="fm-portal" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8 }}>
      <div className="fm-filters">
        <Choice label="Country" options={["US", "Canada"] as const} value={country} onChange={setCountry} />
        <Choice label="Measure" options={["Revenue", "Sales"] as const} value={measure} onChange={setMeasure} />
        <Choice label="View" options={["Graph", "Table"] as const} value={view} onChange={setView} />
      </div>
      <p className="fm-chart-title">
        {measure} by store, {country} <span>Sample data, not real figures</span>
      </p>
      {view === "Graph" ? (
        <div className="fm-chart" onPointerLeave={() => setHover(null)}>
          {axis.ticks.map((v) => (
            <span key={v} className="fm-grid" style={{ bottom: `${(v / axis.max) * 100}%` }}>
              <i>{axis.fmt(v)}</i>
            </span>
          ))}
          <div className="fm-bars">
            {data.map((v, i) => (
              <button key={i} className="fm-bar" onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(i)} aria-label={`Store ${i + 1}: ${axis.fmt(v)}`}>
                <motion.span initial={{ height: 0 }} whileInView={{ height: `${(v / axis.max) * 100}%` }} animate={{ height: `${(v / axis.max) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 17, delay: i * 0.03 }}>
                  {hover === i && (
                    <em>
                      <b>{axis.fmt(v)}</b> Store {i + 1}
                    </em>
                  )}
                </motion.span>
                <small>{i + 1}</small>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <table className="fm-table">
          <thead>
            <tr>
              <th>Store</th>
              <th>{axis.unit}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((v, i) => (
              <tr key={i}>
                <td>Store {i + 1}</td>
                <td>{axis.fmt(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </motion.div>
  );
}

// ---------- 6. The party: light the bulbs ----------
const BULBS = ["#ffcf4a", "#ff7a66", "#7fd6ff", "#ffcf4a", "#b79bff", "#7ee2a8", "#ff7a66", "#ffcf4a", "#7fd6ff"];

function Party() {
  const t = fms.friends;
  const [lit, setLit] = useState<number[]>([]);
  const light = (i: number) => setLit((l) => (l.includes(i) ? l : [...l, i]));
  const all = lit.length === BULBS.length;
  return (
    <div className={`fm-party ${all ? "is-all" : ""}`} style={{ "--lit": lit.length / BULBS.length } as CSSProperties}>
      <div className="fm-string">
        <svg viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 6 Q500 130 1000 6" />
        </svg>
        {BULBS.map((c, i) => {
          const x = (i + 0.5) / BULBS.length;
          return (
            <button key={i} className={`fm-bulb ${lit.includes(i) ? "on" : ""}`} style={{ left: `${x * 100}%`, top: `${((6 + 248 * x * (1 - x)) / 90) * 100}%`, "--c": c, animationDelay: `${i * 0.13}s` } as CSSProperties} onPointerEnter={(e) => e.pointerType === "mouse" && light(i)} onClick={() => light(i)} aria-label={`Light bulb ${i + 1}`} />
          );
        })}
      </div>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={t.photo} alt={t.alt} width={1000} height={750} loading="lazy" />
        <figcaption className="hand" aria-live="polite">
          {all ? t.caption : t.hint}
        </figcaption>
      </figure>
    </div>
  );
}

// ---------- 7. The ride ----------
type Phase = "ready" | "fallen" | "done";
const FALL_AT = 46;

function Ride() {
  const t = fms.ride;
  const scene = useRef<HTMLDivElement>(null);
  const holding = useRef(false);
  const road = useRef({ d: 0, speed: 0, fell: false });
  const [phase, setPhase] = useState<Phase>("ready");
  const phaseRef = useRef<Phase>("ready");
  const [note, setNote] = useState(0);
  const go = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  // The road only runs while the scene is on screen
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    let raf = 0;
    let before = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000 || 0);
      before = now;
      const r = road.current;
      const target = holding.current && phaseRef.current === "ready" ? 13 : 0;
      r.speed += (target - r.speed) * Math.min(1, dt * (target ? 2 : 3.5));
      if (r.speed > 0.02) {
        r.d = Math.min(100, r.d + r.speed * dt);
        el.style.setProperty("--d", r.d.toFixed(3));
        el.style.setProperty("--spin", `${(r.d * 190) % 360}deg`);
        if (!r.fell && r.d >= FALL_AT) {
          r.fell = true;
          r.speed = 0;
          holding.current = false;
          go("fallen");
        }
        if (r.d >= 100 && phaseRef.current !== "done") {
          r.speed = 0;
          holding.current = false;
          go("done");
        }
        // After the fall, wait on that note until the rider is back up
        let n = 0;
        t.notes.forEach((x, i) => r.d >= x.at && (n = i));
        setNote(n);
      }
      el.classList.toggle("is-moving", r.speed > 1);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        before = performance.now();
        raf = requestAnimationFrame(tick);
      } else holding.current = false;
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [t.notes]);

  // Letting go after a fall also counts as a click, so remember which phase
  // the press began in and ignore clicks that started in another one.
  const pressedIn = useRef<Phase | null>(null);
  const press = () => {
    pressedIn.current = phase;
    if (phase === "ready") holding.current = true;
  };
  const release = () => {
    holding.current = false;
  };
  const click = (e: ReactMouseEvent) => {
    const from = pressedIn.current;
    if (e.detail > 0) pressedIn.current = null;
    if (from && from !== phase) return;
    if (phase === "fallen") {
      road.current.d = 52;
      scene.current?.style.setProperty("--d", "52");
      setNote(3);
      go("ready");
    } else if (phase === "done") {
      road.current = { d: 0, speed: 0, fell: false };
      scene.current?.style.setProperty("--d", "0");
      setNote(0);
      go("ready");
    }
  };

  return (
    <div className={`fm-ride is-${phase}`} ref={scene}>
      <span className="fm-stars" />
      <span className="fm-moon" />
      <span className="fm-dawn" />
      <span className="fm-hills far" />
      <span className="fm-hills near" />
      <svg className="fm-peak" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 300 Q120 250 210 130 Q270 40 330 30 Q390 40 440 130 Q500 250 600 300 Z" />
      </svg>
      <span className="fm-lamps" />
      <span className="fm-road" />
      <div className="fm-rider" aria-hidden="true">
        <span className="fm-light" />
        <svg viewBox="0 0 200 170">
          <g className="fm-wheel" style={{ transformOrigin: "42px 142px" }}>
            <circle cx="42" cy="142" r="21" />
            <path d="M42 126 V158 M26 142 H58" />
          </g>
          <g className="fm-wheel" style={{ transformOrigin: "160px 142px" }}>
            <circle cx="160" cy="142" r="21" />
            <path d="M160 126 V158 M144 142 H176" />
          </g>
          <path d="M160 142 L144 62" stroke="#c9cfdf" strokeWidth="7" strokeLinecap="round" />
          <path d="M14 128 Q10 98 46 94 H98 Q104 122 122 124 L134 122 L132 60 Q146 58 152 72 L158 112 Q142 116 138 136 H76 Q66 112 42 114 Q24 116 14 128 Z" fill="#e5533d" />
          <path d="M34 92 Q36 82 50 82 H92 Q102 84 100 94 H36 Z" fill="#20264a" />
          <path d="M144 62 L132 46 M144 60 L156 62" stroke="#c9cfdf" strokeWidth="6" strokeLinecap="round" />
          <path d="M74 80 L112 88 L116 122" fill="none" stroke="#3d4b8c" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M72 76 L84 44" stroke="#f4c542" strokeWidth="28" strokeLinecap="round" />
          <path d="M86 44 L108 62 L134 50" fill="none" stroke="#dca22a" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="92" cy="17" r="17" fill="#f1f4ea" />
          <path d="M96 10 H109 Q111 20 106 24 H98 Z" fill="#20264a" />
        </svg>
      </div>
      <div className="fm-ride-ui">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={note} aria-live="polite" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.16 }}>
            {t.notes[note].text}
          </motion.p>
        </AnimatePresence>
        <button
          className="fm-throttle"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            press();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && press()}
          onKeyUp={() => {
            release();
            setTimeout(() => (pressedIn.current = null));
          }}
          onBlur={release}
          onClick={click}
          onContextMenu={(e) => e.preventDefault()}
        >
          {phase === "fallen" ? t.up : phase === "done" ? t.again : t.hold}
        </button>
      </div>
    </div>
  );
}

function StoreCount() {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  return (
    <motion.p
      className="fm-count"
      viewport={{ once: true, amount: 0.6 }}
      onViewportEnter={() => {
        const el = ref.current;
        if (el && !reduce) animate(0, 1000, { duration: 1.4, ease: "easeOut", onUpdate: (n) => (el.textContent = Math.round(n).toLocaleString("en-US")) });
      }}
    >
      <b>
        <span ref={ref}>1,000</span>+
      </b>
      stores across the US and Canada
    </motion.p>
  );
}

export default function FmsStory({ onClose, onNext, nextTitle }: { onClose: () => void; onNext: () => void; nextTitle: string }) {
  return (
    <div className="sc fm">
      <Gate />
      <section className="cut sc-chapter fm-b1">
        <div className="sc-split">
          <Copy {...fms.intern} size={2} />
          <Lists />
        </div>
      </section>
      <section className="cut sc-chapter fm-b2">
        <div className="sc-split flip">
          <Copy {...fms.poc} size={3} />
          <Rebuild />
        </div>
      </section>
      <section className="cut sc-chapter fm-b1">
        <div className="sc-split">
          <Copy {...fms.offer} size={3} />
          <Offer />
        </div>
      </section>
      <section className="cut sc-chapter fm-b3">
        <Copy {...fms.portal} size={4} />
        <StoreCount />
        <Portal />
      </section>
      <section className="cut sc-chapter fm-dusk">
        <Copy {...fms.friends} size={4} />
        <Party />
      </section>
      <section className="cut sc-chapter fm-night">
        <Copy {...fms.ride} size={5} />
        <Ride />
        <p className="fm-end">{fms.ride.end}</p>
        <div className="place-end sc-end">
          <button className="w-btn" onClick={onClose} data-cursor="Back">
            ← Back to the map
          </button>
          <button className="w-btn dark" onClick={onNext} data-cursor="Next">
            Next stop: {nextTitle} →
          </button>
        </div>
      </section>
    </div>
  );
}
