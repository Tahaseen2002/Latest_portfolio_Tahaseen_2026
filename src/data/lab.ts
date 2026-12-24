// The "Side projects" page (Side Projects pin on the map → "View full story").
// The mini demos really work, but they are small rewrites with sample data;
// the full projects are behind the links (texts for those: projects.ts).

const gh = "https://github.com/Tahaseen2002/";

export const lab = {
  lamp: {
    kicker: "Side projects",
    off: "The workday ends.",
    on: "The lamp goes on.",
    offText: "Pull the cord.",
    onText: "Nobody assigns these. When I get free time, I pick something I don't know yet, learn it and build it.",
  },
  play: {
    kicker: "Four problems, four different skills",
    title: "Don't read about them. Play with them.",
    text: "Each of these is a small working version of something I built alone, from the first idea to the last commit.",
    note: "Mini version with sample data",
  },
  demos: [
    { slug: "password", tab: "Security", name: "Graphical Password", learnt: "Reading an IEEE research paper and turning it into a product people can use.", stack: "React, TypeScript, Tailwind CSS", code: gh + "Cued-Click-Points-for-Graphical-Password-Authentication", live: "https://graphical-password-authentication-tau.vercel.app/", color: "#ff8a6b" },
    { slug: "hirevolts", tab: "Full stack", name: "HireVolts ATS", learnt: "Parsing messy documents, JWT login and a documented API, all in one product.", stack: "React, TypeScript, Express, MongoDB", code: gh + "ATS-portal_Hirevolts", live: "https://ats-hirevolts-frontend.vercel.app/signin", color: "#8ab8ff" },
    { slug: "pulsevo", tab: "AI", name: "Pulsevo", learnt: "Writing prompts that give steady answers, and switching between Gemini and OpenAI.", stack: "React, Express, MongoDB, Gemini / OpenAI", code: gh + "hackathon_terralogic", live: "", color: "#7fdcae" },
    { slug: "jsonflow", tab: "Developer tool", name: "JSON Flow", learnt: "Laying out a graph so that nothing overlaps, however deep the data goes.", stack: "React, TypeScript, React Flow", code: gh + "reactflow_json_nodes", live: "https://reactflow-json-nodes.vercel.app/", color: "#c9b3ff" },
  ],
  resume: `Asha Example
asha@example.com
4 years of experience

Built dashboards in reactjs,
a node js API on mongo,
and deployed with docker.`,
  json: `{
  "name": "Side project",
  "time": "evenings",
  "learnt": {
    "graphs": true,
    "layout": "tree"
  },
  "used": ["React", "SVG"]
}`,
  repos: {
    kicker: "Every public repository, in order",
    title: "Nobody starts with the good one.",
    text: "Some I built by following a course. Some I came back to and rebuilt properly. Pick any of them.",
    filters: [
      { id: "course", label: "Learning from a course" },
      { id: "again", label: "Rebuilt it better" },
      { id: "ai", label: "AI and chatbots" },
      { id: "full", label: "Frontend and backend" },
    ],
    // year = when it was last updated; tags match the filters above
    list: [
      { year: 2022, name: "Web portfolio", repo: "web-portfolio", tags: ["again"], text: "My first portfolio, in plain HTML and CSS." },
      { year: 2023, name: "Chatbot frontend", repo: "front-end-chatbot", tags: ["ai"], text: "The React side of a Dialogflow chatbot." },
      { year: 2023, name: "Chatbot backend", repo: "backend-chatbot", tags: ["ai"], text: "The server that talks to Dialogflow." },
      { year: 2023, name: "Dialogflow chatbot", repo: "dialogflow-full-code", tags: ["ai", "full"], text: "Both halves of the chatbot, put together." },
      { year: 2023, name: "Project manager", repo: "project-managment-udemy", tags: ["course"], text: "Add and delete projects in React. Built with a Udemy course." },
      { year: 2023, name: "Admin UI", repo: "Hirequotient", tags: [], text: "An admin screen, built as an internship assignment." },
      { year: 2024, name: "Weather app", repo: "WeatherApp_Verlynk", tags: [], text: "A weather app in JavaScript." },
      { year: 2025, name: "Food order", repo: "food-order-udemy", tags: ["course", "full"], text: "Frontend and backend of an ordering app. Built with a Udemy course, then deployed." },
      { year: 2025, name: "Graphical password 1", repo: "react-Graphicalpassword", tags: ["again"], text: "The first version, in JavaScript." },
      { year: 2025, name: "Event calendar", repo: "Event_Management_calendar_firebase", tags: ["full"], text: "A calendar with sign-up, login and events on Firebase." },
      { year: 2025, name: "React portfolio", repo: "webportfolio-react", tags: ["again"], text: "The portfolio again, this time to practise every React concept." },
      { year: 2025, name: "JSON Flow", repo: "reactflow_json_nodes", tags: [], text: "Paste JSON, get a graph you can search and export." },
      { year: 2025, name: "Pulsevo", repo: "hackathon_terralogic", tags: ["ai", "full"], text: "A hackathon build: eight AI analyses from one task sheet." },
      { year: 2025, name: "HireVolts ATS", repo: "ATS-portal_Hirevolts", tags: ["full"], text: "A recruitment portal that reads resumes." },
      { year: 2025, name: "HireVolts API", repo: "ATS-hirevolts-backend", tags: ["full"], text: "The Express and MongoDB backend of the portal." },
      { year: 2025, name: "HireVolts app", repo: "ATS-hirevolts-frontend", tags: ["full"], text: "The React and TypeScript frontend, live on Vercel." },
      { year: 2025, name: "Graphical password 2", repo: "Cued-Click-Points-for-Graphical-Password-Authentication", tags: ["again"], text: "The same idea rebuilt in TypeScript, from the research paper." },
      { year: 2025, name: "GitHub profile", repo: "Tahaseen2002", tags: [], text: "The page that introduces me on GitHub." },
      { year: 2026, name: "Health Twin", repo: "healthTwin", tags: ["ai", "full"], text: "A personal health memory, with AI agents that give feedback on daily habits." },
      { year: 2026, name: "Design patterns", repo: "Design_Pattrens", tags: [], text: "My notes on frontend design patterns, written so they are easy to learn from." },
      { year: 2026, name: "This portfolio", repo: "Latest_portfolio_Tahaseen_2026", tags: ["again"], text: "The third portfolio: Next.js, TypeScript and three.js." },
    ],
    github: gh,
  },
  end: {
    kicker: "What's next?",
    title: "Whatever I don't know yet.",
    text: "Show me something new and give me a free evening.",
    link: "See it all on GitHub",
  },
};
