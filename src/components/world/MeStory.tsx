"use client";

// The "Me" page: an introduction as long as you have time for, the pattern in
// every place, how I work, life away from the keyboard, and a way to say hello.
// Shares its paper sections and headline styles with SchoolStory.

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { me } from "@/data/me";
import { profile } from "@/data/profile";
import { Copy } from "./SchoolStory";
import "@/app/me.css";

const EASE = [0.22, 1, 0.36, 1] as const;

// ---------- The face in the top bar: it warms up as you read ----------
export function SmileMeter() {
  const ref = useRef<HTMLSpanElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const box = ref.current?.closest<HTMLElement>(".place-scroll");
    if (!box) return;
    const on = () => {
      const max = box.scrollHeight - box.clientHeight;
      setP(max > 0 ? Math.min(1, Math.round((box.scrollTop / max) * 20) / 20) : 0);
    };
    on();
    box.addEventListener("scroll", on, { passive: true });
    return () => box.removeEventListener("scroll", on);
  }, []);
  return (
    <span className="mt-smile" ref={ref} aria-hidden="true">
      <span className="hand">{me.meter[p < 0.15 ? 0 : p < 0.9 ? 1 : 2]}</span>
      <svg viewBox="0 0 40 40" width="38" height="38">
        <circle cx="20" cy="20" r="18" />
        <path d={`M${12 - p * 2} ${26 - p * 3} Q20 ${26 + p * 11} ${28 + p * 2} ${26 - p * 3}`} />
        <path d="M14 14 v3 M26 14 v3" />
      </svg>
    </span>
  );
}

// ---------- 1. An introduction, as long as you have ----------
function Hello() {
  const t = me.hello;
  const [i, setI] = useState(0);
  return (
    <section className="mt-hello">
      <div className="mt-hello-in">
        <div className="mt-hello-copy">
          <h1>{t.title}</h1>
          <div className="mt-lengths" role="group" aria-label={t.pick}>
            <span className="hand">{t.pick}</span>
            {t.lengths.map((l, k) => (
              <button key={l.label} aria-pressed={k === i} onClick={() => setI(k)} data-cursor="Read">
                {l.label}
              </button>
            ))}
          </div>
          <div className={`mt-intro n${i}`} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
                {t.lengths[i].text.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <motion.figure initial={{ opacity: 0, y: 40, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: 3 }} transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.35 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={t.photo.src} alt={t.photo.alt} width={900} height={900} />
          <figcaption className="hand">{t.photo.caption}</figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

// ---------- 2. Cross out who I was ----------
function Change() {
  const t = me.change;
  const [done, setDone] = useState<boolean[]>(() => t.rows.map(() => false));
  return (
    <ul className="mt-rows">
      {t.rows.map((r, i) => (
        <li key={r.place}>
          <button className={done[i] ? "is-done" : ""} aria-pressed={done[i]} aria-label={`${r.place}: ${r.was}${done[i] ? `, then ${r.now}` : ". Cross it out"}`} onClick={() => setDone((d) => d.map((v, k) => (k === i ? !v : v)))} data-cursor={done[i] ? "Undo" : "Cross out"}>
            <span className="mt-place">{r.place}</span>
            <span className="mt-was">
              <span>
                {r.was}
                <svg viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 15 C40 5 80 20 120 10 S180 14 198 8" />
                </svg>
              </span>
            </span>
            <span className="mt-now hand">{r.now}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// ---------- 3. How I work, one step at a time ----------
function Work() {
  const t = me.work;
  const [i, setI] = useState(0);
  const s = t.steps[i];
  return (
    <div className="mt-work">
      <ol>
        {t.steps.map((x, k) => (
          <li key={x.name}>
            <button aria-pressed={k === i} onClick={() => setI(k)} style={k === i ? { background: x.color } : undefined} data-cursor="Pick">
              {x.name}
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-proof" style={{ background: s.color }} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={i} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.24, ease: EASE }}>
            <b>{s.value}</b>
            <strong>{s.label}</strong>
            <p>{s.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ---------- 4. Three hellos and four notes ----------
function Off() {
  const t = me.off;
  const [i, setI] = useState(0);
  const [top, setTop] = useState(-1);
  const area = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="mt-hellos">
        <p lang={t.hellos[i].code} aria-live="polite">
          {t.hellos[i].text}
        </p>
        <div role="group" aria-label="Language">
          {t.hellos.map((h, k) => (
            <button key={h.code} lang={h.code} aria-pressed={k === i} onClick={() => setI(k)} data-cursor="Say it">
              {h.lang}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-notes" ref={area}>
        {t.notes.map((n, k) => (
          <motion.div key={n.title} style={{ background: n.color, zIndex: top === k ? 2 : 1 }} onPointerDown={() => setTop(k)} drag dragConstraints={area} dragElastic={0.15} whileDrag={{ scale: 1.05, rotate: 0 }} initial={{ opacity: 0, y: 60, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: [-3, 2, -1.5, 3][k] }} viewport={{ once: true, amount: 0.3 }} transition={{ type: "spring", stiffness: 120, damping: 15, delay: k * 0.07 }} data-cursor="Drag">
            <b>{n.title}</b>
            <span className="hand">{n.text}</span>
          </motion.div>
        ))}
      </div>
      <p className="mt-hint hand">{t.hint}</p>
    </>
  );
}

export default function MeStory({ onClose, onNext, nextTitle }: { onClose: () => void; onNext: () => void; nextTitle: string }) {
  return (
    <div className="sc mt">
      <Hello />
      <section className="cut sc-chapter mt-b1">
        <Copy {...me.change} size={3} />
        <Change />
      </section>
      <section className="cut sc-chapter mt-b2">
        <Copy {...me.work} size={3} />
        <Work />
      </section>
      <section className="cut sc-chapter mt-b1">
        <Copy {...me.off} size={4} />
        <Off />
      </section>
      <section className="cut sc-chapter mt-sun">
        <Copy {...me.end} size={5} />
        <div className="mt-contact">
          <a href={`mailto:${profile.email}`} data-cursor="Write">
            Email me
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" data-cursor="Open">
            LinkedIn ↗
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" data-cursor="Open">
            GitHub ↗
          </a>
          <a href={profile.resume} target="_blank" rel="noreferrer" data-cursor="Open">
            Résumé ↗
          </a>
        </div>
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
