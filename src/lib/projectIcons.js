import {
    BarChart3,
    Bot,
    Boxes,
    Cloud,
    Code2,
    Database,
    Gamepad2,
    Globe,
    Layers,
    ListTodo,
    MessagesSquare,
    Palette,
    Rocket,
    Server,
    ShieldCheck,
    ShoppingCart,
    Smartphone,
    Sparkles,
    Terminal,
} from "lucide-react";

/**
 * Icônes disponibles pour les projets sans image (media_type = "gradient").
 * La base de données stocke uniquement le nom de l'icône.
 */
export const projectIcons = {
    BarChart3,
    Bot,
    Boxes,
    Cloud,
    Code2,
    Database,
    Gamepad2,
    Globe,
    Layers,
    ListTodo,
    MessagesSquare,
    Palette,
    Rocket,
    Server,
    ShieldCheck,
    ShoppingCart,
    Smartphone,
    Sparkles,
    Terminal,
};

export const projectIconNames = Object.keys(projectIcons).sort();

export const getProjectIcon = (name) => projectIcons[name] ?? Boxes;
