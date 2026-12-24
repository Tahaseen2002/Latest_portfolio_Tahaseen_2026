// The "Me" page (Me pin on the map → "View full story").
// Who I am and how I work. The dates and places are told on the other pages.

export const me = {
  // The label in the top bar, from the start of the page to the end
  meter: ["We just met", "Getting to know me", "Good to know you"],
  hello: {
    title: "Hi, I'm Tahaseen.",
    pick: "How long do you have?",
    photo: { src: "/Tahaseen.webp", alt: "Shaik Tahaseen", caption: "Full stack & AI engineer" },
    lengths: [
      { label: "5 seconds", text: ["I'm a full stack engineer who builds AI products that people use at work."] },
      {
        label: "30 seconds",
        text: [
          "I'm a full stack and AI engineer with 3+ years of experience across three companies. I take a product from the first requirement to the handover: React and Next.js at the front, NestJS and Python behind it, and AI where it saves real work.",
          "Right now I'm at J2W, where I built AssessAI single-handedly. It ran VIT's campus placement drive with 3,700 candidates at a time.",
        ],
      },
      {
        label: "1 minute",
        text: [
          "I was the quiet student who scored 10/10 in the state board exams and got into the six-year programme at IIIT Nuzvid. I wrote my first code there, and chose Computer Science.",
          "At FMS Solutions I went from intern to full-time engineer. At CodingLimits I joined a startup's starting team, learnt the backend and built Talsy, a recruitment platform for 50+ enterprise clients.",
          "At J2W I moved into AI: Talos for our recruiters, AssessAI for campus hiring and Talk2Data for plain-English questions over company data. On-site at GE HealthCare, we architected three pipelines that cut months of work to one or two days.",
        ],
      },
    ],
  },
  change: {
    kicker: "The pattern",
    title: "I arrive learning. I leave owning it.",
    text: "It has happened everywhere I've been. Cross out who I was when I walked in.",
    rows: [
      { place: "School", was: "The quiet one", now: "Performing on stage" },
      { place: "IIIT Nuzvid", was: "Struggling to keep pace", now: "Placed, with a GPA of 8.5" },
      { place: "FMS Solutions", was: "Intern learning React", now: "Full-time engineer" },
      { place: "CodingLimits", was: "Frontend developer", now: "Full stack, and mentoring" },
      { place: "J2W", was: "Full stack engineer", now: "Shipping AI products" },
    ],
  },
  work: {
    kicker: "How I work",
    title: "From the first meeting to the handover.",
    text: "I like owning the whole path, not one piece of it. Pick a step to see where I've done it.",
    steps: [
      { name: "Listen", value: "50+", label: "enterprise clients", text: "I sat with stakeholders at CodingLimits, took the requirements and turned them into Talsy.", color: "#ffd15c" },
      { name: "Design", value: "3", label: "coordinated pipelines", text: "At GE HealthCare we architected the solution before writing it: one pipeline to control the run, one to build, one to promote packages.", color: "#9fd3ff" },
      { name: "Build", value: "150+", label: "REST APIs", text: "Written and secured at CodingLimits, with responses under 50 ms. At J2W I built AssessAI alone, frontend to backend.", color: "#a9ecc8" },
      { name: "Add AI", value: "85%", label: "less manual analysis", text: "Talk2Data turns a plain-English question into a query, a summary and a chart, using only the connected data.", color: "#cdbbff" },
      { name: "Test it live", value: "3,700", label: "candidates at a time", text: "AssessAI ran VIT's placement drive while I handled the monitoring and the candidates.", color: "#ffb59c" },
      { name: "Hand over", value: "1–2 days", label: "instead of months", text: "At GE HealthCare I owned the test strategy, the development and the final handover to the client's team.", color: "#ffd98a" },
    ],
  },
  off: {
    kicker: "Away from the keyboard",
    title: "The rest of me.",
    text: "I speak three languages, not counting TypeScript.",
    hellos: [
      { lang: "English", code: "en", text: "Hello, I'm Tahaseen." },
      { lang: "తెలుగు", code: "te", text: "నమస్కారం, నేను తహసీన్." },
      { lang: "हिन्दी", code: "hi", text: "नमस्ते, मैं तहसीन हूँ।" },
    ],
    hint: "Move the notes around",
    notes: [
      { title: "Handball", text: "Played at zone level in school.", color: "#fde68a" },
      { title: "Skits and dance", text: "How the quiet one found a voice.", color: "#fecdd3" },
      { title: "Yoga and NSS", text: "What kept me balanced at IIIT.", color: "#bbf7d0" },
      { title: "Scooty, at midnight", text: "Learnt in December. One small fall.", color: "#bfdbfe" },
    ],
  },
  end: {
    kicker: "Your turn",
    title: "Say hello.",
    text: "I'm open to full stack and AI engineering roles.",
  },
};
