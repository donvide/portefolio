export const ProjectCardSkeleton = () => (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-lg">
        <div className="h-56 w-full animate-pulse bg-surface" />
        <div className="space-y-4 p-6">
            <div className="h-5 w-2/3 animate-pulse rounded bg-surface" />
            <div className="h-4 w-full animate-pulse rounded bg-surface" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-surface" />
            <div className="flex flex-wrap gap-2 pt-2">
                <div className="h-6 w-16 animate-pulse rounded-full bg-surface" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-surface" />
                <div className="h-6 w-14 animate-pulse rounded-full bg-surface" />
            </div>
        </div>
        <div className="mt-auto border-t border-border/70 p-6">
            <div className="h-10 w-36 animate-pulse rounded-full bg-surface" />
        </div>
    </div>
);
