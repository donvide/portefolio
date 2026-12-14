import { supabase } from "@/lib/supabaseClient";

const toNullable = (value) => {
    const trimmed = typeof value === "string" ? value.trim() : value;
    return trimmed ? trimmed : null;
};

const slugify = (value) =>
    value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

export const slugifyProjectId = (value) => slugify(value ?? "");

export const signInAdmin = async (email, password) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return data.session;
};

export const signOutAdmin = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
};

export const getCurrentSession = async () => {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error(error.message);
    return data.session;
};

export const onAuthChange = (callback) => {
    if (!supabase) return () => {};
    const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
    return () => data.subscription.unsubscribe();
};

export const fetchAllProjects = async () => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data ?? [];
};

const toRow = (form) => ({
    id: slugify(form.id || form.title_fr),
    category: form.category,
    media_type: form.media_type,
    media_url: toNullable(form.media_url),
    accent: form.accent,
    icon: toNullable(form.icon),
    tags: (form.tags ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    link: toNullable(form.link) ?? "#",
    github: toNullable(form.github),
    featured: Boolean(form.featured),
    sort_order: Number(form.sort_order) || 0,
    title_fr: form.title_fr.trim(),
    title_en: toNullable(form.title_en),
    description_fr: toNullable(form.description_fr),
    description_en: toNullable(form.description_en),
});

export const createProject = async (form) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const row = toRow(form);
    if (!row.title_fr) throw new Error("Le titre en français est obligatoire.");
    if (!row.id) throw new Error("L'identifiant (slug) est obligatoire.");

    const { data, error } = await supabase.from("projects").insert(row).select().single();
    if (error) throw new Error(error.message);
    return data;
};

export const updateProject = async (id, form) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const row = toRow({ ...form, id });
    delete row.id;

    const { data, error } = await supabase
        .from("projects")
        .update(row)
        .eq("id", id)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data;
};

export const deleteProject = async (id) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
};

const sanitizeSegment = (value) =>
    slugify(value) || "projet";

export const uploadProjectMedia = async (file, name = "projet") => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");

    const extension = file.name.includes(".")
        ? file.name.split(".").pop().toLowerCase()
        : "";
    const path = `${sanitizeSegment(name)}/${Date.now()}${
        extension ? `.${extension}` : ""
    }`;

    const { error } = await supabase.storage.from("projects").upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || undefined,
    });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from("projects").getPublicUrl(path);
    return data.publicUrl;
};
