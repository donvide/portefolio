import { Navbar } from "@/layout/Navbar";
import { projectCategories } from "@/data/projects";
import { projectIconNames } from "@/lib/projectIcons";
import {
    createProject,
    deleteProject,
    fetchAllProjects,
    getCurrentSession,
    onAuthChange,
    signInAdmin,
    signOutAdmin,
    slugifyProjectId,
    updateProject,
    uploadProjectMedia,
} from "@/lib/adminApi";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import {
    AlertCircle,
    CheckCircle2,
    Loader2,
    LogOut,
    Pencil,
    Plus,
    Save,
    ShieldCheck,
    Trash2,
    Upload,
    X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const EMPTY_FORM = {
    id: "",
    title_fr: "",
    title_en: "",
    description_fr: "",
    description_en: "",
    category: "frontend",
    media_type: "gradient",
    media_url: "",
    accent: "teal",
    icon: "Boxes",
    tags: "",
    link: "",
    github: "",
    featured: false,
    sort_order: 10,
};

const inputClass =
    "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground/60 focus:border-primary";
const labelClass =
    "mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground";

const rowToForm = (row) => ({
    id: row.id,
    title_fr: row.title_fr ?? "",
    title_en: row.title_en ?? "",
    description_fr: row.description_fr ?? "",
    description_en: row.description_en ?? "",
    category: row.category ?? "frontend",
    media_type: row.media_type ?? "gradient",
    media_url: row.media_url ?? "",
    accent: row.accent ?? "teal",
    icon: row.icon ?? "Boxes",
    tags: Array.isArray(row.tags) ? row.tags.join(", ") : "",
    link: row.link ?? "",
    github: row.github ?? "",
    featured: Boolean(row.featured),
    sort_order: row.sort_order ?? 10,
});

const Feedback = ({ feedback }) => {
    if (!feedback) return null;

    const isSuccess = feedback.type === "success";

    return (
        <div
            className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                isSuccess
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-red-500/40 bg-red-500/10 text-red-500"
            }`}
        >
            {isSuccess ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span className="break-words">{feedback.text}</span>
        </div>
    );
};

const ConfigMissing = () => (
    <div className="relative min-h-screen">
        <Navbar />
        <main className="mx-auto flex min-h-screen max-w-2xl items-center px-4 pt-28 pb-16">
            <div className="w-full rounded-2xl border border-border bg-card p-8 shadow-xl">
                <AlertCircle className="mb-4 h-10 w-10 text-highlight" />
                <h1 className="text-2xl font-bold">Supabase n'est pas configuré</h1>
                <p className="mt-3 text-sm text-muted-foreground">
                    Créez un fichier <code className="rounded bg-surface px-1">.env.local</code> à la
                    racine du projet avec les deux variables ci-dessous, puis relancez le serveur.
                </p>
                <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-surface p-4 text-xs">
{`VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre-cle-anon`}
                </pre>
                <p className="mt-4 text-sm text-muted-foreground">
                    La table et les règles de sécurité sont décrites dans{" "}
                    <code className="rounded bg-surface px-1">supabase/schema.sql</code>. La procédure
                    complète est dans le <code className="rounded bg-surface px-1">README.md</code>.
                </p>
                <Link
                    to="/"
                    className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:bg-primary/90"
                >
                    Retour au site
                </Link>
            </div>
        </main>
    </div>
);

export const Admin = () => {
    const [session, setSession] = useState(null);
    const [isCheckingSession, setIsCheckingSession] = useState(true);
    const [credentials, setCredentials] = useState({ email: "", password: "" });
    const [authError, setAuthError] = useState(null);
    const [isSigningIn, setIsSigningIn] = useState(false);

    const [rows, setRows] = useState([]);
    const [isLoadingRows, setIsLoadingRows] = useState(false);
    const [listError, setListError] = useState(null);

    const [mode, setMode] = useState("create");
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [isIdManual, setIsIdManual] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const formRef = useRef(null);

    useEffect(() => {
        if (!isSupabaseConfigured) {
            setIsCheckingSession(false);
            return undefined;
        }

        let active = true;

        getCurrentSession()
            .then((currentSession) => {
                if (active) setSession(currentSession);
            })
            .catch((err) => {
                if (active) setAuthError(err.message);
            })
            .finally(() => {
                if (active) setIsCheckingSession(false);
            });

        const unsubscribe = onAuthChange((nextSession) => {
            if (active) setSession(nextSession);
        });

        return () => {
            active = false;
            unsubscribe();
        };
    }, []);

    const loadRows = useCallback(async () => {
        setIsLoadingRows(true);
        setListError(null);
        try {
            const data = await fetchAllProjects();
            setRows(data);
            return data;
        } catch (err) {
            setListError(err.message);
            return [];
        } finally {
            setIsLoadingRows(false);
        }
    }, []);

    useEffect(() => {
        if (session) {
            loadRows();
        }
    }, [session, loadRows]);

    const resetForm = useCallback((sortOrder = 10) => {
        setMode("create");
        setEditingId(null);
        setIsIdManual(false);
        setForm({ ...EMPTY_FORM, sort_order: sortOrder });
    }, []);

    const nextSortOrder = () =>
        rows.reduce((max, row) => Math.max(max, Number(row.sort_order) || 0), 0) + 10;

    const handleFieldChange = (field, value) => {
        setForm((previous) => {
            if (field === "title_fr" && mode === "create" && !isIdManual) {
                return { ...previous, title_fr: value, id: slugifyProjectId(value) };
            }
            return { ...previous, [field]: value };
        });

        if (field === "id") {
            setIsIdManual(value.trim().length > 0);
        }
    };

    const handleLogin = async (event) => {
        event.preventDefault();
        setAuthError(null);
        setIsSigningIn(true);
        try {
            await signInAdmin(credentials.email, credentials.password);
        } catch (err) {
            setAuthError(
                err.message === "Invalid login credentials"
                    ? "Email ou mot de passe incorrect."
                    : err.message
            );
        } finally {
            setIsSigningIn(false);
        }
    };

    const handleSignOut = async () => {
        await signOutAdmin();
        setRows([]);
        resetForm();
        setFeedback(null);
    };

    const handleEdit = (row) => {
        setMode("edit");
        setEditingId(row.id);
        setIsIdManual(true);
        setForm(rowToForm(row));
        setFeedback(null);
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const handleDelete = async (row) => {
        const confirmed = window.confirm(
            `Supprimer le projet « ${row.title_fr} » ? Cette action est définitive.`
        );
        if (!confirmed) return;

        setFeedback(null);
        try {
            await deleteProject(row.id);
            if (editingId === row.id) resetForm();
            await loadRows();
            setFeedback({ type: "success", text: "Projet supprimé." });
        } catch (err) {
            setFeedback({ type: "error", text: err.message });
        }
    };

    const handleMediaUpload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        setIsUploading(true);
        setFeedback(null);
        try {
            const url = await uploadProjectMedia(file, form.id || form.title_fr || "projet");
            setForm((previous) => ({
                ...previous,
                media_url: url,
                media_type: file.type.startsWith("video/") ? "video" : "image",
            }));
            setFeedback({ type: "success", text: "Média téléversé dans Supabase Storage." });
        } catch (err) {
            setFeedback({ type: "error", text: err.message });
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFeedback(null);

        if (!form.title_fr.trim()) {
            setFeedback({ type: "error", text: "Le titre en français est obligatoire." });
            return;
        }
        if (!form.id.trim()) {
            setFeedback({ type: "error", text: "L'identifiant (slug) est obligatoire." });
            return;
        }

        setIsSaving(true);
        try {
            if (mode === "edit" && editingId) {
                await updateProject(editingId, form);
                await loadRows();
                setFeedback({
                    type: "success",
                    text: "Projet mis à jour. Les changements sont déjà visibles sur le site.",
                });
            } else {
                await createProject(form);
                const data = await loadRows();
                const maxOrder = data.reduce(
                    (max, row) => Math.max(max, Number(row.sort_order) || 0),
                    Number(form.sort_order) || 0
                );
                resetForm(maxOrder + 10);
                setFeedback({
                    type: "success",
                    text: "Projet ajouté. Il apparaît maintenant sur le portfolio.",
                });
            }
        } catch (err) {
            setFeedback({ type: "error", text: err.message });
        } finally {
            setIsSaving(false);
        }
    };

    if (!isSupabaseConfigured) {
        return <ConfigMissing />;
    }

    if (isCheckingSession) {
        return (
            <div className="grid min-h-screen place-items-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!session) {
        return (
            <div className="relative min-h-screen">
                <Navbar />
                <main className="flex min-h-screen items-center justify-center px-4 pt-24 pb-16">
                    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-xl">
                        <div className="mb-6 text-center">
                            <ShieldCheck className="mx-auto mb-3 h-10 w-10 text-primary" />
                            <h1 className="text-2xl font-bold">Espace administration</h1>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Connectez-vous avec votre compte Supabase pour gérer les projets.
                            </p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className={labelClass} htmlFor="admin-email">
                                    Email
                                </label>
                                <input
                                    id="admin-email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    className={inputClass}
                                    value={credentials.email}
                                    onChange={(event) =>
                                        setCredentials((previous) => ({
                                            ...previous,
                                            email: event.target.value,
                                        }))
                                    }
                                />
                            </div>
                            <div>
                                <label className={labelClass} htmlFor="admin-password">
                                    Mot de passe
                                </label>
                                <input
                                    id="admin-password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    className={inputClass}
                                    value={credentials.password}
                                    onChange={(event) =>
                                        setCredentials((previous) => ({
                                            ...previous,
                                            password: event.target.value,
                                        }))
                                    }
                                />
                            </div>

                            {authError && (
                                <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{authError}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSigningIn}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:bg-primary/90 disabled:opacity-60"
                            >
                                {isSigningIn && <Loader2 className="h-4 w-4 animate-spin" />}
                                Se connecter
                            </button>
                        </form>

                        <p className="mt-6 text-center text-xs text-muted-foreground">
                            Le compte administrateur se crée dans Supabase → Authentication → Users.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen">
            <Navbar />

            <main className="container mx-auto max-w-6xl px-4 pt-28 pb-20 md:pt-32">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Administration
                        </span>
                        <h1 className="mt-1 text-3xl font-bold md:text-4xl">Gestion des projets</h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Connecté en tant que <span className="text-foreground">{session.user.email}</span>.
                            Chaque modification est publiée immédiatement sur le site.
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                        <Link
                            to="/projects"
                            className="inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:border-primary/50 hover:text-primary"
                        >
                            Voir la galerie
                        </Link>
                        <button
                            type="button"
                            onClick={handleSignOut}
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:border-red-500/50 hover:text-red-500"
                        >
                            <LogOut className="h-4 w-4" />
                            Déconnexion
                        </button>
                    </div>
                </div>

                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
                    {/* Liste des projets */}
                    <section className="rounded-2xl border border-border bg-card p-6 shadow-lg">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="text-lg font-semibold">
                                Projets
                                <span className="ml-2 text-sm font-normal text-muted-foreground">
                                    ({rows.length})
                                </span>
                            </h2>
                            <button
                                type="button"
                                onClick={() => resetForm(nextSortOrder())}
                                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:bg-primary/90"
                            >
                                <Plus className="h-4 w-4" />
                                Nouveau
                            </button>
                        </div>

                        {isLoadingRows ? (
                            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Chargement…
                            </div>
                        ) : listError ? (
                            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-500">
                                <p>{listError}</p>
                                <button
                                    type="button"
                                    onClick={loadRows}
                                    className="mt-3 font-medium underline underline-offset-4"
                                >
                                    Réessayer
                                </button>
                            </div>
                        ) : rows.length === 0 ? (
                            <p className="py-12 text-center text-sm text-muted-foreground">
                                Aucun projet pour le moment. Ajoutez-en un avec le formulaire.
                            </p>
                        ) : (
                            <ul className="divide-y divide-border">
                                {rows.map((row) => (
                                    <li
                                        key={row.id}
                                        className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between ${
                                            editingId === row.id ? "bg-primary/5" : ""
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">
                                                {row.title_fr}
                                                <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
                                                    {row.id}
                                                </span>
                                            </p>
                                            <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                <span className="rounded-full border border-border px-2 py-0.5">
                                                    {row.category}
                                                </span>
                                                <span className="rounded-full border border-border px-2 py-0.5">
                                                    {row.media_type}
                                                </span>
                                                {row.featured && (
                                                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">
                                                        En vedette
                                                    </span>
                                                )}
                                                <span>ordre {row.sort_order}</span>
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(row)}
                                                title="Modifier"
                                                aria-label={`Modifier ${row.title_fr}`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-300 hover:border-primary/50 hover:text-primary"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(row)}
                                                title="Supprimer"
                                                aria-label={`Supprimer ${row.title_fr}`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-300 hover:border-red-500/50 hover:text-red-500"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {/* Formulaire */}
                    <section
                        ref={formRef}
                        className="scroll-mt-28 rounded-2xl border border-border bg-card p-6 shadow-lg lg:sticky lg:top-24 lg:self-start"
                    >
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    {mode === "edit" ? "Modifier le projet" : "Ajouter un projet"}
                                </h2>
                                {mode === "edit" && (
                                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                                        {editingId}
                                    </p>
                                )}
                            </div>
                            {mode === "edit" && (
                                <button
                                    type="button"
                                    onClick={() => resetForm(nextSortOrder())}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Annuler
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Feedback feedback={feedback} />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="title_fr">
                                        Titre (FR) *
                                    </label>
                                    <input
                                        id="title_fr"
                                        required
                                        className={inputClass}
                                        value={form.title_fr}
                                        onChange={(event) =>
                                            handleFieldChange("title_fr", event.target.value)
                                        }
                                    />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="title_en">
                                        Titre (EN)
                                    </label>
                                    <input
                                        id="title_en"
                                        className={inputClass}
                                        value={form.title_en}
                                        onChange={(event) =>
                                            handleFieldChange("title_en", event.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="description_fr">
                                    Description (FR)
                                </label>
                                <textarea
                                    id="description_fr"
                                    rows={3}
                                    className={`${inputClass} resize-y`}
                                    value={form.description_fr}
                                    onChange={(event) =>
                                        handleFieldChange("description_fr", event.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="description_en">
                                    Description (EN)
                                </label>
                                <textarea
                                    id="description_en"
                                    rows={3}
                                    className={`${inputClass} resize-y`}
                                    value={form.description_en}
                                    onChange={(event) =>
                                        handleFieldChange("description_en", event.target.value)
                                    }
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="project-id">
                                        Identifiant (slug) *
                                    </label>
                                    <input
                                        id="project-id"
                                        required
                                        disabled={mode === "edit"}
                                        className={`${inputClass} font-mono disabled:opacity-60`}
                                        value={form.id}
                                        onChange={(event) =>
                                            handleFieldChange("id", event.target.value)
                                        }
                                    />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="category">
                                        Catégorie
                                    </label>
                                    <select
                                        id="category"
                                        className={inputClass}
                                        value={form.category}
                                        onChange={(event) =>
                                            handleFieldChange("category", event.target.value)
                                        }
                                    >
                                        {projectCategories
                                            .filter((category) => category !== "all")
                                            .map((category) => (
                                                <option key={category} value={category}>
                                                    {category}
                                                </option>
                                            ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className={labelClass} htmlFor="media_type">
                                        Média
                                    </label>
                                    <select
                                        id="media_type"
                                        className={inputClass}
                                        value={form.media_type}
                                        onChange={(event) => {
                                            const value = event.target.value;
                                            setForm((previous) => ({
                                                ...previous,
                                                media_type: value,
                                                media_url:
                                                    value === "gradient" ? "" : previous.media_url,
                                            }));
                                        }}
                                    >
                                        <option value="gradient">Dégradé + icône</option>
                                        <option value="image">Image</option>
                                        <option value="video">Vidéo</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="accent">
                                        Couleur
                                    </label>
                                    <select
                                        id="accent"
                                        className={inputClass}
                                        value={form.accent}
                                        onChange={(event) =>
                                            handleFieldChange("accent", event.target.value)
                                        }
                                    >
                                        <option value="teal">Turquoise</option>
                                        <option value="amber">Ambre</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="icon">
                                        Icône
                                    </label>
                                    <select
                                        id="icon"
                                        className={inputClass}
                                        value={form.icon}
                                        onChange={(event) =>
                                            handleFieldChange("icon", event.target.value)
                                        }
                                    >
                                        {projectIconNames.map((name) => (
                                            <option key={name} value={name}>
                                                {name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="media_url">
                                    URL du média
                                </label>
                                <input
                                    id="media_url"
                                    className={`${inputClass} font-mono text-xs`}
                                    placeholder="https://… ou téléversez un fichier"
                                    value={form.media_url}
                                    onChange={(event) =>
                                        handleFieldChange("media_url", event.target.value)
                                    }
                                />
                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium text-muted-foreground transition-colors duration-300 hover:border-primary/50 hover:text-primary">
                                        {isUploading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Upload className="h-4 w-4" />
                                        )}
                                        {isUploading
                                            ? "Téléversement…"
                                            : "Téléverser une image / vidéo"}
                                        <input
                                            type="file"
                                            accept="image/*,video/*"
                                            className="hidden"
                                            disabled={isUploading}
                                            onChange={handleMediaUpload}
                                        />
                                    </label>
                                    {form.media_url && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleFieldChange("media_url", "")
                                            }
                                            className="text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-red-500"
                                        >
                                            Retirer le média
                                        </button>
                                    )}
                                </div>

                                {form.media_url && form.media_type !== "gradient" && (
                                    <div className="mt-3 overflow-hidden rounded-lg border border-border">
                                        {form.media_type === "video" ? (
                                            <video
                                                src={form.media_url}
                                                controls
                                                className="h-40 w-full object-cover"
                                            />
                                        ) : (
                                            <img
                                                src={form.media_url}
                                                alt="Aperçu du média du projet"
                                                className="h-40 w-full object-cover"
                                            />
                                        )}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="tags">
                                    Technologies (séparées par des virgules)
                                </label>
                                <input
                                    id="tags"
                                    className={inputClass}
                                    placeholder="React, Tailwind CSS, Node.js"
                                    value={form.tags}
                                    onChange={(event) =>
                                        handleFieldChange("tags", event.target.value)
                                    }
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="link">
                                        Lien du projet
                                    </label>
                                    <input
                                        id="link"
                                        className={inputClass}
                                        placeholder="https://…"
                                        value={form.link}
                                        onChange={(event) =>
                                            handleFieldChange("link", event.target.value)
                                        }
                                    />
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="github">
                                        Lien GitHub
                                    </label>
                                    <input
                                        id="github"
                                        className={inputClass}
                                        placeholder="https://github.com/…"
                                        value={form.github}
                                        onChange={(event) =>
                                            handleFieldChange("github", event.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <label className="flex cursor-pointer items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={form.featured}
                                        onChange={(event) =>
                                            handleFieldChange("featured", event.target.checked)
                                        }
                                        className="h-4 w-4 accent-[var(--color-primary)]"
                                    />
                                    Mettre en vedette
                                </label>
                                <div className="flex items-center gap-2">
                                    <label
                                        className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
                                        htmlFor="sort_order"
                                    >
                                        Ordre
                                    </label>
                                    <input
                                        id="sort_order"
                                        type="number"
                                        step="10"
                                        className={`${inputClass} w-24`}
                                        value={form.sort_order}
                                        onChange={(event) =>
                                            handleFieldChange("sort_order", event.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSaving || isUploading}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:bg-primary/90 disabled:opacity-60"
                            >
                                {isSaving ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                {mode === "edit" ? "Enregistrer les modifications" : "Ajouter le projet"}
                            </button>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
};
