// The IIIT Nuzvid story (college pin on the map → "View full story").
// `part` drives the six-year meter in the bar: PUC is years 1–2, B.Tech is years 3–6.

export const college = {
  pace: {
    kicker: "IIIT Nuzvid · Six-year integrated programme",
    title: "10/10 got me in. Keeping up was the real test.",
    text: "I came from a government school, on my own for the first time, into a course that moved fast.",
    hint: "Drag the pencil through my first years",
    // `at` = how far along the line (0–1) each note takes over
    notes: [
      { at: 0, text: "10 out of 10. I'm in." },
      { at: 0.13, text: "A new campus. Learning to be independent." },
      { at: 0.28, text: "The course is fast. Really fast." },
      { at: 0.42, text: "Hiccups. A few of them." },
      { at: 0.62, text: "Adapting. Slowly improving." },
      { at: 0.86, text: "Found my pace." },
    ],
  },
  code: {
    kicker: "PUC",
    title: "Then I wrote my first code.",
    text: "HTML and Python came first. I got curious enough that when it was time to choose an engineering branch, I chose Computer Science.",
    hint: "Type your name in the code",
  },
  stack: {
    kicker: "B.Tech · Computer Science",
    title: "It started smooth. Then came the hard life.",
    text: "Data structures, DBMS, C, C++, Python, Java. One on top of the other.",
    hint: "Push a subject onto the stack",
    full: "Six subjects up. Still standing.",
    books: [
      { name: "C", color: "#24508f" },
      { name: "Data Structures", color: "#c2415a" },
      { name: "C++", color: "#2f7d5b" },
      { name: "DBMS", color: "#b9770e" },
      { name: "Python", color: "#6a4c9c" },
      { name: "Java", color: "#b8492f" },
    ],
  },
  balance: {
    kicker: "Away from the desk",
    title: "NSS and yoga kept me balanced.",
    text: "I also opted for the National Service Scheme and yoga.",
    nss: "The NSS motto. Tap it.",
    yoga: "Hold the sun and breathe in",
    yogaOut: "Let go and breathe out",
  },
  frontend: {
    kicker: "Building applications",
    title: "Slowly, frontend pulled me in.",
    text: "I began building applications, and liked the part people can see. HTML, CSS and JavaScript first, then Angular.",
    hint: "Add the next layer",
    layers: [
      { name: "HTML", note: "It exists. That's about it." },
      { name: "CSS", note: "Now it looks like something." },
      { name: "JavaScript", note: "Now it responds. Try the button." },
      { name: "Angular", note: "Write it once, use it everywhere." },
    ],
  },
  internship: {
    kicker: "Internship on campus",
    title: "Six months. Unpaid. Worth it.",
    text: "I interned on campus for six months and saw how a product really gets built, and what my part in it should be.",
    hint: "Tear off a month",
    done: "Now I know how products get built.",
  },
  placed: {
    kicker: "Campus placement",
    title: "Placed.",
    text: "I left with a B.Tech, a GPA of 8.5 and a job. My professional journey started at FMS Solutions.",
    photo: "/photos/fms-id.webp",
    alt: "Tahaseen's first ID card, from FMS Solutions",
    caption: "My first ID card",
    hint: "Give it a swing",
  },
};
