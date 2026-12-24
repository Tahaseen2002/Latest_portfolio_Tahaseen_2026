"use client";

// The side projects page: a lamp, four playable mini projects and every
// repository in order.
// Shares its paper sections and headline styles with SchoolStory.

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { lab } from "@/data/lab";
import { Copy } from "./SchoolStory";
import "@/app/lab.css";

const REPOS = lab.repos.list;

// ---------- The counter in the top bar: 0 → 21 repositories ----------
export function RepoMeter() {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>(".place-scroll");
    if (!box) return;
    const on = () => {
      const max = box.scrollHeight - box.clientHeight;
      setN(max > 0 ? Math.round(Math.min(1, box.scrollTop / max) * REPOS.length) : 0);
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, []);
  return (
    <span className="lx-meter" ref={ref} aria-hidden="true">
      <span className="hand">things built</span>
      <b>{n}</b>
    </span>
  );
}

// ---------- 1. The lamp ----------
function Lamp() {
  const t = lab.lamp;
  const [on, setOn] = useState(false);
  const pulled = useRef(false);
  return (
    <section className={`lx-lamp ${on ? "is-on" : ""}`}>
      <span className="lx-light" aria-hidden="true" />
      <div className="lx-hang">
        <svg viewBox="0 0 220 150" aria-hidden="true">
          <path d="M110 0 V46" stroke="currentColor" strokeWidth="5" />
          <path className="shade" d="M88 44 H132 L204 118 Q110 138 16 118 Z" />
          <ellipse className="bulb" cx="110" cy="124" rx="30" ry="13" />
        </svg>
        <motion.button
          className="lx-cord"
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.45 }}
          onDragStart={() => (pulled.current = true)}
          onDragEnd={(_, i) => {
            if (i.offset.y > 20) setOn((v) => !v);
            // some browsers also send a click after a drag: skip that one only
            setTimeout(() => (pulled.current = false), 50);
          }}
          onClick={() => !pulled.current && setOn((v) => !v)}
          whileTap={{ y: 12 }}
          aria-pressed={on}
          aria-label={on ? "Turn the lamp off" : "Turn the lamp on"}
          data-cursor="Pull"
        >
          <i />
        </motion.button>
      </div>
      <div className="lx-lamp-copy" aria-live="polite">
        <p className="sc-kicker hand">{t.kicker}</p>
        <h1>{on ? t.on : t.off}</h1>
        <p className="sc-text">{on ? t.onText : t.offText}</p>
      </div>
    </section>
  );
}

// ---------- 2a. A password made of places on a picture ----------
const POINTS = 3;
const NEAR = 5; // % of the picture width, as in the real project
type Pt = { x: number; y: number; w: number };

function PasswordDemo() {
  const [saved, setSaved] = useState<Pt[]>([]);
  const [tries, setTries] = useState<Pt[]>([]);
  const setting = saved.length < POINTS;
  const over = tries.length === POINTS;
  const ok = over && tries.every((p, i) => Math.hypot(p.x - saved[i].x, (p.y - saved[i].y) * p.w) <= NEAR);
  const shown = setting ? saved : tries;
  return (
    <div>
      <button
        className="lx-pic"
        disabled={over}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const p = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, w: r.height / r.width };
          if (setting) setSaved([...saved, p]);
          else setTries([...tries, p]);
        }}
        aria-label={setting ? "Picture: click to choose a point" : "Picture: click the same points again"}
        data-cursor={over ? undefined : "Click"}
      >
        {shown.map((p, i) => (
          <i key={i} className={over ? (ok ? "ok" : "bad") : ""} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            {i + 1}
          </i>
        ))}
      </button>
      <p className="lx-say" aria-live="polite">
        {setting ? `Set your password: click ${POINTS - saved.length} more ${POINTS - saved.length === 1 ? "place" : "places"}.` : over ? (ok ? "Welcome back. That was your password." : "Not the same places. Access denied.") : `Now log in: the same places, in the same order. ${POINTS - tries.length} to go.`}
      </p>
      <div className="lx-row">
        <button onClick={() => setTries([])} disabled={!tries.length}>
          Try the login again
        </button>
        <button
          onClick={() => {
            setSaved([]);
            setTries([]);
          }}
          disabled={!saved.length}
        >
          New password
        </button>
      </div>
    </div>
  );
}

// ---------- 2b. A resume, read as you type ----------
const SKILLS: [string, RegExp][] = [
  ["React", /\breact(\.?js)?\b/i],
  ["JavaScript", /\bjavascript\b/i],
  ["TypeScript", /\btypescript\b/i],
  ["Node.js", /\bnode(\.|\s)?js\b/i],
  ["Python", /\bpython\b/i],
  ["Java", /\bjava\b/i],
  ["MongoDB", /\bmongo(db)?\b/i],
  ["SQL", /\bsql\b/i],
  ["Docker", /\bdocker\b/i],
  ["AWS", /\baws\b/i],
];

