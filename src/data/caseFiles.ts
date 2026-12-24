// "On the job": one case file per company. What I did there, for whom,
// in which industry, and what it achieved. Every fact here comes from
// profile.ts (experience); edit both together.

export type FileProject = {
  name: string;
  client: string; // who it was for
  status: "Current" | "In use" | "Client site" | "Completed" | "Shipped" | "Milestone";
  link?: { label: string; href: string };
  big: string; // short headline on the card front
  from: string; // card gradient
  to: string;
  summary: string;
  points: string[];
};

export type CaseFile = {
  id: string;
  company: string;
  role: string;
  period: string;
  city: string;
  color: string; // lanyard and badge colour (matches the journey pin)
  logo?: string;
  badge: { value: string; label: string }; // the one number on the ID badge
  photo: { src: string; caption: string; pos?: string };
  industries: string[];
  clients: string[];
  brief: string;
  wins: { value: string; label: string }[];
  projects: FileProject[];
  stack: string[];
};

export const caseFiles: CaseFile[] = [
  {
    id: "j2w",
    company: "J2W",
    role: "Software Engineer (Full Stack & AI)",
    period: "Dec 2025 – Present",
    city: "Bengaluru",
    color: "#1f6b4a",
    badge: { value: "2", label: "AI hiring products live" },
    photo: { src: "/photos/ge-id.webp", caption: "On-site at GE HealthCare", pos: "50% 40%" },
    industries: ["HR tech", "Healthcare", "Data & analytics"],
    clients: ["J2W recruiters (in-house)", "VIT campus hiring", "GE HealthCare (on-site)"],
    brief: "J2W is a large recruiting firm. I build the AI products its hiring runs on, from in-house recruiter tools to campus assessments, plus on-site work with an enterprise healthcare client.",
    wins: [
      { value: "2", label: "AI hiring products in production: Talos and AssessAI" },
      { value: "3", label: "AI checks per candidate: scoring, proctoring, identity" },
      { value: "85%", label: "less manual analysis with Talk2Data" },
      { value: "0", label: "engineer steps in the LTS pipeline until the final report" },
    ],
    projects: [
      {
        name: "Talos (formerly TalentSphere)",
        big: "AI hiring",
        from: "#34c08a",
        to: "#0f5e3e",
        client: "J2W recruiters",
        status: "In use",
        summary: "J2W's in-house AI recruitment platform: matching, screening, interview questions and scoring.",
        points: [
          "Resume and job matching: AI reads each resume and ranks it against open roles.",
          "AI screening shortlists candidates before a recruiter steps in.",
          "AI generates interview questions tailored to the role and the candidate.",
          "AI evaluates the answers and scores every candidate, so recruiters compare like for like.",
          "Now the application J2W's recruiters use day to day.",
        ],
      },
      {
        name: "Assessment AI Portal (AssessAI)",
        big: "VIT hiring",
        from: "#3fb6a8",
        to: "#11605a",
        client: "VIT campus hiring",
        status: "Shipped",
        link: { label: "assessai.joulestowatts.com", href: "https://assessai.joulestowatts.com/" },
        summary: "AI scores, proctors and verifies candidates. Ran VIT placement with 3,700 at a time.",
        points: [
          "Built single-handedly: frontend, backend and AWS deployment. Ran VIT with 3,700 candidates at a time.",
          "LLMs grade answers against the question bank and explain each score.",
          "AI proctoring flags cheating and suspicious behaviour in real time.",
          "Identity matching stops impersonation.",
          "Admins plug in their own AI provider keys; question bank, human review and candidate emails are built around it.",
        ],
      },
      {
        name: "Long-Term Storage automation",
        big: "Months → days",
        from: "#4f8df0",
        to: "#1c3f9a",
        client: "GE HealthCare",
        status: "Client site",
        summary: "Automated archiving every build in JFrog Artifactory, so any service can be rebuilt years later.",
        points: [
          "Architected with the team for 100+ applications: a months-long process now takes one to two days.",
          "Three pipelines: one validates the input and reports, one builds each service in parallel, one promotes packages.",
          "Missing packages are read from build errors, promoted and rebuilt automatically.",
          "Owned the test strategy, the Groovy development and the handover to the client team.",
        ],
      },
      {
        name: "Talk2Data",
        big: "−85% effort",
        from: "#a26cf5",
        to: "#4a2aa0",
        client: "J2W product",
        status: "Completed",
        summary: "Ask a question in plain English and get the SQL, a written summary and a chart back in seconds.",
        points: [
          "Natural-language-to-SQL with prompt-engineered LLM workflows, over SQL and MongoDB.",
          "The LLM summarises results and picks the right chart.",
          "Cut manual analysis effort by 85%.",
          "Real-time chat and dashboard in React and Next.js, with secure API key management.",
        ],
      },
    ],
    stack: ["TypeScript", "Python", "Groovy", "JFrog Artifactory", "SQL", "MongoDB", "Next.js", "LLM APIs"],
  },
  {
    id: "codinglimits",
    company: "CodingLimits",
    role: "Software Engineer",
    period: "May 2024 – Jul 2025",
    city: "Nellore",
    color: "#24408e",
    badge: { value: "50+", label: "enterprise clients" },
    logo: "/photos/cl-logo.webp",
    photo: { src: "/photos/cl-techteam.webp", caption: "The tech team", pos: "50% 45%" },
    industries: ["HR tech", "SaaS"],
    clients: ["50+ enterprise clients", "Recruiters, account managers & team leads", "Worked directly with the founders"],
    brief: "Where I became a backend developer: I learnt NestJS, wrote and secured APIs, and built Talsy, a talent discovery and recruitment platform, from scratch to production on GCP.",
    wins: [
      { value: "50+", label: "enterprise clients on Talsy" },
      { value: "150+", label: "REST APIs built and optimised" },
      { value: "<50ms", label: "response times under high concurrency" },
      { value: "99.9%", label: "uptime on GCP and Vercel" },
    ],
    projects: [
      {
        name: "Talsy",
        big: "150+ APIs",
        from: "#4f7cf0",
        to: "#1d3489",
        client: "50+ enterprise clients",
        status: "Shipped",
        summary: "Talent discovery and recruitment platform. Where I learnt backend and built it end to end.",
        points: [
          "Learnt NestJS and backend from the ground up: writing APIs, then securing them.",
          "Built and optimised 150+ REST APIs with <50ms responses under load.",
          "Next.js and React on the front, NestJS on the back.",
        ],
      },
      {
        name: "Personas & role-based access",
        big: "RBAC",
        from: "#6a6ff2",
        to: "#2e2b8f",
        client: "Recruiters, account managers, team leads",
        status: "Shipped",
        summary: "Every persona in Talsy sees and does only what their role allows.",
        points: [
          "Worked on personas for recruiters, account managers, team leads and more.",
          "Role-based access control across client companies (multi-tenant).",
          "Authentication and sessions secured with JWT.",
        ],
      },
      {
        name: "AI resume parsing & matching",
        big: "AI matching",
        from: "#2fb3d6",
        to: "#145f86",
        client: "Talsy recruiters",
        status: "Shipped",
        summary: "AI reads each resume and matches candidates to open roles.",
        points: [
          "AI resume parsing pulls out skills and experience.",
          "Resume-to-job matching ranks candidates for each role.",
          "Automated first-round screening for recruiters.",
        ],
      },
      {
        name: "Scratch to production",
        big: "99.9%",
        from: "#3c8fd8",
        to: "#173f73",
        client: "Talsy platform",
        status: "Shipped",
        summary: "I understood the whole app, from the first commit to production on GCP.",
        points: [
          "Production builds deployed on GCP and Vercel.",
          "CI/CD pipelines for every release.",
          "Kept the platform at 99.9% uptime.",
        ],
      },
    ],
    stack: ["NestJS", "Node.js", "TypeScript", "Next.js", "React", "JWT", "GCP", "Vercel"],
  },
  {
    id: "fms",
    company: "FMS Solutions",
    role: "Software Engineer (Former Intern)",
    period: "Jun 2023 – Apr 2024",
    city: "Hyderabad",
    color: "#c26a3a",
    badge: { value: "Intern → FTE", label: "full-time offer on performance" },
    photo: { src: "/photos/fms-team.webp", caption: "The FMS team" },
    industries: ["Payroll", "Store analytics"],
    clients: ["FMS stores across the US & Canada", "Our microservice application"],
    brief: "I joined knowing HTML, CSS, JavaScript and a little Angular. I left a full-time engineer, shipping React and Next.js for the portal a 50-year-old company runs its US and Canada stores on.",
    wins: [
      { value: "Intern → FTE", label: "full-time offer on performance" },
      { value: "2 → 1", label: "Angular and React frontends rebuilt as one Next.js POC" },
      { value: "1,000+", label: "US and Canada stores on the FMS Portal" },
    ],
    projects: [
      {
        name: "Where I started",
        big: "HTML → React",
        from: "#f59e6b",
        to: "#b4502a",
        client: "FMS, as an intern",
        status: "Milestone",
        summary: "Joined with HTML, CSS, JavaScript and a little Angular. Started as a React-focused developer.",
        points: [
          "Learnt React by building real features.",
          "Picked up Next.js by rebuilding our real application.",
          "Converted to full-time on the strength of my work.",
        ],
      },
      {
        name: "The Next.js POC",
        big: "2 apps → 1",
        from: "#f4b23e",
        to: "#b0661a",
        client: "FMS, internal application",
        status: "Completed",
        summary: "Our microservice app had an Angular and React frontend on .NET. We rebuilt it in Next.js as a POC demo.",
        points: [
          "Worked with one senior engineer on the revamp.",
          "Moved Angular and React screens into a single Next.js codebase.",
          "Learnt Next.js while doing it.",
        ],
      },
      {
        name: "FMS Portal",
        big: "1,000+ stores",
        from: "#ff8a4c",
        to: "#b3441b",
        client: "FMS stores across the US & Canada",
        status: "Shipped",
        summary: "The portal behind revenue, sales and labour for 1,000+ US and Canada stores. I owned React modules.",
        points: [
          "Built the graphs and tables for revenue, labour and sales.",
          "Integrated live APIs and made them fast, with efficient fetching and HTTP interceptors.",
          "Learnt to optimise and secure solutions on a live product.",
        ],
      },
    ],
    stack: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Angular", "REST APIs"],
  },
];
