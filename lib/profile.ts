export const profile = {
  name: "Prince Agyei Tuffour",
  location: "Austin, TX",
  fields: "AI systems, machine learning, math, software engineering.",
  bio: "Most people call me Nana. I test software by day, build open-source ML tools by night, and run the tech for a health nonprofit back home in Ghana. Otherwise: soccer, tennis, chess, and a bass guitar that is slowly forgiving me.",
  experience: [
    {
      company: "dynaConnections",
      role: "Software QA Engineer",
      start: "2025-03",
      end: null,
      line: "Test automation for enterprise web apps, from unit tests to end-to-end.",
      detail:
        "I design the automation frameworks, write tests across the full stack, and work with developers to reproduce and close out defects.",
    },
    {
      company: "Akomapa Health Foundation",
      role: "CTO & Co-founder",
      start: "2024-01",
      end: null,
      line: "Building Nkwapa, the medical record for community clinics in Ghana.",
      detail:
        "I lead technical strategy and infrastructure, and work with healthcare workers to turn how a clinic day really runs into software.",
    },
    {
      company: "Cita Marketplace",
      role: "Software Engineer Intern",
      start: "2023-06",
      end: "2023-09",
      line: "Features and APIs for a marketplace connecting local vendors with customers.",
      detail:
        "I built REST endpoints, integrated third-party services, and took part in code review.",
    },
  ],
  education: [
    { school: "Oregon State University", degree: "M.S. Mathematics", year: "2023" },
    { school: "KNUST, Ghana", degree: "B.S. Mathematics", year: "2020" },
  ],
} as const;
