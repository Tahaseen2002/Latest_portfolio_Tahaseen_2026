"use client";

// The full explanation for one place on the map. It grows out of the story card
// (shared layout animation) and fills the screen, like a case-study page.

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect } from "react";
import type { Pin } from "@/data/world";
import { projects } from "@/data/projects";
import MeStory, { SmileMeter } from "./MeStory";
import SchoolStory, { VoiceMeter } from "./SchoolStory";
import FmsStory, { DayClock } from "./FmsStory";
import LimitsStory, { VersionMeter } from "./LimitsStory";
import J2wStory, { LapMeter } from "./J2wStory";
import CollegeStory, { YearMeter } from "./CollegeStory";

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
          {pin.id === "me" && <SmileMeter />}
          {pin.id === "school" && <VoiceMeter />}
          {pin.id === "college" && <YearMeter />}
          {pin.id === "fms" && <DayClock />}
          {pin.id === "codinglimits" && <VersionMeter />}
          {pin.id === "j2w" && <LapMeter />}
        </header>

        {pin.id === "me" ? (
          <MeStory onClose={onClose} onNext={onNext} nextTitle={nextTitle} />
        ) : pin.id === "school" ? (
          <SchoolStory onClose={onClose} onNext={onNext} nextTitle={nextTitle} />
        ) : pin.id === "college" ? (
          <CollegeStory onClose={onClose} onNext={onNext} nextTitle={nextTitle} />
        ) : pin.id === "fms" ? (
          <FmsStory onClose={onClose} onNext={onNext} nextTitle={nextTitle} />
        ) : pin.id === "codinglimits" ? (
          <LimitsStory onClose={onClose} onNext={onNext} nextTitle={nextTitle} />
        ) : pin.id === "j2w" ? (
          <J2wStory onClose={onClose} onNext={onNext} nextTitle={nextTitle} />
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
