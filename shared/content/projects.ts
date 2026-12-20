export type ProjectStatus = "sample" | "published";

export interface Project {
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  github?: string;
  link?: string;
  status: ProjectStatus;
  featured: boolean;
}

// Sample entries: the owner replaces them with real projects (status 'published').
// Links are added only when they are verified to exist.
export const projects: Project[] = [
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

export function published(items: readonly Project[]): Project[] {
  return items.filter((item) => item.status === "published");
}
