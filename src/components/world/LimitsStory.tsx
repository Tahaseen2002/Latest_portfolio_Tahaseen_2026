"use client";

// The CodingLimits story: one release, from v0.1 to v1.0.
// Each chapter is one part of building a product. The version in the bar
// climbs as you scroll. Shares its paper sections with SchoolStory.

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { codinglimits } from "@/data/codinglimits";
import { Copy } from "./SchoolStory";
import "@/app/limits.css";

// ---------- The version in the top bar ----------
export function VersionMeter() {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(1);
  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>(".place-scroll");
    if (!box) return;
    const on = () => {
      const max = box.scrollHeight - box.clientHeight;
      setV(max > 0 ? Math.min(10, 1 + Math.floor((box.scrollTop / max) * 9 + 0.02)) : 1);
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, []);
  return (
    <span className="cl-version" ref={ref} aria-hidden="true">
      <span className="cl-ticks">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className={i < v ? "on" : ""} />
        ))}
      </span>
      <b>{v === 10 ? "v1.0" : `v0.${v}`}</b>
    </span>
  );
}

// ---------- 1. The departure board ----------
const CELLS = 13;
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const pad = (s: string) => s.toUpperCase().padEnd(CELLS, " ").split("");

function Board() {
  const t = codinglimits.move;
  const [there, setThere] = useState(false);
  const [rows, setRows] = useState(() => t.before.map(pad));
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const reduce = useReducedMotion();
  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  const depart = () => {
    const target = (there ? t.before : t.after).map(pad);
    setThere(!there);
    if (timer.current) clearInterval(timer.current);
    if (reduce) return setRows(target);
    let step = 0;
    timer.current = setInterval(() => {
      step++;
      // Letters settle from left to right, row after row
      const settled = (r: number, c: number) => step >= 6 + c * 1.5 + r * 6;
      setRows(target.map((row, r) => row.map((ch, c) => (settled(r, c) ? ch : ABC[(step * 7 + c * 5 + r * 11) % 26]))));
      if (settled(t.rows.length - 1, CELLS - 1) && timer.current) clearInterval(timer.current);
    }, 48);
  };

  return (
    <section className="cl-move">
      <div className="cl-move-copy">
        <p className="sc-kicker hand">{t.kicker}</p>
        <h1>{t.title}</h1>
        <p className="sc-text">{t.text}</p>
      </div>
      <div className="cl-board">
        <p className="sr-only" aria-live="polite">
          {(there ? t.after : t.before).join(", ")}
        </p>
        {rows.map((row, r) => (
          <div key={r} className="cl-row" aria-hidden="true">
            <span>{t.rows[r]}</span>
            <div>
              {row.map((ch, c) => (
                <i key={c}>
                  <b key={ch}>{ch}</b>
                </i>
              ))}
            </div>
          </div>
        ))}
        <button className="cl-depart" onClick={depart} data-cursor="Go">
          {there ? t.back : t.hint}
        </button>
      </div>
    </section>
  );
}

// ---------- 2. A request, down through the stack and back ----------
function Request() {
  const t = codinglimits.backend;
  const [token, setToken] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [up, setUp] = useState(false);
  const [end, setEnd] = useState<"ok" | "no" | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => timers.current.forEach(clearTimeout);
  useEffect(() => stop, []);

  const send = () => {
    stop();
    setEnd(null);
    setUp(false);
    // Down to the database and back up, or turned around at the guard
    const down = token ? [0, 1, 2, 3, 4] : [0, 1];
    const back = token ? [3, 2, 1, 0] : [0];
    timers.current = [
      ...down.map((n, i) => setTimeout(() => setAt(n), i * 620)),
      ...back.map((n, i) =>
        setTimeout(
          () => {
            setUp(true);
            setAt(n);
          },
          down.length * 620 + 150 + i * 190,
        ),
      ),
      setTimeout(() => setEnd(token ? "ok" : "no"), down.length * 620 + 150 + back.length * 190),
    ];
  };

  return (
    <motion.div className={`cl-request ${end ?? ""}`} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div className="cl-layers">
        {t.layers.map((l, i) => (
          <div key={l.name} className={`cl-layer ${at === i ? "on" : ""} ${at === i && i === 1 && !token ? "bad" : ""}`}>
            <b>{l.name}</b>
            <span>{at === i && !up ? l.says : l.role}</span>
          </div>
        ))}
        {at !== null && <motion.i className={`cl-packet ${up ? (token ? "ok" : "no") : ""}`} initial={false} animate={{ top: `${at * 20 + 10}%` }} transition={{ type: "spring", stiffness: 210, damping: 22 }} />}
      </div>
      <p className="cl-status" aria-live="polite">
        {end ? t[end] : at === null ? "GET /candidates" : "GET /candidates …"}
      </p>
      <div className="cl-send">
        <label>
          <input type="checkbox" checked={token} onChange={(e) => setToken(e.target.checked)} />
          <i />
          {t.token}
        </label>
        <button className="cl-btn" onClick={send} data-cursor="Send">
          {t.hint}
        </button>
      </div>
    </motion.div>
  );
}