function ResumeDemo() {
  const [text, setText] = useState(lab.resume);
  const name = text.split("\n").find((l) => l.trim())?.trim() ?? "";
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0];
  const years = text.match(/(\d+)\+?\s*(years?|yrs?)/i)?.[1];
  const skills = SKILLS.filter(([, re]) => re.test(text)).map(([s]) => s);
  return (
    <div className="lx-two">
      <label>
        <span>Type in this resume</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} rows={9} />
      </label>
      <dl aria-live="polite">
        {[
          ["Name", name],
          ["Email", email],
          ["Experience", years && `${years} ${years === "1" ? "year" : "years"}`],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v || "Not found"}</dd>
          </div>
        ))}
        <div>
          <dt>Skills</dt>
          <dd className="lx-tags">
            {skills.map((s) => (
              <motion.span key={s} layout initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                {s}
              </motion.span>
            ))}
            {!skills.length && "None found"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

// ---------- 2c. A task sheet that answers questions ----------
const DAY = 6;
const DAYS = 10;

function TeamDemo() {
  const [team, setTeam] = useState([
    { name: "Asha", done: 5, open: 2 },
    { name: "Ravi", done: 3, open: 4 },
    { name: "Meera", done: 4, open: 1 },
  ]);
  const [ask, setAsk] = useState(0);
  const done = team.reduce((a, p) => a + p.done, 0);
  const open = team.reduce((a, p) => a + p.open, 0);
  const most = Math.max(...team.map((p) => p.open));
  const busy = team.filter((p) => p.open === most).map((p) => p.name);
  const can = Math.round((done / DAY) * (DAYS - DAY));
  const answers = [
    { q: "Who is overloaded?", a: busy.length > 1 ? `${busy.slice(0, -1).join(", ")} and ${busy.at(-1)} have the most open tasks: ${most} each.` : `${busy[0]} has the most open tasks: ${most} of ${open}.` },
    { q: "Will we finish the sprint?", a: open <= can ? `Yes, at this pace. ${open} tasks are open and there is time for about ${can}.` : `Not at this pace. ${open} tasks are open and there is time for about ${can}.` },
    { q: "Sum up the team", a: `Day ${DAY} of ${DAYS}: ${done} tasks done, ${open} still open.` },
  ];
  return (
    <div>
      <ul className="lx-team">
        {team.map((p, i) => (
          <li key={p.name}>
            <b>{p.name}</b>
            <span role="img" aria-label={`${p.done} done, ${p.open} open`}>
              {Array.from({ length: p.done + p.open }, (_, k) => (
                <i key={k} className={k < p.done ? "done" : ""} />
              ))}
            </span>
            <button onClick={() => setTeam((l) => l.map((x, k) => (k === i ? { ...x, open: x.open >= 7 ? 0 : x.open + 1 } : x)))} aria-label={`Give ${p.name} one more task`} data-cursor="Add">
              + task
            </button>
          </li>
        ))}
      </ul>
      <p className="lx-say" aria-live="polite">
        {answers[ask].a}
      </p>
      <div className="lx-row">
        {answers.map((x, i) => (
          <button key={x.q} aria-pressed={i === ask} onClick={() => setAsk(i)} data-cursor="Ask">
            {x.q}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- 2d. JSON in, graph out ----------
type Node = { label: string; value?: string; depth: number; y: number; kids: Node[] };
const NW = 120;
const GAP = 26;
const NH = 44;

function layout(json: unknown) {
  const all: Node[] = [];
  let leaf = 0;
  const walk = (label: string, v: unknown, depth: number): Node => {
    const n: Node = { label, depth, y: 0, kids: [] };
    if (v !== null && typeof v === "object") n.kids = Object.entries(v).map(([k, x]) => walk(Array.isArray(v) ? `[${k}]` : k, x, depth + 1));
    else n.value = JSON.stringify(v);
    // leaves first, then each parent in the middle of its children: nothing overlaps
    n.y = n.kids.length ? (n.kids[0].y + n.kids[n.kids.length - 1].y) / 2 : leaf++;
    all.push(n);
    return n;
  };
  walk("root", json, 0);
  return { all, rows: leaf, cols: Math.max(...all.map((n) => n.depth)) + 1 };
}
const short = (s: string) => (s.length > 14 ? `${s.slice(0, 13)}…` : s);

function JsonDemo() {
  const [text, setText] = useState(lab.json);
  const last = useRef<ReturnType<typeof layout> | null>(null);
  const { graph, bad } = useMemo(() => {
    try {
      const g = layout(JSON.parse(text));
      if (g.all.length > 60) return { graph: last.current, bad: "That is a lot of data. The full version can take it." };
      last.current = g;
      return { graph: g, bad: "" };
    } catch {
      return { graph: last.current, bad: "Not valid JSON yet. Keep typing." };
    }
  }, [text]);
  const at = (n: Node) => ({ x: n.depth * (NW + GAP), y: n.y * (NH + 14) });
  return (
    <div className="lx-two lx-json">
      <label>
        <span>Change this JSON</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} rows={11} />
      </label>
      <div className="lx-graph">
        {graph && (
          <svg viewBox={`-3 -3 ${graph.cols * (NW + GAP) - GAP + 6} ${Math.max(1, graph.rows) * (NH + 14) - 8}`} role="img" aria-label={`Graph with ${graph.all.length} nodes`}>
            {graph.all.flatMap((n) =>
              n.kids.map((k) => {
                const a = at(n);
                const b = at(k);
                return <path key={`${a.x},${a.y}-${b.y}`} d={`M${a.x + NW} ${a.y + NH / 2} C${a.x + NW + 14} ${a.y + NH / 2} ${b.x - 14} ${b.y + NH / 2} ${b.x} ${b.y + NH / 2}`} />;
              }),
            )}
            {graph.all.map((n, i) => {
              const p = at(n);
              return (
                <g key={i} transform={`translate(${p.x} ${p.y})`} className={n.kids.length ? "branch" : ""}>
                  <rect width={NW} height={NH} rx="10" />
                  <text x="10" y={n.value === undefined ? 28 : 18}>
                    {short(n.label)}
                  </text>
                  {n.value !== undefined && (
                    <text x="10" y="35" className="v">
                      {short(n.value)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
        <p aria-live="polite">{bad}</p>
      </div>
    </div>
  );
}

const DEMOS = { password: PasswordDemo, hirevolts: ResumeDemo, pulsevo: TeamDemo, jsonflow: JsonDemo } as Record<string, () => React.ReactNode>;

function Play() {
  const [i, setI] = useState(0);
  const d = lab.demos[i];
  const Demo = DEMOS[d.slug];
  return (
    <div className="lx-play" style={{ ["--c" as string]: d.color }}>
      <div className="lx-tabs" role="group" aria-label="Projects">
        {lab.demos.map((x, k) => (
          <button key={x.slug} aria-pressed={k === i} style={{ ["--c" as string]: x.color }} onClick={() => setI(k)} data-cursor="Play">
            <span>{x.tab}</span>
            <b>{x.name}</b>
          </button>
        ))}
      </div>
      <div className="lx-stage">
        <motion.div key={d.slug} className="lx-demo" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <Demo />
          <small>{lab.play.note}</small>
        </motion.div>
        <div className="lx-info">
          <p>What it taught me</p>
          <h3>{d.learnt}</h3>
          <p>{d.stack}</p>
          <div>
            <Link href={`/projects/${d.slug}`} data-cursor="Read">
              Read the case study
            </Link>
            {d.live && (
              <a href={d.live} target="_blank" rel="noreferrer" data-cursor="Open">
                Open the real one ↗
              </a>
            )}
            <a href={d.code} target="_blank" rel="noreferrer" data-cursor="Code">
              Code ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- 3. Every repository, year by year ----------
function Repos() {
  const t = lab.repos;
  const years = [...new Set(REPOS.map((r) => r.year))];
  const [filter, setFilter] = useState("");
  const [pick, setPick] = useState(REPOS[0]);
  const lit = REPOS.filter((r) => !filter || r.tags.includes(filter));
  return (
    <div className="lx-repos">
      <div className="lx-row" role="group" aria-label="Highlight">
        {t.filters.map((f) => (
          <button
            key={f.id}
            aria-pressed={filter === f.id}
            onClick={() => {
              const next = filter === f.id ? "" : f.id;
              setFilter(next);
              if (next) setPick(REPOS.find((r) => r.tags.includes(next))!);
            }}
            data-cursor="Show"
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="lx-years">
        {years.map((y) => (
          <div key={y}>
            <h3>{y}</h3>
            <div>
              {REPOS.filter((r) => r.year === y).map((r) => (
                <button key={r.repo} className={lit.includes(r) ? "" : "dim"} aria-pressed={pick === r} onClick={() => setPick(r)} data-cursor="Look">
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="lx-pick" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={pick.repo} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
            <p>
              <b>{pick.name}</b>
              {pick.text}
            </p>
            <a href={t.github + pick.repo} target="_blank" rel="noreferrer" data-cursor="Code">
              View the code ↗
            </a>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function LabStory({ onClose, onNext, nextTitle }: { onClose: () => void; onNext: () => void; nextTitle: string }) {
  return (
    <div className="sc lx">
      <Lamp />
      <section className="cut sc-chapter lx-b1">
        <Copy {...lab.play} size={3} />
        <Play />
      </section>
      <section className="cut sc-chapter lx-b2">
        <Copy {...lab.repos} size={3} />
        <Repos />
      </section>
      <section className="cut sc-chapter lx-night">
        <Copy {...lab.end} size={5} />
        <a className="lx-btn" href={`${lab.repos.github}?tab=repositories`} target="_blank" rel="noreferrer" data-cursor="Open">
          {lab.end.link} ↗
        </a>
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
