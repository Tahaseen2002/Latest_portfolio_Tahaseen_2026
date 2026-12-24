"use client";

// The full explanation for one place on the map. It grows out of the story card
// (shared layout animation) and fills the screen, like a case-study page.

import Link from "next/link";
import { motion } from "motion/react";
import { startTransition, useEffect, useRef, useState, type ComponentType } from "react";
import type { Pin } from "@/data/world";
import { projects } from "@/data/projects";
import { pauseOffscreen } from "./perf";

// Each story is its own download, fetched when its card opens on the map
type StoryProps = { onClose: () => void; onNext: () => void; nextTitle: string };
type Loaded = { Story: ComponentType<StoryProps>; Meter: ComponentType };
const loaders: Record<string, () => Promise<Loaded>> = {
  me: () => import("./MeStory").then((m) => ({ Story: m.default, Meter: m.SmileMeter })),
  school: () => import("./SchoolStory").then((m) => ({ Story: m.default, Meter: m.VoiceMeter })),
  college: () => import("./CollegeStory").then((m) => ({ Story: m.default, Meter: m.YearMeter })),
  fms: () => import("./FmsStory").then((m) => ({ Story: m.default, Meter: m.DayClock })),
  codinglimits: () => import("./LimitsStory").then((m) => ({ Story: m.default, Meter: m.VersionMeter })),
  j2w: () => import("./J2wStory").then((m) => ({ Story: m.default, Meter: m.LapMeter })),
};
export const preloadStory = (id: string) => void loaders[id]?.().catch(() => {});

export default function PlacePage({ pin, index, total, onClose, onNext, nextTitle }: { pin: Pin; index: number; total: number; onClose: () => void; onNext: () => void; nextTitle: string }) {
  // Lock page scroll while the explanation is open; start it at the top
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  // Let the page finish growing before building the story, so the opening never stutters
  const [loaded, setLoaded] = useState<(Loaded & { id: string }) | null>(null);
  const story = loaded?.id === pin.id ? loaded : null;
  const first = useRef(true);
  useEffect(() => {
    const load = loaders[pin.id];
    if (!load) return;
    let live = true;
    const grow = new Promise((r) => setTimeout(r, first.current ? 420 : 0));
    first.current = false;
    Promise.all([load(), grow]).then(([m]) => live && startTransition(() => setLoaded({ ...m, id: pin.id })), () => live && onClose());
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin.id]);

  // The map behind the page rests while the page covers it
  useEffect(() => {
    const root = document.documentElement;
    const t = setTimeout(() => root.classList.add("place-open"), 700);
    return () => {
      clearTimeout(t);
      root.classList.remove("place-open");
    };
  }, []);

  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = content.current;
    if (story && el) return pauseOffscreen(el.querySelectorAll(".sc > section"), el.closest(".place-scroll"));
  }, [story]);

  return (
    <motion.div className="place-page" layoutId={`place-${pin.id}`} style={{ borderRadius: 0 }} transition={{ type: "spring", stiffness: 210, damping: 30 }} role="dialog" aria-modal="true" aria-label={pin.title}>
      <motion.div key={pin.id} className="place-scroll" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.25, duration: 0.35 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
        <header className="place-bar">
          <button className="place-back" onClick={onClose} aria-label="Back to the map" data-cursor="Back">
            ←
          </button>
          <span className="place-chip">
            <span className="place-chip-dot" style={{ background: pin.color }} />
            {pin.id === "college" || pin.id === "me" ? pin.label : pin.title}
          </span>
          {story && <story.Meter />}
        </header>

        {loaders[pin.id] ? (
          story && (
            <motion.div ref={content} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <story.Story onClose={onClose} onNext={onNext} nextTitle={nextTitle} />
            </motion.div>
          )
        ) : (
          <>
        <section className="place-hero">
          <p className="kicker" style={{ color: pin.color }}>
            Stop {index + 1} of {total}{pin.year && ` · ${pin.year}`}
          </p>
          <h1>{pin.title}</h1>
          <p className="place-role">{pin.role}</p>
          <p className="place-headline">{pin.headline}</p>
          <div className="place-metrics">
            {pin.metrics.map((m) => (
              <div key={m.label}>
                <b>{m.value}</b>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="place-body">
          {pin.story.map((p) => (
            <p key={p} className="place-lead">
              {p}
            </p>
          ))}

          {/* Side projects */}
          {pin.id === "lab" && (
            <div className="place-projects">
              {projects.map((p) => (
                <Link key={p.slug} href={`/projects/${p.slug}`} className="place-project" data-cursor="View">
                  <span className="kicker">{p.tag}</span>
                  <b>{p.title}</b>
                  <span>{p.summary}</span>
                  <em>Read the case study →</em>
                </Link>
              ))}
            </div>
          )}

          <div className="place-end">
            <button className="w-btn" onClick={onClose} data-cursor="Back">
              ← Back to the map
            </button>
            <button className="w-btn dark" onClick={onNext} data-cursor="Next">
              Next stop: {nextTitle} →
            </button>
          </div>
        </section>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