// ---------- 3. From the sketch to the product ----------
const PEOPLE = [
  { n: "Candidate A", m: 94, c: "#e5533d" },
  { n: "Candidate B", m: 81, c: "#2f7d5b" },
  { n: "Candidate C", m: 67, c: "#7a5aa6" },
];

function Wipe() {
  const t = codinglimits.build;
  const [x, setX] = useState(28);
  return (
    <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div className="cl-wipe" style={{ "--x": `${x}%` } as CSSProperties}>
        <div className="cl-sketch hand" aria-hidden="true">
          <p className="s-search">{t.notes[0]}</p>
          {PEOPLE.map((p, i) => (
            <p key={p.n} className="s-row">
              <i />
              {i === 0 ? t.notes[1] : i === 2 ? t.notes[2] : ""}
            </p>
          ))}
        </div>
        <span className="cl-tag l">{t.asked}</span>
        <div className="cl-product" aria-hidden="true">
          <p className="p-top">
            <b>Talsy</b>
            <span>Recruiter</span>
          </p>
          <p className="p-search">React developer</p>
          {PEOPLE.map((p) => (
            <p key={p.n} className="p-row">
              <i style={{ background: p.c }} />
              <b>{p.n}</b>
              <span>{p.m}% match</span>
            </p>
          ))}
        </div>
        <span className="cl-tag r">{t.shipped}</span>
        <span className="cl-handle" aria-hidden="true">
          <svg viewBox="0 0 44 44">
            <path d="M17 13 L8 22 L17 31 M27 13 L36 22 L27 31" />
          </svg>
        </span>
        <input type="range" min={0} max={100} step={0.5} value={100 - x} onChange={(e) => setX(100 - Number(e.target.value))} aria-label={t.hint} aria-valuetext={`${Math.round(100 - x)}% sketch, ${Math.round(x)}% product`} data-cursor="Drag" />
      </div>
      <p className="cl-hint hand">{t.hint}</p>
    </motion.div>
  );
}

// ---------- 4. Live feedback: tap a comment, fix the screen ----------
function Feedback() {
  const t = codinglimits.feedback;
  const [fixed, setFixed] = useState<number[]>([]);
  const has = (i: number) => fixed.includes(i);
  const all = fixed.length === t.notes.length;
  return (
    <motion.div className="cl-feedback" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div className={`cl-app ${has(0) ? "f0" : ""} ${has(1) ? "f1" : ""} ${has(2) ? "f2" : ""}`} aria-hidden="true">
        <p className="a-title">Frontend developer</p>
        <p className="a-sub">3 people applied for this role</p>
        {[PEOPLE[1], PEOPLE[2], PEOPLE[0]].map((p) => (
          <motion.p layout key={p.n} className="a-row" style={{ order: has(2) ? 100 - p.m : 0 }} transition={{ type: "spring", stiffness: 200, damping: 22 }}>
            <i style={{ background: p.c }} />
            <b>{p.n}</b>
            <span>{p.m === 94 ? "Best match" : `${p.m}%`}</span>
          </motion.p>
        ))}
        <motion.span layout className="a-btn">
          Invite
        </motion.span>
      </div>
      <div className="cl-comments">
        {t.notes.map((n, i) => (
          <motion.button key={n} initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.5 + i * 0.25, type: "spring", stiffness: 260, damping: 17 }} className={has(i) ? "done" : ""} aria-pressed={has(i)} onClick={() => setFixed((f) => (f.includes(i) ? f.filter((k) => k !== i) : [...f, i]))} data-cursor={has(i) ? "Undo" : "Fix"}>
            {n}
            <b>{has(i) ? "Fixed ✓" : "Fix"}</b>
          </motion.button>
        ))}
      </div>
      <p className="cl-hint hand" aria-live="polite">
        {all ? t.done : t.hint} <small>{t.example}</small>
      </p>
    </motion.div>
  );
}

