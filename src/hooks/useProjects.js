import { useCallback, useEffect, useRef, useState } from "react";
import { fallbackProjects } from "@/data/projects";
import { getProjectIcon } from "@/lib/projectIcons";
import { supabase } from "@/lib/supabaseClient";

/**
 * Transforme une ligne de la table `projects` en objet utilisable par l'UI.
 */
export const normalizeProject = (row, language = "fr") => {
    const mediaType = row.media_type ?? "gradient";
    const useEnglish = language === "en";

    return {
        id: row.id,
        category: row.category,
        mediaType,
        image: mediaType === "image" ? row.media_url ?? undefined : undefined,
        media: mediaType === "video" ? row.media_url ?? undefined : undefined,
        icon: getProjectIcon(row.icon),
        accent: row.accent === "amber" ? "amber" : "teal",
        tags: Array.isArray(row.tags) ? row.tags : [],
        link: row.link || "#",
        github: row.github || "",
        featured: Boolean(row.featured),
        meta: {
            title: (useEnglish && row.title_en) || row.title_fr || "",
            description: (useEnglish && row.description_en) || row.description_fr || "",
        },
    };
};

export const fetchProjects = async (language = "fr") => {
    if (!supabase) {
        return [...fallbackProjects]
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((row) => normalizeProject(row, language));
    }

    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

    if (error) {
        throw new Error(error.message);
    }

    return (data ?? []).map((row) => normalizeProject(row, language));
};

export const useProjects = (language) => {
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const requestId = useRef(0);

    const load = useCallback(async () => {
        const id = requestId.current + 1;
        requestId.current = id;
        setIsLoading(true);
        setError(null);

        try {
            const data = await fetchProjects(language);
            if (requestId.current === id) {
                setProjects(data);
            }
        } catch (err) {
            if (requestId.current === id) {
                setProjects([]);
                setError(err.message || "Impossible de charger les projets.");
            }
        } finally {
            if (requestId.current === id) {
                setIsLoading(false);
            }
        }
    }, [language]);

    useEffect(() => {
        load();
    }, [load]);

    return {
        projects,
        isLoading,
        error,
        reload: load,
        isUsingFallback: !supabase,
    };
};
