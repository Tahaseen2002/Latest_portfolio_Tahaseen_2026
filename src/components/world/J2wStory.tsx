"use client";

// The J2W story: from full stack to applied AI, one project per chapter.
// The dot on the little track in the bar goes round as you scroll.
// Shares its paper sections and headline styles with SchoolStory.

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { j2w } from "@/data/j2w";
import { Copy } from "./SchoolStory";
import "@/app/j2w.css";

// ---------- The track in the top bar ----------
export function LapMeter() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const box = el?.closest<HTMLElement>(".place-scroll");
    if (!el || !box) return;
    const on = () => {
      const max = box.scrollHeight - box.clientHeight;
      el.style.setProperty("--p", String(max > 0 ? Math.min(1, box.scrollTop / max) : 0));
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, []);
  const lap = "M50 6 H94 A16 16 0 0 1 94 38 H26 A16 16 0 0 1 26 6 Z";
  return (
    <span className="jw-lap" ref={ref} aria-hidden="true">
      <span className="hand">the run</span>
      <svg viewBox="0 0 120 44" width="96" height="36">
        <path d={lap} pathLength={100} />
        <path d={lap} pathLength={100} className="done" />
      </svg>
    </span>
  );
}

// ---------- 1. The start: one tap, one step ----------
function Track() {
  const t = j2w.start;
  const [step, setStep] = useState(0);
  const done = step >= t.steps;
  return (
    <section className={`jw-start ${done ? "is-done" : ""}`}>
      <div className="jw-start-copy">
        <p className="sc-kicker hand">{t.kicker}</p>
        <h1>{t.title}</h1>
        <p className="sc-text">{t.text}</p>
      </div>
      <div className="jw-track">
        <span className="jw-word" aria-live="polite">
          {done ? t.to : t.from}
        </span>
        <span className="jw-line start" />
        <span className="jw-line finish" />
        <span className="jw-tape" />
        {Array.from({ length: step }, (_, i) => (
          <motion.svg key={i} className="jw-print" viewBox="0 0 70 30" style={{ left: `${10 + (i * 82) / t.steps}%`, top: i % 2 ? "14.5%" : "4%" }} initial={{ opacity: 0, scale: 1.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.16 }} aria-hidden="true">
            <path d="M25 6 Q50 -1 63 7 Q71 15 63 23 Q50 31 25 24 Q30 15 25 6 Z M3 9 Q3 5 9 5 H18 Q23 15 18 25 H9 Q3 25 3 21 Z" />
          </motion.svg>
        ))}
        <button className="jw-btn" onClick={() => setStep(done ? 0 : step + 1)} data-cursor="Run">
          {done ? t.again : t.hint}
        </button>
      </div>
    </section>
  );
}

// ---------- 2. The inventory POC: take stock, watch it run low ----------
const FULL = 6;

function Shelves() {
  const t = j2w.pocs;
  const [stock, setStock] = useState(() => t.items.map((_, i) => FULL - i));
  const set = (i: number, n: number) => setStock((s) => s.map((v, k) => (k === i ? n : v)));
  return (
    <motion.div className="jw-shelves" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      {t.items.map((name, i) => {
        const low = stock[i] < 3;
        return (
          <div key={name} className="jw-shelf">
            <button className="jw-boxes" onClick={() => set(i, Math.max(0, stock[i] - 1))} disabled={!stock[i]} aria-label={`Take one from ${name}. ${stock[i]} left`} data-cursor="Take">
              <AnimatePresence initial={false}>
                {Array.from({ length: stock[i] }, (_, k) => (
                  <motion.i key={k} initial={{ y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ x: 60, y: -50, rotate: 25, opacity: 0, transition: { duration: 0.25 } }} transition={{ type: "spring", stiffness: 300, damping: 20, delay: k * 0.04 }} />
                ))}
              </AnimatePresence>
            </button>
            <p className={low ? "low" : ""} aria-live="polite">
              <b>{name}</b>
              <span>{low ? `${t.low}: ${stock[i]} left` : `${stock[i]} in stock`}</span>
              {low && <button onClick={() => set(i, FULL)}>{t.refill}</button>}
            </p>
          </div>
        );
      })}
      <p className="jw-hint hand">{t.hint}</p>
    </motion.div>
  );
}