// ---------- 5. Mentoring: my cursor, in the visitor's editor ----------
function Mentor() {
  const t = codinglimits.mentor;
  const [line, setLine] = useState(0);
  return (
    <motion.div className="cl-pair" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div className="cl-code">
        {t.lines.map((l, i) => (
          <button key={i} className={i === line ? "on" : ""} aria-pressed={i === line} onClick={() => setLine(i)} onFocus={() => setLine(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setLine(i)}>
            <span>{i + 1}</span>
            <code>{l.code}</code>
          </button>
        ))}
        <motion.span className="cl-cursor" initial={false} animate={{ top: `${(line + 0.62) * 20}%`, left: `${[66, 74, 48, 82, 24][line]}%` }} transition={{ type: "spring", stiffness: 120, damping: 15 }} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path d="M3 2 L21 11 L12.5 13 L9 21 Z" />
          </svg>
          <b>Tahaseen</b>
        </motion.span>
      </div>
      <div className="cl-tip" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={line} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.14 }}>
            {t.lines[line].tip}
          </motion.p>
        </AnimatePresence>
      </div>
      <p className="cl-hint hand">{t.hint}</p>
    </motion.div>
  );
}

// ---------- 6. The one-way ticket: punch it, mark by mark ----------
function Ticket() {
  const t = codinglimits.travel;
  const [holes, setHoles] = useState<number[]>([]);
  const all = holes.length === t.marks.length;
  return (
    <div className="cl-travel">
      <motion.div className="cl-ticket" initial={{ opacity: 0, y: 70, rotate: -7 }} whileInView={{ opacity: 1, y: 0, rotate: -1.5 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: "spring", stiffness: 110, damping: 15 }}>
        <p className="cl-trip">
          <b>{t.from}</b>
          <svg viewBox="0 0 80 24" aria-label="to" role="img">
            <path d="M3 12 H74 M64 3 L75 12 L64 21" />
          </svg>
          <b>{t.to}</b>
          <span>{t.kind}</span>
        </p>
        <div className="cl-marks">
          {t.marks.map((m, i) => (
            <button key={m} className={holes.includes(i) ? "on" : ""} aria-pressed={holes.includes(i)} onClick={() => setHoles((h) => (h.includes(i) ? h.filter((k) => k !== i) : [...h, i]))} data-cursor="Punch">
              <i />
              {m}
            </button>
          ))}
        </div>
      </motion.div>
      <p className="cl-hint hand" aria-live="polite">
        {all ? t.done : t.hint}
      </p>
    </div>
  );
}

// ---------- 7. Ship it ----------
function Ship() {
  const t = codinglimits.ship;
  const [step, setStep] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);
  const live = step > t.log.length;
  const run = () => {
    if (timer.current) clearInterval(timer.current);
    let n = 1;
    setStep(n);
    timer.current = setInterval(() => {
      setStep(++n);
      if (n > t.log.length && timer.current) clearInterval(timer.current);
    }, 430);
  };
  return (
    <div className={`cl-ship ${live ? "is-live" : ""}`}>
      <button className="cl-launch" onClick={run} disabled={step > 0 && !live} data-cursor="Ship">
        {live ? "v1.0 is live" : step ? "Shipping…" : t.hint}
      </button>
      <ol className="cl-log" aria-live="polite">
        {t.log.map((l, i) => (
          <li key={l} className={i < step ? "on" : ""}>
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path d="M4 10.5 L8.5 15 L16.5 5.5" />
            </svg>
            {l}
          </li>
        ))}
      </ol>
      <div className="cl-stats">
        {t.stats.map((s) => (
          <p key={s.label}>
            <b>{s.value}</b>
            {s.label}
          </p>
        ))}
      </div>
      <div className="cl-photos">
        {t.photos.map((p) => (
          <figure key={p.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
            <figcaption className="hand">{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function LimitsStory({ onClose, onNext, nextTitle }: { onClose: () => void; onNext: () => void; nextTitle: string }) {
  return (
    <div className="sc cl">
      <Board />
      <section className="cut sc-chapter cl-b1">
        <div className="sc-split">
          <Copy {...codinglimits.backend} size={2} />
          <Request />
        </div>
      </section>
      <section className="cut sc-chapter cl-b2">
        <div className="sc-split flip">
          <Copy {...codinglimits.build} size={3} />
          <Wipe />
        </div>
      </section>
      <section className="cut sc-chapter cl-b1">
        <div className="sc-split">
          <Copy {...codinglimits.feedback} size={3} />
          <Feedback />
        </div>
      </section>
      <section className="cut sc-chapter cl-b2">
        <div className="sc-split flip">
          <Copy {...codinglimits.mentor} size={3} />
          <Mentor />
        </div>
      </section>
      <section className="cut sc-chapter cl-b3">
        <Copy {...codinglimits.travel} size={4} />
        <Ticket />
      </section>
      <section className="cut sc-chapter cl-navy">
        <Copy {...codinglimits.ship} size={5} />
        <Ship />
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
