// The FMS story (FMS pin on the map → "View full story").
// The page runs through one day: morning at the campus gate, late night on a scooty.

export const fms = {
  arrive: {
    kicker: "March 2023 · Hyderabad",
    title: "New city. First job.",
    text: "I came straight from IIIT Nuzvid, a closed campus, and had never lived outside my state. Then the gate opened.",
    hint: "Open the gate",
    gate: "IIIT Nuzvid",
    city: "Hyderabad",
  },
  intern: {
    kicker: "Internship · March to 6 June 2023",
    title: "They gave me assignments. I got curious.",
    text: "For three months my job was to learn React and build with it. I finished what was assigned, then went looking for more.",
    hint: "Tick off my assignments",
    assignedTitle: "Assigned",
    assigned: ["Learn React", "Build the React assignments"],
    extraTitle: "Not assigned",
    extra: ["Team up with a senior", "Pick up Next.js", "Rebuild our real application"],
  },
  poc: {
    kicker: "The proof of concept",
    title: "So we rebuilt the app in Next.js.",
    text: "Our microservice application had an Angular and React frontend on a .NET backend. A senior and I revamped the whole frontend in Next.js and presented it as a POC demo.",
    hint: "Sweep across the tiles",
    done: "POC ready. Time to demo.",
    base: ".NET backend",
  },
  offer: {
    kicker: "June 2023",
    title: "That work turned into a full-time job.",
    text: "Three months after walking in as an intern, I was converted to a full-time software engineer.",
    hint: "Sign on the line",
    auto: "Sign it for me",
    done: "Welcome to the team.",
  },
  portal: {
    kicker: "The FMS Portal · My first full year",
    title: "1,000+ stores, on one screen.",
    text: "I moved to our internal application, which handles revenue and sales for more than 1,000 stores across the US and Canada. I built the graphs and tables in React and Next.js, integrated the endpoints, optimised the code and learnt to own what I shipped.",
  },
  friends: {
    kicker: "After work",
    title: "Then the lights came on.",
    text: "Company activities, parties, and roaming all over Hyderabad with my team. I learnt a lot, and made friends for life.",
    hint: "Light up the party",
    photo: "/photos/fms-team.webp",
    alt: "Tahaseen with the FMS team in the Hyderabad office",
    caption: "The FMS team",
  },
  ride: {
    kicker: "One December night",
    title: "And I learnt to ride.",
    text: "A late-night trek, and my first time on a scooty.",
    hold: "Hold to ride",
    up: "Get back up",
    again: "Ride again",
    // `at` = % of the road travelled
    notes: [
      { at: 0, text: "December. Late at night." },
      { at: 14, text: "My first time on a scooty." },
      { at: 46, text: "A small fall. A small injury." },
      { at: 52, text: "Back up. Still going." },
      { at: 74, text: "Riding all night in the December cold." },
      { at: 100, text: "A memory for life." },
    ],
    end: "I came to Hyderabad from a closed campus. This is where I learnt to work, and to live as an adult.",
  },
};
