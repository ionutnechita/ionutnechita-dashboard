import type { ExperienceItem } from "./experience";
import type { Project } from "./projects";

// Invented examples of entries, kept to show their shape. Nothing in the site
// imports this file, so none of it is shown or sent to a browser; the tests
// use it as stand-in content.
export const sampleProjects: Project[] = [
  {
    slug: "enterprise-resource-platform",
    title: "Enterprise Resource Platform",
    description:
      "Platformă completă de gestionare a resurselor pentru companii mijlocii, cu module pentru HR, financiar, proiecte și inventar. Construită cu Vue, Node.js și MongoDB, implementând o arhitectură de microservicii.",
    technologies: ["Vue", "Node.js", "MongoDB", "Docker", "Microservices"],
    status: "sample",
    featured: true,
  },
  {
    slug: "analytics-dashboard",
    title: "Analytics Dashboard",
    description:
      "Dashboard interactiv pentru vizualizarea și analiza datelor în timp real. Utilizează D3.js pentru grafice complexe și Vue pentru UI. Include funcționalități de export date și rapoarte personalizabile.",
    technologies: ["Vue", "TypeScript", "D3.js", "Socket.io", "Vuex"],
    status: "sample",
    featured: true,
  },
  {
    slug: "ecommerce-platform",
    title: "E-commerce Platform",
    description:
      "Platformă de e-commerce full-stack cu funcționalități de gestionare a produselor, coș de cumpărături, procesare plăți și administrare comenzi. Construită cu Nuxt.js, Stripe și MongoDB.",
    technologies: [
      "Nuxt.js",
      "MongoDB",
      "Stripe",
      "Tailwind CSS",
      "Authentication",
    ],
    status: "sample",
    featured: true,
  },
  {
    slug: "crm-system",
    title: "CRM System",
    description:
      "Sistem de management al relațiilor cu clienții cu funcționalități de urmărire a contactelor, gestiune oportunități, integrare email și raportare avansată.",
    technologies: ["Vue", "Express", "PostgreSQL", "Redis", "OAuth"],
    status: "sample",
    featured: false,
  },
  {
    slug: "mobile-fitness-app",
    title: "Mobile Fitness App",
    description:
      "Aplicație mobilă pentru fitness cu tracking activități, planuri de antrenament personalizate și integrare cu dispozitive wearable.",
    technologies: ["Vue Native", "Firebase", "Vuex", "Health API", "Capacitor"],
    status: "sample",
    featured: false,
  },
  {
    slug: "task-management-tool",
    title: "Task Management Tool",
    description:
      "Aplicație de management al sarcinilor cu interfață drag-and-drop, colaborare în timp real și notificări.",
    technologies: ["Vue.js", "Node.js", "MongoDB", "Socket.io", "JWT"],
    status: "sample",
    featured: false,
  },
];

export const sampleExperience: ExperienceItem[] = [
  {
    id: 1,
    role: "Lead Software Engineer",
    company: "TechCorp International",
    period: "2020 - Prezent",
    description: [
      "Conducerea unei echipe de 8 dezvoltatori în proiectarea și implementarea unei platforme SaaS pentru managementul proceselor de business.",
      "Dezvoltarea unei arhitecturi microservices bazată pe Node.js și TypeScript, cu o reducere de 40% a timpului de development pentru noi funcționalități.",
      "Implementarea unei strategii de CI/CD folosind GitHub Actions și AWS, rezultând în deployment-uri de 3 ori mai rapide și o reducere cu 60% a erorilor în producție.",
    ],
    technologies: [
      "TypeScript",
      "Node.js",
      "Vue",
      "AWS",
      "MongoDB",
      "Docker",
      "Kubernetes",
    ],
    status: "sample",
  },
  {
    id: 2,
    role: "Senior Frontend Developer",
    company: "Digital Solutions SRL",
    period: "2017 - 2020",
    description: [
      "Dezvoltarea unei aplicații web bazate pe Vue pentru vizualizarea și analiza datelor în timp real, utilizată de peste 5000 de utilizatori zilnic.",
      "Implementarea unei biblioteci de componente reutilizabile care a redus timpul de dezvoltare a noilor funcționalități cu 35%.",
      "Optimizarea performanței frontend, rezultând într-o îmbunătățire cu 60% a timpului de încărcare și cu 40% a scorului Lighthouse.",
    ],
    technologies: [
      "JavaScript",
      "Vue",
      "Vuex",
      "Sass",
      "Jest",
      "Webpack",
      "GraphQL",
    ],
    status: "sample",
  },
  {
    id: 3,
    role: "Full Stack Developer",
    company: "InnoTech Systems",
    period: "2015 - 2017",
    description: [
      "Dezvoltarea și mentenanța aplicațiilor web folosind MEVN stack (MongoDB, Express, Vue, Node.js).",
      "Implementarea de API-uri RESTful pentru integrarea cu sisteme terțe și servicii de plată.",
      "Colaborarea cu echipa de design pentru implementarea de interfețe responsive și accesibile.",
    ],
    technologies: [
      "JavaScript",
      "Vue",
      "Node.js",
      "Express",
      "MongoDB",
      "REST API",
      "HTML/CSS",
    ],
    status: "sample",
  },
  {
    id: 4,
    role: "Junior Software Developer",
    company: "TechStart Agency",
    period: "2013 - 2015",
    description: [
      "Dezvoltarea de componente frontend pentru site-uri web și aplicații utilizând HTML, CSS și JavaScript.",
      "Integrarea cu CMS-uri și platforme de e-commerce.",
      "Colaborarea cu designeri și alți dezvoltatori în cadrul unei echipe agile.",
    ],
    technologies: [
      "HTML",
      "CSS",
      "JavaScript",
      "jQuery",
      "PHP",
      "WordPress",
      "Bootstrap",
    ],
    status: "sample",
  },
];
