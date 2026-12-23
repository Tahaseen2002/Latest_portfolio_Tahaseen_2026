"use client";

// The school story: six chapters, each with one thing to play with.
// The idea that ties them together is volume. The first headline is a chalk
// whisper, the last one fills the screen, and the meter in the bar grows with it.

import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { school } from "@/data/school";
import "@/app/school.css";

const EASE = [0.22, 1, 0.36, 1] as const;

// ---------- The meter in the top bar ----------
const BARS = [0.35, 0.6, 0.45, 0.85, 0.55, 1, 0.7, 0.9, 0.5, 0.75, 0.4, 0.6];

export function VoiceMeter() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const box = el?.closest<HTMLElement>(".place-scroll");
    if (!el || !box) return;
    const on = () => {
      const max = box.scrollHeight - box.clientHeight;
      el.style.setProperty("--v", String(max > 0 ? Math.min(1, box.scrollTop / max) : 0));
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, []);
  return (
    <span className="sc-voice" ref={ref} aria-hidden="true">
      <span className="hand">my voice</span>
      <span className="sc-bars">
        {BARS.map((h, i) => (
          <i key={i} style={{ "--h": h, animationDelay: `${i * -0.17}s` } as CSSProperties} />
        ))}
      </span>
    </span>
  );
}

export function Copy({ kicker, title, text, size }: { kicker: string; title: string; text: string; size: number }) {
  return (
    <motion.div className={`sc-copy sc-size-${size}`} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.7, ease: EASE }}>
      <p className="sc-kicker hand">{kicker}</p>
      <h2>{title}</h2>
      <p className="sc-text">{text}</p>
    </motion.div>
  );
}

// ---------- 1. The blackboard: wipe the dust off ----------
const COLS = 16;
const ROWS = 9;

