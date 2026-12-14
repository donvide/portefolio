import { AnimateBorderButton } from "@/components/AnimateBorderButton";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectCardSkeleton } from "@/components/ProjectCardSkeleton";
import { StaggerGroup, StaggerItem } from "@/components/Reveal";
import { useProjects } from "@/hooks/useProjects";
import { useLanguage } from "@/i18n/useLanguage";
import { motion as Motion } from "motion/react";

const HIGHLIGHTED_COUNT = 4;

export const Project = () => {
    const { language, t } = useLanguage();
    const { projects, isLoading, error, reload } = useProjects(language);
    const highlightedProjects = projects.slice(0, HIGHLIGHTED_COUNT);

    const labels = {
        viewProject: t.projects.viewProject,
        sourceCode: t.projects.sourceCode,
        featured: t.projects.featured,
    };

    let content;

    if (isLoading) {
        content = (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
                {Array.from({ length: HIGHLIGHTED_COUNT }).map((_, index) => (
                    <ProjectCardSkeleton key={index} />
                ))}
            </div>
        );
    } else if (error) {
        content = (
            <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center">
                <p className="text-sm text-muted-foreground">{t.projects.error}</p>
                <button
                    type="button"
                    onClick={reload}
                    className="mt-4 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:bg-primary/90"
                >
                    {t.projects.retry}
                </button>
            </div>
        );
    } else if (highlightedProjects.length === 0) {
        content = <p className="text-center text-muted-foreground">{t.projects.empty}</p>;
    } else {
        content = (
            <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8" stagger={0.15}>
                {highlightedProjects.map((project) => (
                    <StaggerItem key={project.id} y={40} className="h-full">
                        <Motion.div
                            whileHover={{ y: -8 }}
                            transition={{ type: "spring", stiffness: 260, damping: 22 }}
                            className="h-full"
                        >
                            <ProjectCard project={project} meta={project.meta} labels={labels} />
                        </Motion.div>
                    </StaggerItem>
                ))}
            </StaggerGroup>
        );
    }

    return (
        <section id="projects" className="relative overflow-hidden py-24 md:py-32">
            <div className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-primary/5 blur-3xl"></div>
            <div className="absolute bottom-1/4 left-0 h-64 w-64 rounded-full bg-highlight/5 blur-3xl"></div>
            <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <StaggerGroup className="mx-auto mb-16 max-w-3xl text-center" stagger={0.12}>
                    <StaggerItem y={16}>
                        <span className="text-sm font-medium uppercase tracking-wider text-secondary-foreground">
                            {t.projects.eyebrow}
                        </span>
                    </StaggerItem>
                    <StaggerItem y={20}>
                        <h2 className="mt-4 mb-6 text-4xl font-bold text-secondary-foreground md:text-5xl">
                            {t.projects.titleStart}
                            <span className="font-serif italic font-normal text-foreground">
                                {t.projects.titleEnd}
                            </span>
                        </h2>
                    </StaggerItem>
                    <StaggerItem>
                        <p className="text-muted-foreground">{t.projects.description}</p>
                    </StaggerItem>
                </StaggerGroup>

                {content}

                <Motion.div
                    className="mt-12 flex justify-center"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <AnimateBorderButton to="/projects">{t.projects.more}</AnimateBorderButton>
                </Motion.div>
            </div>
        </section>
    );
};