// ---------- 3. Talk2Data: answers from the table, or not at all ----------
function AskData() {
  const t = j2w.talk;
  const [i, setI] = useState<number | null>(null);
  const cur = i === null ? null : t.questions[i];
  const outside = !!cur && cur.use.length === 0;
  return (
    <motion.div className={`jw-ask ${outside ? "is-outside" : ""}`} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}>
      <div className="jw-perimeter">
        <span>{t.perimeter}</span>
        <table>
          <thead>
            <tr>
              {t.columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r, k) => (
              <tr key={k} className={cur?.use.includes(k) ? "hit" : ""}>
                {r.map((c, n) => (
                  <td key={n}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="jw-reply" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={i ?? "none"} className={cur ? "" : "hand"} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {cur ? cur.a : t.hint}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="jw-questions">
        {t.questions.map((q, k) => (
          <button key={q.q} aria-pressed={i === k} onClick={() => setI(k)} data-cursor="Ask">
            {q.q}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

// ---------- 4. LTS: three pipelines, one run you can follow and break ----------
const SERVICES = 108;
const BATCH = 18;
const TRACKED = 4; // the service the log follows

function Pipelines() {
  const t = j2w.lts;
  const [pick, setPick] = useState(0);
  const [at, setAt] = useState(-1); // -1 = not started, steps.length = report
  const c = t.cases[pick];
  const end = c.steps.length;
  const busy = at >= 0 && at < end;
  const over = at >= end;
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => setAt(at + 1), 850);
    return () => clearTimeout(id);
  }, [at, busy]);

  const now = busy ? c.steps[at] : undefined;
  const last = c.steps[Math.min(at, end - 1)];
  const active = now ? now[0] : over ? last[0] : 0;
  const ran = c.steps.slice(0, Math.max(0, at + 1));
  const task = (s: number, k: number) => {
    if (now && now[0] === s && now[1] === k) return now[3] ? "bad" : "now";
    const hit = ran.filter((r) => r[0] === s && r[1] === k).at(-1);
    return hit ? (hit[3] ? "bad" : "ok") : "";
  };
  // Batches move on while the log follows one service
  const service = (i: number) => {
    if (at < 1 || end === 1) return "";
    if (over) return i === TRACKED && c.failed ? "bad" : "ok";
    if (at < 4) return "branch";
    if (i === TRACKED) return at === 4 ? "now" : c.steps.slice(0, at + 1).some((r) => r[3]) ? "bad" : at === end - 1 ? "ok" : "fix";
    const batch = Math.floor(i / BATCH);
    return batch < at - 4 ? "ok" : batch === at - 4 ? "now" : "branch";
  };

  return (
    <motion.div className="jw-lts" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7 }}>
      <div className="jw-lts-bar">
        <div role="group" aria-label={t.pick}>
          <span>{t.pick}</span>
          {t.cases.map((x, i) => (
            <button
              key={x.name}
              aria-pressed={pick === i}
              onClick={() => {
                setPick(i);
                setAt(-1);
              }}
              data-cursor="Pick"
            >
              {x.name}
            </button>
          ))}
        </div>
        <button className="jw-btn" onClick={() => setAt(0)} disabled={busy} data-cursor="Run">
          {busy ? t.running : over ? t.again : t.hint}
        </button>
      </div>
      <p className={`jw-log ${(now ?? (over ? last : undefined))?.[3] ? "bad" : ""}`} aria-live="polite">
        {at < 0 ? t.idle : last[2]}
      </p>
      <ol className="jw-stages">
        {t.stages.map((s, i) => (
          <li key={s.name} className={at >= 0 && active === i ? "on" : ""} data-open={active === i}>
            <h3>
              <i>{i + 1}</i>
              {s.name}
            </h3>
            <p>{s.job}</p>
            <ul>
              {s.tasks.map((x, k) => (
                <li key={x} className={task(i, k)}>
                  {x}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="jw-out">
        <div>
          <div className="jw-services" role="img" aria-label={`${SERVICES} sample services, built in batches of ${BATCH}`}>
            {Array.from({ length: SERVICES }, (_, i) => (
              <i key={i} className={service(i)} />
            ))}
          </div>
          <p className="jw-key">
            <span className="branch">Queued</span>
            <span className="now">Building</span>
            <span className="fix">Resolving</span>
            <span className="ok">Passed</span>
            <span className="bad">Failed</span>
          </p>
        </div>
        <div className={`jw-report ${over ? "is-in" : ""}`} aria-live="polite">
          <h3>{t.report}</h3>
          <p className="jw-count">
            <span>
              <b>{over ? c.passed : "–"}</b>passed
            </span>
            <span>
              <b>{over ? c.failed : "–"}</b>failed
            </span>
          </p>
          <p>{over ? c.note : "Created by the LTS Pipeline when every service has finished."}</p>
        </div>
      </div>
      <small>{t.sample}</small>
    </motion.div>
  );
}

// The technical facts under a chapter
function Spec({ rows }: { rows: string[][] }) {
  return (
    <dl className="jw-spec">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// ---------- 5. AssessAI: 3,700 candidates, 3,700 dots ----------
type Exam = "idle" | "on" | "done";

function ExamHall() {
  const t = j2w.assess;
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [exam, setExam] = useState<Exam>("idle");
  const [caught, setCaught] = useState(0);
  // Everything the drawing needs, kept out of React
  const hall = useRef({ w: 0, h: 0, cols: 1, cell: 1, began: 0, exam: "idle" as Exam, red: [] as number[], green: new Set<number>(), next: 0, full: null as HTMLCanvasElement | null });

  const where = useCallback((i: number) => {
    const s = hall.current;
    const rows = Math.ceil(t.count / s.cols);
    return { x: ((i % s.cols) + 0.5) * (s.w / s.cols), y: (Math.floor(i / s.cols) + 0.5) * (s.h / rows) };
  }, [t.count]);

  const draw = useCallback(
    (now: number) => {
      const c = canvas.current;
      const g = c?.getContext("2d");
      const s = hall.current;
      if (!c || !g || !s.w) return;
      const dpr = c.width / s.w;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, s.w, s.h);
      // They log in from left to right
      const front = s.exam === "idle" ? 0 : reduce ? 2 : (now - s.began) / 1700;
      const r = Math.max(1.3, s.cell * 0.3);
      let on = 0;
      if (s.full && s.exam !== "idle" && front > 1.3) {
        on = t.count;
        g.drawImage(s.full, 0, 0, s.w, s.h);
      } else {
        const lit = new Path2D();
        const dim = new Path2D();
        for (let i = 0; i < t.count; i++) {
          const { x, y } = where(i);
          const inside = front > x / s.w + ((i * 37) % 23) / 110;
          if (inside) on++;
          const p = inside ? lit : dim;
          p.moveTo(x + r, y);
          p.arc(x, y, r, 0, Math.PI * 2);
        }
        g.fillStyle = "#2c5a48";
        g.fill(dim);
        g.fillStyle = "#8ff0c0";
        g.fill(lit);
        if (on === t.count) {
          s.full = document.createElement("canvas");
          s.full.width = c.width;
          s.full.height = c.height;
          s.full.getContext("2d")?.drawImage(c, 0, 0);
        }
      }
      for (const i of s.green) {
        const { x, y } = where(i);
        g.fillStyle = "#ffd15c";
        g.beginPath();
        g.arc(x, y, 6, 0, Math.PI * 2);
        g.fill();
      }
      const beat = reduce ? 0.5 : (Math.sin(now / 190) + 1) / 2;
      for (const i of s.red) {
        const { x, y } = where(i);
        g.fillStyle = "rgba(255, 92, 92, 0.28)";
        g.beginPath();
        g.arc(x, y, 13 + beat * 8, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ff5c5c";
        g.beginPath();
        g.arc(x, y, 7.5, 0, Math.PI * 2);
        g.fill();
      }
      if (num.current) num.current.textContent = on.toLocaleString("en-US");
      // Once everyone is in, keep two flagged candidates on screen until all are caught
      if (s.exam === "on" && on === t.count) {
        while (s.red.length < 2 && s.next < t.catch) {
          const row = 0.15 + ((s.next * 0.37) % 0.7);
          const col = 0.1 + ((s.next * 0.61 + 0.2) % 0.8);
          s.red.push(Math.floor(row * Math.floor(t.count / s.cols)) * s.cols + Math.floor(col * s.cols));
          s.next++;
        }
      }
    },
    [reduce, t.catch, t.count, where],
  );

  // Size the hall so that exactly 3,700 dots fill it
  useEffect(() => {
    const el = wrap.current;
    const c = canvas.current;
    if (!el || !c) return;
    let raf = 0;
    let seen = false;
    const fit = () => {
      const s = hall.current;
      s.w = el.clientWidth;
      s.h = el.clientHeight;
      s.cols = Math.ceil(Math.sqrt((t.count * s.w) / s.h));
      s.cell = s.w / s.cols;
      s.full = null;
      s.red = [];
      s.next = s.green.size;
      s.green = new Set(s.green);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = s.w * dpr;
      c.height = s.h * dpr;
      draw(performance.now());
    };
    const loop = (now: number) => {
      if (hall.current.exam === "on") draw(now);
      if (seen) raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      seen = e.isIntersecting;
      if (seen) raf = requestAnimationFrame(loop);
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [draw, t.count]);

  const begin = () => {
    Object.assign(hall.current, { exam: "on", began: performance.now(), red: [], green: new Set<number>(), next: 0 });
    setCaught(0);
    setExam("on");
  };
  const ticket = (i: number) => {
    const s = hall.current;
    s.red = s.red.filter((k) => k !== i);
    s.green.add(i);
    setCaught(s.green.size);
    if (s.green.size >= t.catch) {
      s.exam = "done";
      setExam("done");
      draw(performance.now());
    }
  };

  return (
    <div className="jw-hall">
      <div className="jw-hall-top">
        <p>
          <b>
            <span ref={num}>0</span>
          </b>
          online now
        </p>
        <p aria-live="polite">
          <b>{caught}</b>
          {caught === 1 ? "ticket raised" : "tickets raised"}
        </p>
      </div>
      <div
        className="jw-dots"
        ref={wrap}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          const near = hall.current.red.map((i) => ({ i, d: Math.hypot(where(i).x - x, where(i).y - y) })).sort((a, b) => a.d - b.d)[0];
          if (near && near.d < 30) ticket(near.i);
        }}
        data-cursor={exam === "on" ? "Catch" : undefined}
      >
        <canvas ref={canvas} role="img" aria-label="3,700 dots, one for every candidate in the VIT drive" />
        {exam !== "on" && (
          <button className="jw-btn" onClick={begin} data-cursor="Start">
            {exam === "done" ? t.again : t.hint}
          </button>
        )}
      </div>
      <p className="jw-hall-note">
        <span className="hand">{exam === "done" ? t.done : t.running}</span>
        <small>{t.note}</small>
      </p>
      {exam === "on" && (
        <button className="sr-only" onClick={() => hall.current.red[0] !== undefined && ticket(hall.current.red[0])}>
          Raise a ticket for the next flagged candidate
        </button>
      )}
      <a className="jw-btn ghost" href={t.link.href} target="_blank" rel="noopener noreferrer" data-cursor="Visit">
        {t.link.label} ↗
      </a>
    </div>
  );
}

// ---------- 6. A link that works once, and an answer with two judges ----------
function Inside() {
  const t = j2w.inside;
  const [uses, setUses] = useState(0);
  const [mine, setMine] = useState(7);
  return (
    <div className="jw-inside">
      <motion.div className={`jw-link u${Math.min(2, uses)}`} initial={{ opacity: 0, y: 50, rotate: -3 }} whileInView={{ opacity: 1, y: 0, rotate: -1 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: "spring", stiffness: 100, damping: 15 }}>
        <p className="jw-card-title">{t.linkTitle}</p>
        <p className="jw-url">/test/7f3k-one-time</p>
        <p className="jw-link-state" aria-live="polite">
          {uses === 0 ? t.linkReady : uses === 1 ? t.linkOpen : t.linkUsed}
        </p>
        <button className="jw-btn" onClick={() => setUses((u) => (u >= 2 ? 0 : u + 1))} data-cursor="Open">
          {uses >= 2 ? "Send a new link" : t.open}
        </button>
      </motion.div>
      <motion.div className="jw-grade" initial={{ opacity: 0, y: 50, rotate: 3 }} whileInView={{ opacity: 1, y: 0, rotate: 0.6 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.1 }}>
        <p className="jw-card-title">{t.gradeTitle}</p>
        <p className="jw-q">{t.question}</p>
        <p className="jw-a hand">{t.answer.map((a, i) => (i % 2 ? <mark key={i}>{a}</mark> : a))}</p>
        <div className="jw-scores">
          <p>
            <b>{t.ai}</b>
            <span>
              <strong>AI score</strong>
              {t.aiNote}
            </span>
          </p>
          <label>
            <b>{mine}</b>
            <span>
              <strong>{t.you}</strong>
              <input type="range" min={0} max={10} value={mine} onChange={(e) => setMine(Number(e.target.value))} data-cursor="Grade" />
            </span>
          </label>
        </div>
      </motion.div>
    </div>
  );
}

// ---------- 7. Talos and the Insight Assistant ----------
function Tools() {
  const t = j2w.talos;
  const [need, setNeed] = useState<string[]>(["React"]);
  const [n, setN] = useState(4);
  const months = Math.ceil(t.open / (n * t.each));
  const ranked = t.people
    .map((p) => ({ ...p, score: need.length ? Math.round((p.has.filter((s) => need.includes(s)).length / need.length) * 100) : 0 }))
    .sort((a, b) => b.score - a.score);
  return (
    <div className="jw-tools">
      <div className="jw-match">
        <p className="jw-card-title">{t.matchTitle}</p>
        <div className="jw-skills">
          {t.skills.map((s) => (
            <button key={s} aria-pressed={need.includes(s)} onClick={() => setNeed((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]))} data-cursor="Pick">
              {s}
            </button>
          ))}
        </div>
        <ul>
          {ranked.map((p) => (
            <motion.li layout key={p.name} transition={{ type: "spring", stiffness: 240, damping: 24 }}>
              <i style={{ background: p.color }} />
              <span>
                <b>{p.name}</b>
                {p.has.join(", ")}
              </span>
              <strong>{p.score}%</strong>
            </motion.li>
          ))}
        </ul>
        <small>{t.sample}</small>
      </div>
      <div className="jw-sim">
        <p className="jw-card-title">{t.simTitle}</p>
        <label className="jw-say me">
          <span>
            What if {n} {n === 1 ? "recruiter works" : "recruiters work"} on our {t.open} open roles?
          </span>
          <input type="range" min={1} max={12} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Number of recruiters" data-cursor="Drag" />
        </label>
        <p className="jw-say" aria-live="polite">
          <b>
            {months} {months === 1 ? "month" : "months"}
          </b>
          In our database, one recruiter closes about {t.each} roles a month.
        </p>
        <small>{t.sample}</small>
      </div>
    </div>
  );
}

// ---------- 8. Still building ----------
function Photos() {
  const t = j2w.finish;
  const area = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="jw-photos" ref={area}>
        {t.photos.map((p, i) => (
          <motion.figure key={p.src} drag dragConstraints={area} dragElastic={0.15} whileDrag={{ scale: 1.05, zIndex: 5, cursor: "grabbing" }} initial={{ opacity: 0, y: 90, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: [-4, 1.5, 4][i] }} viewport={{ once: true, amount: 0.2 }} transition={{ type: "spring", stiffness: 110, damping: 15, delay: i * 0.1 }} data-cursor="Drag">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" draggable={false} />
            <figcaption className="hand">{p.caption}</figcaption>
          </motion.figure>
        ))}
      </div>
      <p className="jw-hint hand">{t.hint}</p>
    </>
  );
}

export default function J2wStory({ onClose, onNext, nextTitle }: { onClose: () => void; onNext: () => void; nextTitle: string }) {
  return (
    <div className="sc jw">
      <Track />
      <section className="cut sc-chapter jw-b1">
        <div className="sc-split">
          <Copy {...j2w.pocs} size={2} />
          <Shelves />
        </div>
      </section>
      <section className="cut sc-chapter jw-b2">
        <div className="sc-split flip">
          <div>
            <Copy {...j2w.talk} size={3} />
            <Spec rows={j2w.talk.spec} />
          </div>
          <AskData />
        </div>
      </section>
      <section className="cut sc-chapter jw-b1">
        <Copy {...j2w.lts} size={3} />
        <ul className="jw-stats">
          {j2w.lts.stats.map((x) => (
            <li key={x.label}>
              <b>{x.value}</b>
              {x.label}
            </li>
          ))}
        </ul>
        <Pipelines />
        <Spec rows={j2w.lts.spec} />
      </section>
      <section className="cut sc-chapter jw-dark">
        <Copy {...j2w.assess} size={4} />
        <ExamHall />
      </section>
      <section className="cut sc-chapter jw-b2">
        <Copy {...j2w.inside} size={3} />
        <Inside />
        <Spec rows={j2w.inside.spec} />
      </section>
      <section className="cut sc-chapter jw-b1">
        <Copy {...j2w.talos} size={3} />
        <Tools />
        <Spec rows={j2w.talos.spec} />
      </section>
      <section className="cut sc-chapter jw-clay">
        <Copy {...j2w.finish} size={5} />
        <Photos />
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
