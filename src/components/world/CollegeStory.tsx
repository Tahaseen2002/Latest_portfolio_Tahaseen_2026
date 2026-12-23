"use client";

// The IIIT Nuzvid story: six years, from a shaky start to a job.
// Every chapter has one thing to play with; the meter in the bar counts the years.
// Shares its paper sections and headline styles with SchoolStory.

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { college } from "@/data/college";
import { Copy } from "./SchoolStory";
import "@/app/college.css";

// ---------- Six years in the top bar: 2 of PUC, 4 of B.Tech ----------
export function YearMeter() {
  const ref = useRef<HTMLSpanElement>(null);
  const [btech, setBtech] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const box = el?.closest<HTMLElement>(".place-scroll");
    if (!el || !box) return;
    const on = () => {
      const start = box.querySelector<HTMLElement>("[data-btech]");
      const max = box.scrollHeight - box.clientHeight;
      if (!start || max <= 0) return;
      const turn = start.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - box.clientHeight / 2;
      const s = box.scrollTop;
      const years = s < turn ? (2 * s) / turn : 2 + (4 * (s - turn)) / Math.max(1, max - turn);
      el.style.setProperty("--y", String(Math.min(6, Math.max(0.15, years))));
      setBtech(s >= turn);
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, []);
  return (
    <span className="cg-meter" ref={ref} aria-hidden="true">
      <span className="hand">{btech ? "B.Tech" : "PUC"}</span>
      <span className="cg-years">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <i key={i} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </span>
    </span>
  );
}

