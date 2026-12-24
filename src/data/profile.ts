// All portfolio content lives here. Edit this file to update the site.

export const profile = {
  name: "Shaik Tahaseen",
  role: "Full Stack Software Engineer",
  tagline: "I build AI-powered, cloud-native products — from idea to production.",
  location: "Ongole, India",
  email: "tahaseen292@gmail.com",
  phone: "+91 6305637129",
  linkedin: "https://www.linkedin.com/in/tahaseen-shaik/",
  github: "https://github.com/Tahaseen2002",
  resume: "/resume.pdf", // drop your PDF into /public/resume.pdf
  headshot: "/Tahaseen.webp", // compressed copy of Tahaseen.png
  ogImage: "/Tahaseen.png",
  // Hero paragraph under the headline
  intro:
    "3+ years building full-stack and AI products, at work and on my own: AI recruitment and assessment platforms, release automation, conversational analytics, an ATS and developer tools.",
  // Numbers band under the hero (the last one is shown in the accent colour)
  stats: [
    { value: "3+", label: "Years building products" },
    { value: "21", label: "Public repositories" },
    { value: "6", label: "Live demos on Vercel" },
    { value: "8", label: "AI analyses in Pulsevo" },
  ],
};

export type Engagement = {
  name: string;
  status: string; // e.g. "Current", "Client site", "Completed"
  summary: string;
  points: string[];
};

export type Job = {
  role: string;
  company: string;
  period: string;
  intro: string;
  stack: string[];
  highlights: string[];
  engagements?: Engagement[]; // projects within one role, newest first
};

