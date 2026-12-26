import {
    mobile,
    backend,
    creator,
    web,
    javascript,
    typescript,
    reactjs,
    tailwind,
    nodejs,
    nextjs,
    docker,
    mongodb,
    git,
    java,
    postgresql,
    redis,
    innovate,
    internshala,
    cybervidya,
    quikkred,
    fidelity,
    finvox,
    vikam,
    quikkredCrm,
    quikkredConnect,
    portfolio,
    codewarden,
    knitpad,
    ferrokv,
    latchkey,
    logo1,
    logo2,
  } from "../assets";

  export const navLinks = [
    {
      id: "about",
      title: "About",
    },
    {
      id: "work",
      title: "Work",
    },
    {
      // A separate page (built by scripts/build-pages.js), not a section.
      id: "blog",
      title: "Blog",
      href: "/blog",
    },
    {
      id: "contact",
      title: "Contact",
    },
  ];

  const services = [
    {
      title: "Full-Stack Developer",
      icon: web,
    },
    {
      title: "Mobile App Developer",
      icon: backend,
    },
    {
      title: "Fintech Systems",
      icon: mobile,
    },
    {
      title: "Cyber Security",
      icon: creator,
    },
  ];

  // Medallions on the 3D carousel (src/stage/Carousel.jsx). They are sized for
  // 12; with many more, make them smaller there or they overlap.
  const technologies = [
    {
      name: "TypeScript",
      icon: typescript,
    },
    {
      name: "JavaScript",
      icon: javascript,
    },
    {
      name: "React JS",
      icon: reactjs,
    },
    {
      name: "Next JS",
      icon: nextjs,
    },
    {
      name: "Node JS",
      icon: nodejs,
    },
    {
      name: "PostgreSQL",
      icon: postgresql,
    },
    {
      name: "MongoDB",
      icon: mongodb,
    },
    {
      name: "Redis",
      icon: redis,
    },
    {
      name: "Docker",
      icon: docker,
    },
    {
      name: "Tailwind CSS",
      icon: tailwind,
    },
    {
      name: "Java",
      icon: java,
    },
    {
      name: "Git",
      icon: git,
    },
  ];

  // Newest first.
  const experiences = [
    {
      title: "Software Developer",
      company_name: "Quikkred",
      icon: quikkred,
      iconBg: "#ffffff",
      date: "Jan 2026 – Present",
      // In order of priority.
      points: [
        "Lead all of Quikkred's product development, from the website, loan management CRM and backend to Quikkred Connect, VIKAM and Finvox, and oversee the company's entire loan disbursement process.",
        "Website, CRM and backend: lead the quikkred.in website, the loan management CRM (React 19, TypeScript) and the multi-tenant lending backend (Fastify, Kysely), covering disbursal, bank payment files, PhonePe e-mandates, credit-bureau reporting, permission controls and OCR receipt capture.",
        "Fluxusforge Lending Cloud: the largest contributor to Quikkred's multi-tenant, white-label lending platform, where each client gets its own branded website, borrower app, lender CRM and lending engine on its own domain and databases; worked mainly on the lending engine API (Fastify, TypeScript), the third-party integrations layer, the CRM and the security documentation.",
        "Quikkred Connect: lead the React Native (Expo) app for retail lending partners and built most of it, including PhonePe and PayU payments over UPI, biometric app lock, push notifications and live support chat.",
        "VIKAM: lead the money and rewards app for India; upgraded it to Expo SDK 54 with support for 10 languages and hardened its OTP sign-in.",
        "Finvox: lead the end-to-end encrypted team chat for web and mobile, with MLS group encryption, HPKE device linking, encrypted attachments, tenant isolation using PostgreSQL row-level security, and LiveKit voice and video calls.",
      ],
    },
    {
      title: "Software Developer",
      company_name: "Fidelity International Limited",
      icon: fidelity,
      iconBg: "#b72e2a", // Fidelity red, so the square logo fills the circle
      date: "Jan 2025 – Jul 2025",
      points: [
        "Underwent intensive training in Java and applied acquired skills by building a complete project, demonstrating proficiency in object-oriented programming, backend logic, and application structure.",
        "Collaborated with a team to modernize legacy applications by automating containerization and CI/CD workflows using Docker, Kubernetes, and AI-powered tools integrated via Model Context Protocol (MCP) for scalable, cloud-native deployment.",
      ],
    },
    {
      title: "Cybersecurity",
      company_name: "Innovate Intern",
      icon: innovate,
      iconBg: "#383E56",
      date: "August 2024",
      points: [
        "Gaining valuable insights into the evolving landscape of cybersecurity threats and vulnerabilities, the ethical considerations around developing security tools, and the importance of educating the public on cybersecurity. ",
        "Made a project titled “Visualizing Intelligence Analysis and Investigation Techniques” where I did a security audit of a website and found 14 vulnerabilities.",
      ],
    },
    {
      title: "Cyber Defense Engineering",
      company_name: "Cybervidyapeeth",
      icon: cybervidya,
      iconBg: "#E6DEDD",
      date: "September 2023",
      points: [
        "Learned about some tools related to Defensive and Offensive Security",
        "Built a project of Password Cracking which cracks password using Brute Force and Dictionary Attack",
      ],
    },
    {
      title: "Ethical Hacking",
      company_name: "Internshala",
      icon: internshala,
      iconBg: "#383E56",
      date: "August 2023",
      points: [
        "Gained some knowledge about Ethical Hacking , its concepts and tools",
        "Solved some labs to gain practical knowledge",
      ],
    },
  ];

  const testimonials = [
    {
      testimonial:
        "Jagrat is a hardworking student and is always ready to learn new things",
      name: "Arko Bagchi",
      designation: "Assistant Professor",
      company: "MRIIRS-School of Engineering & Technology",
      // No `image`: the card shows initials. To add a photo, put it in
      // src/assets and set image: <imported file>.
    },
    {
      testimonial:
        "He is a good listener and helps everyone around him",
      name: "Miss Abha",
      designation: "CDC Professor",
      company: "MRIIRS-School of Engineering & Technology",
    },
  ];

  // Shown in two groups on the Projects section (`type`: "work" or "personal"),
  // in this order. `label` is shown on the image. `live_link`,
  // `source_code_link` and `demo_video_link` (a narrated video in
  // public/videos, with `demo_video_length`) are optional; work projects
  // have private code.
  const projects = [
    {
      type: "work",
      name: "Quikkred CRM & Lending Platform",
      label: "Lead developer",
      description:
        "I lead Quikkred's loan management CRM, its multi-tenant lending backend and the quikkred.in website, and oversee the entire loan disbursement process: disbursal, bank payment files, PhonePe e-mandates and credit-bureau reporting.",
      tags: [
        { name: "react", color: "blue-text-gradient" },
        { name: "fastify", color: "green-text-gradient" },
        { name: "typescript", color: "pink-text-gradient" },
      ],
      image: quikkredCrm,
      live_link: "https://www.quikkred.in/",
    },
    {
      type: "work",
      name: "VIKAM: Money App for Bharat",
      label: "Lead developer",
      description:
        "I lead VIKAM, a money and rewards app for India in 10+ languages. I upgraded the Expo mobile app to SDK 54, added the 10-language support, hardened OTP sign-in, and built parts of the rewards wallet and the admin exports.",
      tags: [
        { name: "expo", color: "blue-text-gradient" },
        { name: "next.js", color: "green-text-gradient" },
        { name: "fastify", color: "pink-text-gradient" },
      ],
      image: vikam,
      live_link: "https://vikam.io/",
    },
    {
      type: "work",
      name: "Quikkred Connect",
      label: "Lead developer",
      description:
        "I lead and built most of Quikkred Connect, the React Native app for Quikkred's retail lending partners, with PhonePe and PayU payments over UPI, biometric app lock, push notifications and live support chat.",
      tags: [
        { name: "react-native", color: "blue-text-gradient" },
        { name: "expo", color: "green-text-gradient" },
        { name: "upi", color: "pink-text-gradient" },
      ],
      image: quikkredConnect,
    },
    {
      type: "work",
      name: "Finvox: Encrypted Team Chat",
      label: "Lead developer",
      description:
        "I lead Finvox, a security-first team chat for web and mobile. Messages and files are end-to-end encrypted (MLS, HPKE), each tenant's data is isolated with PostgreSQL row-level security, and voice and video calls run on LiveKit.",
      tags: [
        { name: "typescript", color: "blue-text-gradient" },
        { name: "e2ee", color: "green-text-gradient" },
        { name: "react-native", color: "pink-text-gradient" },
      ],
      image: finvox,
    },
    {
      type: "personal",
      name: "ferrokv: Redis-compatible Store on My Own Raft",
      description:
        "A key-value store in Rust that speaks the Redis protocol and copies every write across 3 to 5 nodes with Raft written from scratch. A seeded simulator replays any failure exactly, and a chaos harness kills and partitions real processes, then checks that the clients' history is linearizable; run against three planted consensus bugs, it caught two, and the write-up explains the miss. Fuzzed parsers, optional authentication between nodes, and joint consensus for membership changes. After the leader is killed, writes resume in a median of 709 ms. The live site runs the real Raft core in 3D, compiled to WebAssembly: kill the leader and watch.",
      tags: [
        { name: "rust", color: "blue-text-gradient" },
        { name: "raft", color: "green-text-gradient" },
        { name: "webassembly", color: "pink-text-gradient" },
      ],
      image: ferrokv,
      live_link: "https://ferrokv.jagratarora.com/",
      source_code_link: "https://github.com/JagratArora1/ferrokv",
      demo_video_link: "/videos/ferrokv-demo.mp4",
      demo_video_length: "3 min",
    },
    {
      type: "personal",
      name: "latchkey: Passkey-first Identity Provider",
      description:
        "An OAuth 2.1 and OpenID Connect provider with no passwords: passkeys with autofill, an email code or link as the fallback, TOTP and recovery codes. Authorization code with PKCE (S256) only, refresh-token rotation with reuse detection, signing keys encrypted at rest and rotated by the server, consent, and an audit log Postgres keeps append-only. Runs on Vercel and Neon; the admin console signs in through latchkey itself. Checked with the OpenID Foundation's conformance suite (Basic, Config and logout plans), a 150-threat STRIDE model and an RFC 9700 checklist that maps each rule to its code and tests.",
      tags: [
        { name: "oauth2.1", color: "blue-text-gradient" },
        { name: "oidc", color: "green-text-gradient" },
        { name: "passkeys", color: "pink-text-gradient" },
      ],
      image: latchkey,
      live_link: "https://latchkey-demo.vercel.app/",
      demo_video_link: "/videos/latchkey-demo.mp4",
      demo_video_length: "3 min",
    },
    {
      type: "personal",
      name: "knitpad: Local-first Collaborative Notes",
      description:
        "Notes and kanban boards that work fully offline as an installable PWA and merge every device's edits without conflicts: Yjs CRDTs in IndexedDB, synced through a Hocuspocus server on Fly.io with Postgres. Live cursors, share links, version history, per-user undo and on-device semantic search. Convergence proven by property tests and three-browser offline tests; zero axe violations in 26 states, and an NVDA screen-reader pass on the live site.",
      tags: [
        { name: "react", color: "blue-text-gradient" },
        { name: "yjs-crdt", color: "green-text-gradient" },
        { name: "pwa", color: "pink-text-gradient" },
      ],
      image: knitpad,
      live_link: "https://knitpad.jagratarora.com/",
      source_code_link: "https://github.com/JagratArora1/knitpad",
      demo_video_link: "/videos/knitpad-demo.mp4",
      demo_video_length: "2 min",
    },
    {
      type: "personal",
      name: "codewarden: AI Security Reviewer",
      description:
        "A GitHub App that reviews pull requests for security issues: Semgrep, gitleaks and OSV-Scanner run in a locked-down Docker sandbox, a model triages every finding as schema-validated output, and one review is posted per commit. Hosted on Vercel and GitHub Actions, measured at F1 90.5% on hand-labelled findings from OWASP Juice Shop and NodeGoat. Also a CLI and an MCP server.",
      tags: [
        { name: "typescript", color: "blue-text-gradient" },
        { name: "temporal", color: "green-text-gradient" },
        { name: "docker", color: "pink-text-gradient" },
      ],
      image: codewarden,
      live_link: "https://codewarden.jagratarora.com/",
      source_code_link: "https://github.com/JagratArora1/codewarden",
      demo_video_link: "/videos/codewarden-demo.mp4",
      demo_video_length: "3 min",
    },
    {
      type: "personal",
      name: "MeetAI: Virtual Meeting Assistant",
      description:
        "An AI-powered platform where users create their own AI agent and hold interactive meetings with it, whether for brainstorming ideas, asking questions or getting instant help.",
      tags: [
        { name: "next.js", color: "blue-text-gradient" },
        { name: "polar", color: "green-text-gradient" },
        { name: "neondb", color: "pink-text-gradient" },
      ],
      image: logo2,
      live_link: "https://meetai.jagratarora.com/",
      source_code_link: "https://github.com/JagratArora1/meetai",
      demo_video_link: "/videos/meetai-demo.mp4",
      demo_video_length: "3 min",
    },
    {
      type: "personal",
      name: "Portfolio Website",
      description:
        "This site: React 19 and three.js with interactive 3D scenes, a pull-string lamp for light and dark mode, smooth scrolling, a static blog, and pages built for search engines and AI assistants.",
      tags: [
        { name: "react", color: "blue-text-gradient" },
        { name: "three.js", color: "green-text-gradient" },
        { name: "tailwind", color: "pink-text-gradient" },
      ],
      image: portfolio,
      live_link: "https://www.jagratarora.com/",
      source_code_link: "https://github.com/JagratArora1/Jagrat_Portfolio",
    },
    {
      type: "personal",
      name: "Infini: AI SaaS Platform",
      description:
        "A SaaS AI platform where users ask questions and generate images, videos and music from prompts.",
      tags: [
        { name: "react", color: "blue-text-gradient" },
        { name: "clerk", color: "green-text-gradient" },
        { name: "prisma", color: "pink-text-gradient" },
      ],
      image: logo1,
      live_link: "https://infini.jagratarora.com/",
      source_code_link: "https://github.com/JagratArora1/ai-saas-platform",
      demo_video_link: "/videos/infini-demo.mp4",
      demo_video_length: "2 min",
    },
  ];

  // Your public profiles. Shown in the footer; keep in sync with "sameAs" in
  // index.html so search engines link these accounts to this site.
  const socialLinks = [
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/jagratarora/",
    },
    {
      name: "GitHub",
      url: "https://github.com/JagratArora1",
    },
  ];

  export { services, technologies, experiences, testimonials, projects, socialLinks };

