export const projectCategories = ["all", "frontend", "backend", "mobile", "fullstack"];

/**
 * Données de secours utilisées quand Supabase n'est pas configuré
 * (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY absents).
 * Même forme que les lignes de la table `projects`, ce qui permet de
 * réutiliser exactement le même code d'affichage.
 */
export const fallbackProjects = [
    {
        id: "portfolio",
        category: "fullstack",
        media_type: "image",
        media_url: "/projects/projet-portfolio.jpg",
        accent: "teal",
        icon: null,
        tags: ["React", "Tailwind CSS", "NodeJS", "Vite"],
        link: "#",
        github: "https://github.com/donvide/portefolio",
        featured: true,
        sort_order: 10,
        title_fr: "Mon portefolio",
        title_en: "My portfolio",
        description_fr:
            "Réalisé avec React, Tailwind CSS et Vite, ce projet met en avant mes compétences en développement web et ma passion pour la création de sites modernes et réactifs.",
        description_en:
            "Built with React, Tailwind CSS and Vite, this project highlights my web development skills and my interest in modern, responsive interfaces.",
    },
    {
        id: "landing",
        category: "frontend",
        media_type: "video",
        media_url: "/projects/projet-landing.webm",
        accent: "amber",
        icon: null,
        tags: ["React", "Tailwind CSS", "Python"],
        link: "https://donvide.github.io/landing-page/",
        github: "https://github.com/donvide/portefolio",
        featured: true,
        sort_order: 20,
        title_fr: "Landing page",
        title_en: "Landing page",
        description_fr: "Un projet de landing page réalisé avec React, Tailwind CSS et Python.",
        description_en: "A landing page project built with React, Tailwind CSS and Python.",
    },
    {
        id: "stock",
        category: "fullstack",
        media_type: "gradient",
        media_url: null,
        accent: "teal",
        icon: "Boxes",
        tags: ["PHP", "MySQL", "Bootstrap"],
        link: "#",
        github: "https://github.com/donvide",
        featured: false,
        sort_order: 30,
        title_fr: "Gestion de stock",
        title_en: "Stock management",
        description_fr:
            "Application de gestion d'inventaire avec suivi des entrées/sorties, recherche avancée et exports. Un CRUD complet pensé pour être simple et efficace.",
        description_en:
            "Inventory management app with stock in/out tracking, advanced search and exports. A complete CRUD designed to be simple and efficient.",
    },
    {
        id: "shop",
        category: "fullstack",
        media_type: "gradient",
        media_url: null,
        accent: "amber",
        icon: "ShoppingCart",
        tags: ["React", "Node.js", "MySQL"],
        link: "#",
        github: "https://github.com/donvide",
        featured: false,
        sort_order: 40,
        title_fr: "Boutique e-commerce",
        title_en: "E-commerce store",
        description_fr:
            "Plateforme de vente en ligne avec catalogue, panier et paiement. Mise en pratique du frontend React et d'une API Node.js reliée à MySQL.",
        description_en:
            "Online store with catalog, cart and checkout. A practical exercise combining a React frontend with a Node.js API connected to MySQL.",
    },
    {
        id: "api",
        category: "backend",
        media_type: "gradient",
        media_url: null,
        accent: "teal",
        icon: "Rocket",
        tags: ["Node.js", "Express", "MongoDB"],
        link: "#",
        github: "https://github.com/donvide",
        featured: false,
        sort_order: 50,
        title_fr: "API REST Express",
        title_en: "Express REST API",
        description_fr:
            "API REST complète avec authentification JWT, validation des données et documentation des routes. Une exploration des bonnes pratiques backend.",
        description_en:
            "Complete REST API with JWT authentication, input validation and route documentation. An exploration of backend best practices.",
    },
    {
        id: "chat",
        category: "backend",
        media_type: "gradient",
        media_url: null,
        accent: "amber",
        icon: "MessagesSquare",
        tags: ["Node.js", "Express", "Socket.IO"],
        link: "#",
        github: "https://github.com/donvide",
        featured: false,
        sort_order: 60,
        title_fr: "Chat temps réel",
        title_en: "Realtime chat",
        description_fr:
            "Application de messagerie instantanée avec salons publics et privés. Une introduction au temps réel avec Socket.IO et Node.js.",
        description_en:
            "Instant messaging app with public and private rooms. An introduction to realtime development with Socket.IO and Node.js.",
    },
    {
        id: "tasks",
        category: "frontend",
        media_type: "gradient",
        media_url: null,
        accent: "teal",
        icon: "ListTodo",
        tags: ["React", "Tailwind CSS"],
        link: "#",
        github: "https://github.com/donvide",
        featured: false,
        sort_order: 70,
        title_fr: "Tracker de tâches",
        title_en: "Task tracker",
        description_fr:
            "Application de productivité avec kanban, catégories et suivi de progression. Un focus sur l'expérience utilisateur et les animations.",
        description_en:
            "Productivity app with kanban board, categories and progress tracking. Focus on user experience and animations.",
    },
    {
        id: "dashboard",
        category: "frontend",
        media_type: "gradient",
        media_url: null,
        accent: "amber",
        icon: "BarChart3",
        tags: ["React", "Tailwind CSS", "Chart.js"],
        link: "#",
        github: "https://github.com/donvide",
        featured: false,
        sort_order: 80,
        title_fr: "Dashboard admin",
        title_en: "Admin dashboard",
        description_fr:
            "Tableau de bord analytique avec graphiques, filtres et vue responsive. Un exercice d'interface dense et lisible.",
        description_en:
            "Analytics dashboard with charts, filters and a responsive layout. An exercise in dense, readable interface design.",
    },
    {
        id: "mobileapp",
        category: "mobile",
        media_type: "gradient",
        media_url: null,
        accent: "teal",
        icon: "Smartphone",
        tags: ["Flutter", "Dart"],
        link: "#",
        github: "https://github.com/donvide",
        featured: false,
        sort_order: 90,
        title_fr: "App mobile Flutter",
        title_en: "Flutter mobile app",
        description_fr:
            "Application mobile multiplateforme avec navigation fluide et thème sombre. Une première production avec Flutter et Dart.",
        description_en:
            "Cross-platform mobile app with smooth navigation and dark theme. A first production built with Flutter and Dart.",
    },
];