// ---------- 1. The pace: a line with hiccups in it ----------
const W = 1000;
const H = 300;
// Starts at the top (10/10), drops, stumbles, then climbs back
const lineY = (x: number) => {
  const drop = 40 + 185 / (1 + Math.exp(-(x - 0.24) * 26));
  const climb = 178 / (1 + Math.exp(-(x - 0.74) * 11));
  const hiccup = Math.exp(-(((x - 0.47) / 0.115) ** 2)) * 46 * Math.sin(x * 92);
  return drop - climb + hiccup;
};
const POINTS = Array.from({ length: 241 }, (_, i) => [i / 240, lineY(i / 240)] as const);
const toPath = (p: readonly (readonly [number, number])[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${(x * W).toFixed(1)} ${y.toFixed(1)}`).join(" ");
const FULL = toPath(POINTS);
// [when it pops, where it sits]
const HICS = [
  [0.392, 0.36, 0.52],
  [0.461, 0.455, 0.44],
  [0.529, 0.55, 0.52],
];

function Pace() {
  const t = college.pace;
  const [v, setV] = useState(0);
  const touched = useRef(false);
  const reduce = useReducedMotion();
  const y = lineY(v);
  const note = [...t.notes].reverse().find((n) => v >= n.at) ?? t.notes[0];

  // The pencil starts by itself, so it's clear that it moves
  useEffect(() => {
    if (reduce) return;
    const a = animate(0, 0.1, { delay: 1.1, duration: 1.1, ease: "easeInOut", onUpdate: (n) => !touched.current && setV(n) });
    return () => a.stop();
  }, [reduce]);

  return (
    <section className="cg-pace">
      <div className="cg-pace-copy">
        <p className="sc-kicker hand">{t.kicker}</p>
        <h1>{t.title}</h1>
        <p className="sc-text">{t.text}</p>
      </div>
      <div className="cg-graph">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={FULL} className="cg-ghost" />
          <path d={toPath([...POINTS.filter(([x]) => x < v), [v, y]])} className="cg-drawn" />
        </svg>
        {HICS.map(([x, left, top]) => (
          <span key={x} className={`cg-hic hand ${v > x ? "on" : ""}`} style={{ left: `${left * 100}%`, top: `${top * 100}%` }} aria-hidden="true">
            hic!
          </span>
        ))}
        <span className="cg-pencil" style={{ left: `${v * 100}%`, top: `${(y / H) * 100}%` }} aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <path d="M2 118 L12 84 L36 108 Z" fill="#f0cfa0" />
            <path d="M2 118 L6 105 L15 114 Z" fill="#1b2233" />
            <path d="M12 84 L84 12 L108 36 L36 108 Z" fill="#f4c542" />
            <path d="M20 92 L92 20 L100 28 L28 100 Z" fill="#dca22a" />
            <path d="M84 12 L94 2 Q98 -1 102 3 L117 18 Q121 22 118 26 L108 36 Z" fill="#e5533d" />
          </svg>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.002}
          value={v}
          aria-label={t.hint}
          aria-valuetext={note.text}
          data-cursor="Drag"
          onPointerDown={() => (touched.current = true)}
          onChange={(e) => {
            touched.current = true;
            setV(Number(e.target.value));
          }}
        />
      </div>
      <div className="cg-note" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={note.text} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.16 }}>
            {note.text}
          </motion.p>
        </AnimatePresence>
        <span className="hand">{t.hint}</span>
      </div>
    </section>
  );
}

// ---------- 2. First code: an editor that really runs ----------
function FirstCode() {
  const t = college.code;
  const [lang, setLang] = useState<"html" | "python">("html");
  const [name, setName] = useState("world");
  const field = (
    <input value={name} maxLength={16} size={Math.max(3, name.length)} onChange={(e) => setName(e.target.value)} aria-label={t.hint} spellCheck={false} autoComplete="off" />
  );
  return (
    <motion.div className="cg-editor" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div className="cg-tabs">
        {(["html", "python"] as const).map((l) => (
          <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
            {l === "html" ? "hello.html" : "hello.py"}
          </button>
        ))}
      </div>
      <p className="cg-line">
        {lang === "html" ? (
          <>
            <i>&lt;h1&gt;</i>Hello, {field}
            <i>&lt;/h1&gt;</i>
          </>
        ) : (
          <>
            <i>print</i>(&quot;Hello, {field}&quot;)
          </>
        )}
      </p>
      <div className={`cg-out ${lang}`} aria-live="polite">
        {lang === "html" ? <b>Hello, {name}</b> : <code>&gt;&gt;&gt; Hello, {name}</code>}
      </div>
      <p className="cg-hint hand">{t.hint}</p>
    </motion.div>
  );
}

// ---------- 3. The stack: push subjects, pop them off ----------
function BookStack() {
  const t = college.stack;
  const [stack, setStack] = useState<string[]>([]);
  const full = stack.length === t.books.length;
  return (
    <div className="cg-stack">
      <div className="cg-pile">
        <motion.div className="cg-lean" animate={{ rotate: stack.length > 2 ? (stack.length % 2 ? 1 : -1) * (stack.length - 1) * 0.25 : 0 }} transition={{ type: "spring", stiffness: 90, damping: 5 }}>
          <AnimatePresence>
            {stack.map((n, i) => {
              const b = t.books.find((x) => x.name === n)!;
              return (
                <motion.div key={n} className="cg-book" style={{ background: b.color, width: `${92 - ((i * 17) % 23)}%`, bottom: `${i * 16.4}%`, marginLeft: `${((i * 5) % 7) - 3}%` }} initial={{ y: -380, rotate: -9, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: -160, x: 160, rotate: 24, opacity: 0, transition: { duration: 0.3 } }} transition={{ type: "spring", stiffness: 260, damping: 19 }}>
                  {n}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
      <p className="cg-hint hand" aria-live="polite">
        {full ? t.full : t.hint}
      </p>
      <div className="cg-shelf">
        {t.books.map((b) => (
          <button key={b.name} disabled={stack.includes(b.name)} style={{ "--c": b.color } as React.CSSProperties} onClick={() => setStack((s) => (s.includes(b.name) ? s : [...s, b.name]))} data-cursor="Push">
            {b.name}
          </button>
        ))}
        <button className="cg-pop" disabled={!stack.length} onClick={() => setStack((s) => s.slice(0, -1))} data-cursor="Pop">
          Pop
        </button>
      </div>
    </div>
  );
}

// ---------- 4. NSS and yoga ----------
function Balance() {
  const t = college.balance;
  const [you, setYou] = useState(false);
  const [hold, setHold] = useState(false);
  return (
    <div className="cg-balance">
      <button className={`cg-nss ${you ? "is-you" : ""}`} onClick={() => setYou((y) => !y)} aria-label="Not me, but you. The NSS motto." data-cursor="Flip">
        <span className="cg-small">{you ? "but" : "Not"}</span>
        <span className="cg-tile">
          <b>ME</b>
          <b>YOU</b>
        </span>
        <span className="hand">{t.nss}</span>
      </button>
      <button
        className={`cg-yoga ${hold ? "is-in" : ""}`}
        data-cursor={hold ? "In…" : "Hold"}
        onPointerDown={() => setHold(true)}
        onPointerUp={() => setHold(false)}
        onPointerLeave={() => setHold(false)}
        onPointerCancel={() => setHold(false)}
        onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setHold(true)}
        onKeyUp={() => setHold(false)}
        onBlur={() => setHold(false)}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={t.yoga}
      >
        <span className="cg-dawn" />
        <span className="cg-sun">
          <i />
          <i />
        </span>
        <svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 80 Q120 10 260 70 T600 40 V160 H0 Z" fill="#7b86ad" />
          <path d="M0 120 Q160 60 330 110 T600 90 V160 H0 Z" fill="#3f4a73" />
        </svg>
        <span className="cg-breath hand">{hold ? t.yogaOut : t.yoga}</span>
      </button>
    </div>
  );
}

// ---------- 5. Frontend: one page, four layers ----------
function Layers() {
  const t = college.frontend;
  const [level, setLevel] = useState(0);
  const [likes, setLikes] = useState(0);
  const cards = level === 3 ? 3 : 1;
  return (
    <motion.div className="cg-layers" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div className="cg-browser">
        <div className="cg-chrome" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className={`cg-page l${level}`}>
          {Array.from({ length: cards }, (_, i) => (
            <motion.div layout key={i} className="cg-card" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.12, type: "spring", stiffness: 200, damping: 18 }}>
              <h3>{["My first page", "My next one", "And another"][i]}</h3>
              <p>Hello, I&apos;m Tahaseen.</p>
              <button onClick={() => level > 1 && setLikes((n) => n + 1)}>{level > 1 ? `♥ ${likes}` : "Like"}</button>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="cg-switches">
        {t.layers.map((l, i) => (
          <button key={l.name} className={i <= level ? "on" : ""} aria-pressed={i <= level} onClick={() => setLevel(i)}>
            {i > 0 && "+ "}
            {l.name}
          </button>
        ))}
      </div>
      <p className="cg-hint hand" aria-live="polite">
        {t.layers[level].note}
        {level === 0 && ` ${t.hint}.`}
      </p>
    </motion.div>
  );
}

// ---------- 6. The internship: six pages to tear off ----------
function Calendar() {
  const t = college.internship;
  const [torn, setTorn] = useState(0);
  const done = torn === 6;
  return (
    <div className="cg-cal-wrap">
      <button className="cg-cal" onClick={() => setTorn(done ? 0 : torn + 1)} data-cursor={done ? "Again" : "Tear"} aria-label={done ? `${t.done} Start again` : `Month ${torn + 1} of 6. ${t.hint}`}>
        <span className="cg-page-last">{t.done}</span>
        <AnimatePresence>
          {[5, 4, 3, 2, 1, 0].filter((m) => m >= torn).map((m) => (
            <motion.span key={m} className="cg-month" style={{ zIndex: 10 - m }} initial={{ opacity: 0 }} animate={{ opacity: 1, y: (m - torn) * 5, rotate: 0 }} exit={{ y: 330, x: m % 2 ? -90 : 90, rotate: m % 2 ? -32 : 32, opacity: 0, zIndex: 30 }} transition={{ duration: 0.55, ease: [0.5, 0, 0.9, 0.6], y: { duration: 0.5 } }}>
              Month
              <b>{m + 1}</b>
            </motion.span>
          ))}
        </AnimatePresence>
        <span className="cg-binding" aria-hidden="true" />
      </button>
      <p className="cg-hint hand" aria-live="polite">
        {done ? "Six months done." : t.hint}
      </p>
    </div>
  );
}

// ---------- 7. Placed: the first ID card, on its strap ----------
function FirstCard() {
  const t = college.placed;
  const swing = useMotionValue(0);
  const counter = useTransform(swing, (r) => r * -0.25);
  const reduce = useReducedMotion();
  const release = (velocity = 0) => void animate(swing, 0, reduce ? { duration: 0 } : { type: "spring", stiffness: 38, damping: 2.4, velocity });
  return (
    <motion.div className="cg-hang" initial="up" whileInView="down" viewport={{ once: true, amount: 0.25 }}>
      <motion.button
        className="cg-lanyard"
        style={{ rotate: swing }}
        variants={{ up: { y: -560 }, down: { y: 0 } }}
        transition={{ type: "spring", stiffness: 60, damping: 11 }}
        onPan={(_, i) => swing.set(Math.max(-38, Math.min(38, -i.offset.x / 8)))}
        onPanEnd={(_, i) => release(-i.velocity.x / 8)}
        onClick={(e) => e.detail === 0 && release(140)}
        onTap={() => release(130)}
        aria-label={t.hint}
        data-cursor="Swing"
      >
        <span className="cg-strap" />
        <motion.span className="cg-id" style={{ rotate: counter }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={t.photo} alt={t.alt} width={562} height={1000} draggable={false} />
          <span className="hand">{t.caption}</span>
        </motion.span>
      </motion.button>
    </motion.div>
  );
}

export default function CollegeStory({ onClose, onNext, nextTitle }: { onClose: () => void; onNext: () => void; nextTitle: string }) {
  return (
    <div className="sc cg">
      <Pace />
      <section className="cut sc-chapter cg-b1">
        <div className="sc-split">
          <Copy {...college.code} size={2} />
          <FirstCode />
        </div>
      </section>
      <section className="cut sc-chapter cg-b2" data-btech>
        <div className="sc-split flip">
          <Copy {...college.stack} size={3} />
          <BookStack />
        </div>
      </section>
      <section className="cut sc-chapter cg-b3">
        <Copy {...college.balance} size={4} />
        <Balance />
      </section>
      <section className="cut sc-chapter cg-b1">
        <div className="sc-split">
          <Copy {...college.frontend} size={3} />
          <Layers />
        </div>
      </section>
      <section className="cut sc-chapter cg-b2">
        <div className="sc-split flip">
          <Copy {...college.internship} size={3} />
          <Calendar />
        </div>
      </section>
      <section className="cut sc-chapter cg-b1 cg-placed">
        <Copy {...college.placed} size={5} />
        <FirstCard />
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