function Blackboard() {
  const t = school.board;
  const board = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const duster = useRef<HTMLSpanElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const seen = useRef(new Set<number>());
  const cleanRef = useRef(false);
  const [clean, setClean] = useState(false);

  // Paint the chalk dust
  useEffect(() => {
    const c = canvas.current;
    const el = board.current;
    if (!c || !el) return;
    let lastW = 0;
    const paint = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      // Phones resize the height while scrolling: only repaint for a real change
      if (cleanRef.current || w === lastW) return;
      lastW = w;
      seen.current.clear();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = w * dpr;
      c.height = h * dpr;
      const g = c.getContext("2d");
      if (!g) return;
      g.scale(dpr, dpr);
      g.fillStyle = "#3c5a4d";
      g.fillRect(0, 0, w, h);
      g.lineCap = "round";
      for (let i = 0; i < 90; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const len = 120 + Math.random() * 260;
        g.strokeStyle = `rgba(226, 236, 226, ${0.02 + Math.random() * 0.045})`;
        g.lineWidth = 18 + Math.random() * 46;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + len / 2, y - 40 + Math.random() * 80, x + len, y - 20 + Math.random() * 40);
        g.stroke();
      }
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const finish = useCallback(() => {
    cleanRef.current = true;
    setClean(true);
  }, []);

  const wipe = (e: RPointerEvent) => {
    const el = board.current;
    const g = canvas.current?.getContext("2d");
    if (!el || !g || cleanRef.current) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const from = last.current ?? { x, y };
    const width = Math.max(84, r.width * 0.085);
    if (duster.current) {
      duster.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${Math.max(-16, Math.min(16, (x - from.x) * 0.5))}deg)`;
      duster.current.style.opacity = "1";
    }
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round";
    g.lineJoin = "round";
    for (const [w, a] of [[width, 0.35], [width * 0.72, 1]] as const) {
      g.strokeStyle = `rgba(0,0,0,${a})`;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.lineTo(x + 0.01, y);
      g.stroke();
    }
    // Which parts of the board have been wiped
    const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 24));
    for (let i = 0; i <= steps; i++) {
      const px = from.x + ((x - from.x) * i) / steps;
      const py = from.y + ((y - from.y) * i) / steps;
      const cx = Math.min(COLS - 1, Math.max(0, Math.floor((px / r.width) * COLS)));
      const cy = Math.min(ROWS - 1, Math.max(0, Math.floor((py / r.height) * ROWS)));
      seen.current.add(cy * COLS + cx);
    }
    last.current = { x, y };
    if (seen.current.size > COLS * ROWS * 0.36) finish();
  };

  const lift = () => {
    last.current = null;
    if (duster.current) duster.current.style.opacity = "0";
  };

  return (
    <section ref={board} className={`sc-board ${clean ? "is-clean" : ""}`} onPointerMove={wipe} onPointerDown={wipe} onPointerLeave={lift} onPointerCancel={lift} onPointerUp={(e) => e.pointerType !== "mouse" && lift()}>
      <div className="sc-thoughts hand" aria-hidden="true">
        {t.thoughts.map((q, i) => (
          <span key={q} className={`t${i + 1}`}>
            {q}
          </span>
        ))}
      </div>
      <canvas ref={canvas} className="sc-dust" aria-hidden="true" />
      <div className="sc-board-copy">
        <p className="sc-kicker hand">{t.kicker}</p>
        <h1 className="hand">{t.title}</h1>
        <p className="sc-text">{clean ? t.done : t.text}</p>
        {!clean && (
          <button className="sc-chalk-btn hand" onClick={finish} data-cursor="Wipe">
            {t.hint}
          </button>
        )}
      </div>
      <span ref={duster} className="sc-duster" aria-hidden="true" />
      <span className="sc-ledge" aria-hidden="true">
        <i /> <i /> <i />
      </span>
    </section>
  );
}

// ---------- 2. The answer sheet: four bubbles, four years ----------
function AnswerSheet() {
  const t = school.exam;
  const [filled, setFilled] = useState<boolean[]>(() => t.years.map(() => false));
  const all = filled.every(Boolean);
  return (
    <motion.div className="sc-sheet" initial={{ opacity: 0, y: 60, rotate: 7 }} whileInView={{ opacity: 1, y: 0, rotate: 2 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: "spring", stiffness: 90, damping: 15 }}>
      <p className="sc-sheet-title">{t.sheet}</p>
      {t.years.map((y, i) => (
        <button key={y} className="sc-row" aria-pressed={filled[i]} onClick={() => setFilled((f) => f.map((v, k) => (k === i ? !v : v)))} data-cursor={filled[i] ? "Erase" : "Fill"}>
          <span className="sc-row-n">{i + 1}</span>
          <span className="sc-row-label">{y}</span>
          <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
            <circle cx="24" cy="24" r="17" />
            <motion.path d="M12 18 L30 10 L11 27 L37 14 L12 35 L38 22 L18 39 L38 30 L27 40" initial={false} animate={{ pathLength: filled[i] ? 1 : 0, opacity: filled[i] ? 1 : 0 }} transition={{ duration: 0.45, ease: "easeInOut", opacity: { duration: 0.05 } }} />
          </svg>
        </button>
      ))}
      <p className="sc-sheet-foot hand" aria-live="polite">
        {all ? t.done : t.hint}
      </p>
      <AnimatePresence>
        {all && (
          <motion.span className="sc-stamp" aria-hidden="true" initial={{ opacity: 0, scale: 2.4, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: -13 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 22, delay: 0.4 }}>
            <b>4 years</b>
            scholarship
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ---------- 3. Handball: throw past the gloves ----------
function Handball() {
  const t = school.handball;
  const court = useRef<HTMLDivElement>(null);
  const goal = useRef<HTMLButtonElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const keeper = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const [score, setScore] = useState({ goals: 0, saves: 0 });
  const [call, setCall] = useState<string | null>(null);
  const [net, setNet] = useState<{ x: number; y: number; n: number } | null>(null);
  const reduce = useReducedMotion();

  const shoot = async (fx: number, fy: number) => {
    const c = court.current;
    const g = goal.current;
    const b = ball.current;
    const k = keeper.current;
    if (busy.current || !c || !g || !b || !k) return;
    busy.current = true;
    setCall(null);
    const cr = c.getBoundingClientRect();
    const gr = g.getBoundingClientRect();
    const br = b.getBoundingClientRect();
    const tx = gr.left + gr.width * fx - (br.left + br.width / 2);
    const ty = gr.top + gr.height * fy - (br.top + br.height / 2);
    const lob = Math.min(ty - cr.height * 0.08, -cr.height * 0.3);
    await animate(b, { x: [0, tx * 0.55, tx], y: [0, lob, ty], scale: [1, 0.8, 0.52], rotate: [0, 300, 620] }, { duration: reduce ? 0 : 0.62, ease: "easeOut" });

    const kr = k.getBoundingClientRect();
    const now = b.getBoundingClientRect();
    const bx = now.left + now.width / 2;
    const by = now.top + now.height / 2;
    const saved = bx > kr.left - 4 && bx < kr.right + 4 && by > kr.top - 4 && by < kr.bottom + 4;
    if (saved) {
      setScore((s) => ({ ...s, saves: s.saves + 1 }));
      setCall("Saved! Throw again.");
      await animate(b, { x: tx * 0.4, y: cr.height * 0.12, scale: 0.9, rotate: 420 }, { duration: reduce ? 0 : 0.3, ease: "easeIn" });
    } else {
      setScore((s) => ({ ...s, goals: s.goals + 1 }));
      setCall("Goal!");
      setNet({ x: fx * 100, y: fy * 100, n: Date.now() });
      await animate(b, { y: ty + gr.height * (1 - fy) - 14 }, { duration: reduce ? 0 : 0.28, ease: "easeIn" });
    }
    await animate(b, { opacity: 0 }, { duration: 0.12, delay: 0.08 });
    await animate(b, { x: 0, y: 0, scale: 1, rotate: 0 }, { duration: 0 });
    busy.current = false;
    animate(b, { opacity: 1 }, { duration: 0.12 });
  };

  return (
    <motion.div ref={court} className="sc-court" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease: EASE }}>
      <div className="sc-score" aria-live="polite">
        <span>
          <b>{score.goals}</b> {score.goals === 1 ? "goal" : "goals"}
        </span>
        <span>
          <b>{score.saves}</b> saved
        </span>
      </div>
      <button
        ref={goal}
        className="sc-goal"
        aria-label="Throw the ball at the goal"
        data-cursor="Throw"
        onClick={(e) => {
          // detail 0 = keyboard: throw at a random spot
          if (e.detail === 0) return void shoot(0.12 + Math.random() * 0.76, 0.2 + Math.random() * 0.6);
          const r = e.currentTarget.getBoundingClientRect();
          void shoot(Math.min(0.94, Math.max(0.06, (e.clientX - r.left) / r.width)), Math.min(0.88, Math.max(0.12, (e.clientY - r.top) / r.height)));
        }}
      >
        <span className="sc-net">{net && <i key={net.n} style={{ left: `${net.x}%`, top: `${net.y}%` }} />}</span>
        <span className="sc-keeper" ref={keeper}>
          <Glove />
          <Glove flip />
        </span>
      </button>
      <svg className="sc-lines" viewBox="0 0 600 170" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6 H600" />
        <path d="M40 6 C 60 100, 540 100, 560 6" />
        <path d="M-40 60 C 60 165, 540 165, 640 60" strokeDasharray="18 14" />
      </svg>
      <span className="sc-ball" ref={ball} aria-hidden="true">
        <svg viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="28" fill="#f4c542" />
          <path d="M30 2 C 18 18 18 42 30 58 M2 30 C 18 20 42 20 58 30 M9 11 C 22 24 24 42 14 53 M51 11 C 38 24 36 42 46 53" fill="none" stroke="#a5480f" strokeWidth="2.6" />
        </svg>
      </span>
      <p className="sc-call hand" aria-live="polite">
        {call ?? t.hint}
      </p>
    </motion.div>
  );
}

function Glove({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 50 62" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden="true">
      <path d="M14 58 V40 C6 36 3 28 4 23 C5 18 11 19 12 24 L14 29 V9 C14 3 21 3 21 9 V6 C21 0 29 0 29 6 V9 C29 4 37 4 37 10 V14 C37 10 45 10 45 16 V36 C45 44 41 46 40 48 V58 Z" fill="#fff" stroke="#1b2a4a" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M14 50 H40" stroke="#e5533d" strokeWidth="7" />
    </svg>
  );
}

// ---------- 4. The stage: pull the rope, move the light ----------
function Stage() {
  const t = school.stage;
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  const light = (x: number) => {
    stage.current?.style.setProperty("--sx", `${x}%`);
    setAct(x < 50 ? 0 : 1);
  };
  const pull = () => {
    setOpen((o) => !o);
    light(26);
  };

  return (
    <div
      ref={stage}
      className={`sc-stage ${open ? "is-open" : ""}`}
      onPointerMove={(e) => {
        if (!open) return;
        const r = e.currentTarget.getBoundingClientRect();
        light(Math.min(88, Math.max(12, ((e.clientX - r.left) / r.width) * 100)));
      }}
    >
      <div className="sc-scene">
        <span className="sc-beam" aria-hidden="true" />
        <span className="sc-pool" aria-hidden="true" />
        {t.acts.map((a, i) => (
          <button key={a} className={`sc-act sc-act-${i} ${open && act === i ? "is-lit" : ""}`} tabIndex={open ? 0 : -1} onFocus={() => open && light(i ? 74 : 26)} onClick={() => light(i ? 74 : 26)} aria-label={`Light up ${a}`}>
            {a.split("").map((ch, k) => (
              <span key={k} style={{ animationDelay: `${k * 0.11}s` }}>
                {ch}
              </span>
            ))}
          </button>
        ))}
      </div>
      <span className="sc-curtain left" aria-hidden="true" />
      <span className="sc-curtain right" aria-hidden="true" />
      <span className="sc-valance" aria-hidden="true" />
      <button className="sc-rope" onClick={pull} aria-expanded={open} aria-label={open ? "Close the curtain" : "Open the curtain"} data-cursor="Pull">
        <i />
      </button>
      <p className="sc-stage-hint hand">{open ? t.hintOpen : t.hint}</p>
    </div>
  );
}

// ---------- 5. The result: a reel that climbs to 10 ----------
const REEL = ["?", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
const BITS = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2;
  const far = 0.65 + ((i * 7) % 10) / 14;
  return { x: Math.cos(a) * 330 * far, y: Math.sin(a) * 190 * far - 60, r: (i * 97) % 360, c: ["#e5533d", "#f4c542", "#2f7d5b", "#2563eb", "#d9778c"][i % 5] };
});

function Result() {
  const t = school.result;
  const [run, setRun] = useState(0);
  const [landed, setLanded] = useState(false);
  const reduce = useReducedMotion();
  return (
    <div className="sc-result">
      <div className="sc-score10" role="img" aria-label="10 out of 10">
        <span className="sc-reel">
          <motion.span key={run} initial={{ y: "0%" }} animate={{ y: run ? `${(-100 * (REEL.length - 1)) / REEL.length}%` : "0%" }} transition={{ duration: reduce ? 0 : 1.9, ease: [0.3, 0, 0.1, 1] }} onAnimationComplete={() => run > 0 && setLanded(true)}>
            {REEL.map((n) => (
              <b key={n}>{n}</b>
            ))}
          </motion.span>
        </span>
        <span className="sc-of">/10</span>
        {landed && !reduce && BITS.map((b, i) => <motion.i key={`${run}-${i}`} className="sc-bit" style={{ background: b.c }} initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: b.x, y: [0, b.y, b.y + 170], rotate: b.r + 360, opacity: [1, 1, 0] }} transition={{ duration: 1.7, ease: "easeOut" }} />)}
      </div>
      <button
        className="w-btn dark"
        data-cursor="Reveal"
        onClick={() => {
          setLanded(false);
          setRun((r) => r + 1);
        }}
      >
        {landed ? t.again : t.hint}
      </button>
    </div>
  );
}

// ---------- 6. Paper people: unfold a crowd ----------
const DOLL = "M50 6 a17 17 0 1 1 -0.1 0 Z M36 44 H64 C78 46 90 60 100 62 V76 C86 76 76 68 70 64 L74 118 H62 L56 164 H44 L38 118 H26 L30 64 C24 68 14 76 0 76 V62 C10 60 22 46 36 44 Z";
const DOLL_COLORS = ["#2f7d5b", "#e0a12e", "#7a5aa6", "#e5533d", "#2563eb", "#d9778c", "#c26a3a"];

function PaperPeople() {
  const t = school.friends;
  const [step, setStep] = useState(0);
  const end = step === t.steps.length - 1;
  return (
    <div className="sc-people">
      <button className="sc-chain" onClick={() => setStep(end ? 0 : step + 1)} data-cursor={end ? "Fold" : "Unfold"} aria-label={end ? "Fold the paper people" : "Unfold the next paper people"}>
        {DOLL_COLORS.map((c, i) => {
          const d = i - 3;
          const on = Math.abs(d) <= step;
          return (
            <motion.svg
              key={c}
              viewBox="0 0 100 170"
              initial={false}
              style={{ originX: d < 0 ? 1 : d > 0 ? 0 : 0.5, originY: 1, zIndex: 4 - Math.abs(d) }}
              animate={d === 0 ? { scale: 0.76 + step * 0.08 } : { rotateY: on ? 0 : d < 0 ? 92 : -92, opacity: on ? 1 : 0, scale: 0.76 + step * 0.08, x: `${d * (step * 8 - 24)}%` }}
              transition={{ type: "spring", stiffness: 130, damping: 15 }}
              aria-hidden="true"
            >
              <path d={DOLL} fill={c} />
              <path d="M50 44 V164" stroke="rgba(0,0,0,0.14)" strokeWidth="1.5" strokeDasharray="4 4" />
            </motion.svg>
          );
        })}
      </button>
      <ol className="sc-steps" aria-live="polite">
        {t.steps.map((s, i) => (
          <li key={s} className={i <= step ? "on" : ""} aria-current={i === step ? "step" : undefined}>
            {s}
          </li>
        ))}
      </ol>
      {!end && <p className="sc-people-hint hand">{t.hint}</p>}
    </div>
  );
}

export default function SchoolStory({ onClose, onNext, nextTitle }: { onClose: () => void; onNext: () => void; nextTitle: string }) {
  return (
    <div className="sc">
      <Blackboard />
      <section className="cut sc-chapter sc-exam">
        <div className="sc-split">
          <Copy {...school.exam} size={2} />
          <AnswerSheet />
        </div>
      </section>
      <section className="cut sc-chapter sc-play">
        <div className="sc-split flip">
          <Copy {...school.handball} size={3} />
          <Handball />
        </div>
      </section>
      <section className="cut sc-chapter sc-show">
        <Copy {...school.stage} size={4} />
        <Stage />
      </section>
      <section className="cut sc-chapter sc-marks">
        <Copy {...school.result} size={4} />
        <Result />
      </section>
      <section className="cut sc-chapter sc-voice-end">
        <Copy {...school.friends} size={5} />
        <PaperPeople />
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