export const experience: Job[] = [
  {
    role: "Software Engineer (Full Stack & AI)",
    company: "J2W",
    period: "Dec 2025 – Present",
    intro:
      "Building the AI products J2W's recruitment runs on, from in-house recruiter tools to campus assessments, plus on-site work with enterprise clients.",
    stack: ["TypeScript", "Python", "Groovy", "JFrog Artifactory", "SQL", "MongoDB", "React", "Next.js", "LLM APIs"],
    highlights: [],
    engagements: [
      {
        name: "Talos (formerly TalentSphere)",
        status: "In use",
        summary:
          "J2W's in-house AI recruitment platform, now used by its recruiters: resume and job matching, AI screening, AI-generated interview questions, and AI evaluation and scoring of candidates.",
        points: [
          "Resume and job matching: AI reads each resume and ranks it against open roles.",
          "AI screening shortlists candidates before a recruiter steps in.",
          "AI generates interview questions tailored to the role and the candidate.",
          "AI evaluates answers and scores every candidate consistently.",
        ],
      },
      {
        name: "Assessment AI Portal (AssessAI)",
        status: "Shipped",
        summary:
          "An AI-first assessment platform, used to run campus hiring for VIT (assessai.joulestowatts.com). AI scores candidates, proctors them and verifies who they are, from test to final result.",
        points: [
          "Built single-handedly: frontend, backend and AWS deployment. The VIT drive ran with 3,700 candidates at a time.",
          "AI evaluation engine: LLMs grade candidate answers against the question bank and produce scores with reasoning, replacing manual grading.",
          "AI proctoring: models monitor test sessions to flag cheating and suspicious behaviour in real time.",
          "AI identity verification: matches each candidate against their registered identity to prevent impersonation.",
          "Pluggable model layer: admins connect their own AI provider API keys, and evaluation, proctoring and identity checks run automatically through them.",
          "Built the platform around the AI: question bank management, grading with a human review stage, and automated candidate emails.",
        ],
      },
      {
        name: "GE HealthCare — Long-Term Storage (LTS) Automation",
        status: "Client site",
        summary:
          "Worked on-site at GE HealthCare to automate their Long-Term Storage process. This process archives every build artifact as an immutable record in JFrog Artifactory, so any microservice can be rebuilt from scratch years later.",
        points: [
          "Architected the solution with the team for 100+ applications, each with its own versions and packages. A manual process that took months now finishes in one to two days and needs no engineer intervention until it reports success or failure.",
          "Developed three coordinated Groovy pipelines. An LTS orchestrator validates the input, creates LTS branches and starts a Branch Pipeline for each microservice in parallel batches. A Promotion pipeline handles artifact promotion.",
          "Automated dependency resolution: the pipeline reads missing artifacts from build errors, promotes them and rebuilds until the verification build succeeds.",
          "Replaced unstructured failure reporting with a single consolidated pass/fail report across every microservice.",
          "Owned the test strategy, the Groovy development and the final project handover to the client team.",
        ],
      },
      {
        name: "Talk2Data",
        status: "Completed",
        summary:
          "A conversational AI analytics platform: ask a question in plain English and get the SQL, a written summary and an interactive chart back in seconds.",
        points: [
          "Natural-language-to-SQL engine: LLM workflows with prompt engineering produce accurate, context-aware SQL, so non-technical users can query data without writing code.",
          "AI insights: the LLM summarizes query results in plain language and picks the right visualization for the data automatically.",
          "Cut manual analysis effort by 85% and sharply reduced query turnaround, which increased data usage across teams.",
          "Built the real-time chat, dashboard and chart-rendering interface with React and Next.js, working over both SQL and MongoDB data.",
          "Designed secure API key management and a scalable architecture for LLM workflows.",
        ],
      },
    ],
  },
  {
    role: "Software Engineer",
    company: "CodingLimits",
    period: "May 2024 – Jul 2025",
    intro:
      "Where I became a backend developer: I learnt NestJS, wrote and secured APIs, and built Talsy, a talent discovery and recruitment platform, from scratch to production, working directly with the founders.",
    stack: ["NestJS", "Node.js", "Next.js", "React", "TypeScript", "GCP"],
    highlights: [
      "Built Talsy end to end, used by 50+ enterprise clients.",
      "Took requirements from stakeholders, gave demos and worked from live user feedback.",
      "Mentored teammates while learning NestJS and Next.js.",
      "Learnt NestJS and backend from the ground up: writing APIs, then securing them.",
      "Worked on personas and role-based access for recruiters, account managers, team leads and more.",
      "Built and optimized 150+ REST APIs with <50ms response times under high concurrency.",
      "Architected a multi-tenant RBAC system with JWT-based authentication.",
      "Delivered AI resume parsing and resume-to-job matching to automate screening.",
      "Took the application from scratch to production builds on GCP and Vercel, with CI/CD and 99.9% uptime.",
    ],
  },
  {
    role: "Software Engineer (Former Intern)",
    company: "FMS Solutions",
    period: "Jun 2023 – Apr 2024",
    intro:
      "Joined as an intern knowing HTML, CSS, JavaScript and a little Angular, started as a React-focused developer, and grew into a full-time software engineer.",
    stack: ["React", "Next.js", "Angular", "JavaScript", "REST APIs"],
    highlights: [
      "With one senior engineer, rebuilt our microservice application (Angular and React on .NET) in Next.js as a POC demo.",
      "Earned a full-time offer based on performance.",
      "Owned React modules in the FMS Portal, where 1,000+ stores across the US and Canada track revenue, labour and sales.",
      "Integrated live APIs, sped them up with efficient data fetching and HTTP interceptors, and learnt to secure them.",
    ],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "JavaScript", "HTML5", "CSS3", "Bootstrap"] },
  { group: "Backend", items: ["NestJS", "Node.js", "Python", "REST APIs"] },
  { group: "AI / LLM", items: ["LLM Integration", "Prompt Engineering", "AI Agents", "OpenAI APIs", "Open-source LLMs"] },
  { group: "Data", items: ["MongoDB", "Mongoose", "SQL", "Data Pipelines"] },
  { group: "Cloud & DevOps", items: ["GCP", "Vercel", "GitHub Actions", "Groovy Pipelines", "JFrog Artifactory", "Docker"] },
  { group: "Practices", items: ["JWT Auth", "RBAC", "System Design", "Agile / Scrum"] },
];

export const education = {
  school: "Rajiv Gandhi University of Knowledge and Technologies (IIIT), Nuzvid",
  degree: "B.Tech in Computer Science & Engineering",
  period: "2019 – 2023",
  gpa: "8.5",
};
